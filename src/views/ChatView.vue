<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { DBService } from '@/services/db'
import { AIService } from '@/services/ai'
import { ElMessage } from 'element-plus'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface SearchResult {
  tableName: string
  rows: any[]
}

const db = DBService.getInstance()
const messages = ref<Message[]>([])
const userInput = ref('')
const searchResults = ref<SearchResult[]>([])
const loading = ref(false)
const isListening = ref(false)
let recognition: any = null

onMounted(async () => {
  await db.init()
  initSpeechRecognition()
})

const initSpeechRecognition = () => {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      userInput.value = transcript
      isListening.value = false
    }

    recognition.onerror = () => {
      isListening.value = false
      ElMessage.error('语音识别出错')
    }

    recognition.onend = () => {
      isListening.value = false
    }
  }
}

const toggleSpeech = () => {
  if (!recognition) {
    ElMessage.warning('您的浏览器不支持语音识别')
    return
  }
  
  if (isListening.value) {
    recognition.stop()
  } else {
    isListening.value = true
    recognition.start()
  }
}

const sendMessage = async () => {
  const text = userInput.value.trim()
  if (!text) return

  messages.value.push({ role: 'user', content: text })
  userInput.value = ''
  loading.value = true
  searchResults.value = [] // Clear previous results

  try {
    // 1. Ask AI to extract keywords
    const keywordPrompt = `
      用户输入: "${text}"
      请提取其中的核心查询关键词。
      如果包含人名、特定的属性值（如“党员”、“男”等），请提取出来。
      
      格式要求：只返回一个 JSON 字符串数组，例如 ["张三", "党员"]。不要包含其他文字。
    `
    const keywordResp = await AIService.chat([
        { role: 'system', content: '你是关键词提取助手。只返回 JSON 数组。' },
        { role: 'user', content: keywordPrompt }
    ])
    
    let keywords: string[] = []
    try {
      keywords = JSON.parse(keywordResp || '[]')
    } catch (e) {
      console.warn("Could not parse keywords JSON", keywordResp)
      // Fallback: use the input as keyword if parsing fails
      keywords = [text] 
    }
    
    // 2. Search in DB
    const tables = db.getTables()
    const allResults: SearchResult[] = []
    
    for (const table of tables) {
      // Get columns to search
      const info = db.getTableInfo(table)
      // info[0].values uses index 1 for name
      const columns = info[0].values.map((v: any) => v[1]) as string[]
      
      // Construct WHERE clause
      // OR relation between multiple keywords? Or AND? 
      // Requirement says "match keywords". Usually user implies AND (Person IS ZhangSan AND Person IS DangYuan).
      // But simple implementation might match ANY keyword.
      // Let's try to match ALL keywords in the row (in ANY column).
      // Logic: For each row, check if it contains ALL keywords across its columns.
      // SQL: WHERE (col1 LIKE '%k1%' OR col2 LIKE '%k1%') AND (col1 LIKE '%k2%' OR col2 LIKE '%k2%')
      
      const conditions = keywords.map(kw => {
        const colConditions = columns.map(col => `"${col}" LIKE '%${kw}%'`).join(' OR ')
        return `(${colConditions})`
      }).join(' AND ')
      
      const sql = `SELECT * FROM "${table}" WHERE ${conditions}`
      try {
        const res = db.exec(sql)
        if (res.length > 0) {
           const resultCols = res[0].columns
           const rows = res[0].values.map((v: any[]) => {
               const row: any = {}
               resultCols.forEach((c, i) => row[c] = v[i])
               return row
           })
           allResults.push({ tableName: table, rows })
        }
      } catch (e) {
        console.error(`Error querying table ${table}`, e)
      }
    }
    
    searchResults.value = allResults
    
    // 3. AI Summarize
    // If results are too large, truncate
    const summaryData = allResults.map(r => ({
        table: r.tableName,
        data: r.rows.slice(0, 10) // Limit context
    }))
    
    const summaryPrompt = `
      用户问题: "${text}"
      
      数据库查询结果 (JSON):
      ${JSON.stringify(summaryData)}
      
      请结合查询结果回答用户问题。如果结果为空，请说明没有找到相关信息。
    `
    
    const aiResponse = await AIService.chat([
        { role: 'system', content: '你是一个智能数据助手。请根据提供的数据库查询结果回答用户问题。' },
        { role: 'user', content: summaryPrompt }
    ])

    messages.value.push({ role: 'assistant', content: aiResponse || '无回答' })

  } catch (e: any) {
    ElMessage.error(e.message)
    messages.value.push({ role: 'assistant', content: '发生错误: ' + e.message })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    const container = document.querySelector('.chat-messages')
    if (container) container.scrollTop = container.scrollHeight
  })
}
</script>

<template>
  <div class="chat-view">
    <el-row :gutter="20" style="height: calc(100vh - 100px);">
      <!-- Left Panel: Search Results -->
      <el-col :span="12" class="left-panel">
        <el-card class="result-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>数据库查询结果</span>
            </div>
          </template>
          <div v-if="searchResults.length === 0" class="empty-state">
            暂无查询结果
          </div>
          <div v-else class="results-container">
            <div v-for="res in searchResults" :key="res.tableName" class="table-result">
              <h4>表: {{ res.tableName }} ({{ res.rows.length }}行)</h4>
              <el-table :data="res.rows" border size="small" max-height="300">
                <el-table-column 
                  v-for="col in Object.keys(res.rows[0])" 
                  :key="col" 
                  :prop="col" 
                  :label="col"
                  show-overflow-tooltip
                />
              </el-table>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <!-- Right Panel: Chat -->
      <el-col :span="12" class="right-panel">
        <el-card class="chat-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>对话窗口</span>
            </div>
          </template>
          
          <div class="chat-content">
            <div class="chat-messages">
              <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
                <div class="msg-content">{{ msg.content }}</div>
              </div>
            </div>
            
            <div class="input-area">
              <el-input 
                v-model="userInput" 
                placeholder="请输入您的问题..." 
                type="textarea" 
                :rows="3"
                resize="none"
                @keydown.enter.prevent="sendMessage"
              />
              <div class="actions">
                <el-button 
                  :type="isListening ? 'danger' : 'default'" 
                  circle 
                  @click="toggleSpeech"
                  title="语音输入"
                >
                  <el-icon class="is-loading" v-if="isListening"><Loading /></el-icon>
                  <el-icon v-else><Microphone /></el-icon>
                </el-button>
                <el-button type="primary" @click="sendMessage" :loading="loading">发送</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.chat-view {
  height: 100%;
}
.left-panel, .right-panel {
  height: 100%;
}
.result-card, .chat-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.chat-card :deep(.el-card__body), .result-card :deep(.el-card__body) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.results-container {
  overflow-y: auto;
  flex: 1;
}

.table-result {
  margin-bottom: 20px;
}

.chat-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 10px;
}

.message {
  margin-bottom: 15px;
  display: flex;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

.msg-content {
  max-width: 80%;
  padding: 10px;
  border-radius: 8px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  white-space: pre-wrap;
}

.message.user .msg-content {
  background-color: #409eff;
  color: white;
}

.input-area {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

