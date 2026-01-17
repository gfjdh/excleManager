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
const searchLogs = ref<string[]>([])
const loading = ref(false)
const isListening = ref(false)
let recognition: any = null

onMounted(async () => {
  await db.init()
  initSpeechRecognition()
})

const addLog = (msg: string) => {
  const time = new Date().toLocaleTimeString()
  searchLogs.value.push(`[${time}] ${msg}`)
}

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
  searchLogs.value = [] // Clear previous logs
  addLog(`开始处理用户请求: "${text}"`)

  try {
    // 1. Gather Schema Info
    const tables = db.getTables()
    const schemaList: string[] = []
    for (const table of tables) {
      const info = db.getTableInfo(table)
      const columns = info[0].values.map((v: any) => v[1])
      schemaList.push(`Table: ${table}, Columns: [${columns.join(', ')}]`)
    }
    const schemaContext = schemaList.join('\n')
    addLog(`获取表结构完成，共 ${tables.length} 张表`)

    // 2. Ask AI to generate query plan
    const planPrompt = `
      用户输入: "${text}"
      
      数据库表结构:
      ${schemaContext}
      
      请根据用户输入和表结构，生成查询计划。
      返回格式必须是 JSON 数组，包含以下字段：
      - tableName: 需要查询的表名
      - conditions: 查询条件数组，每个条件包含:
        - column: 字段名
        - value: 查询值
        - operator: 操作符 (LIKE, =, >, <, >=, <=, !=)，默认为 LIKE
      
      示例:
      [
        {
          "tableName": "Student",
          "conditions": [
             { "column": "Name", "value": "张三", "operator": "LIKE" },
             { "column": "Age", "value": "20", "operator": ">" }
          ]
        }
      ]
      
      注意:
      1. 如果用户意图是查询全部，conditions 为空数组。
      2. 这是一个 SQLite 数据库。
      3. value 不要包含 % 符号，我会自动处理模糊查询。
      4. 只返回 JSON 数组，不要 markdown。
      5. 不要输出\`\`\`json 和 \`\`\`以免解析错误。
    `
    
    addLog('正在请求AI生成查询计划...')
    const planResp = await AIService.chat([
        { role: 'system', content: '你是数据库查询专家。仅返回 JSON。' },
        { role: 'user', content: planPrompt }
    ])
    
    let queryPlans: any[] = []
    try {
      const jsonStr = planResp?.replace(/```json|```/g, '').trim() || '[]'
      queryPlans = JSON.parse(jsonStr)
    } catch (e) {
      console.warn("Parse plan failed", e)
      addLog('解析查询计划失败')
    }
    addLog(`AI计划: ${JSON.stringify(queryPlans)}`)
    
    // 3. Execute Query Plan
    const allResults: SearchResult[] = []
    
    if (queryPlans.length === 0) {
        addLog('未生成有效查询计划')
    }

    for (const plan of queryPlans) {
        const { tableName, conditions } = plan
        // Double check table exists
        if (!tables.includes(tableName)) {
            addLog(`表 ${tableName} 不存在，跳过`)
            continue
        }
        
        let sql = `SELECT * FROM "${tableName}"`
        if (conditions && conditions.length > 0) {
            const whereClause = conditions.map((c: any) => {
                const op = c.operator || 'LIKE'
                const val = op.toUpperCase() === 'LIKE' ? `%${c.value}%` : c.value
                return `"${c.column}" ${op} '${val}'`
            }).join(' AND ')
            sql += ` WHERE ${whereClause}`
        } else {
            sql += ` LIMIT 100`
        }
        
        addLog(`[${tableName}] SQL: ${sql}`)
        try {
            const res = db.exec(sql)
            if (res.length > 0 && res[0].values.length > 0) {
               const resultCols = res[0].columns
               const rows = res[0].values.map((v: any[]) => {
                   const row: any = {}
                   resultCols.forEach((c: string, i: number) => row[c] = v[i])
                   return row
               })
               addLog(`[${tableName}] 命中 ${rows.length} 条记录`)
               allResults.push({ tableName: tableName, rows })
            } else {
               addLog(`[${tableName}] 未找到匹配记录`)
            }
        } catch (e: any) {
            addLog(`[${tableName}] 查询出错: ${e.message}`)
        }
    }

    searchResults.value = allResults
    addLog(`查询完成，共找到 ${allResults.reduce((acc, curr) => acc + curr.rows.length, 0)} 条相关记录`)
    
    // 3. AI Summarize
    // If results are too large, truncate
    const summaryData = allResults.map(r => ({
        table: r.tableName,
        totalRows: r.rows.length,
        data: r.rows.slice(0, 10), // Limit context
        note: r.rows.length > 10 ? `已省略后续结果，仅显示前10条，共${r.rows.length}条` : '显示所有结果'
    }))
    
    const summaryPrompt = `
      用户问题: "${text}"
      
      数据库查询结果 (JSON):
      ${JSON.stringify(summaryData)}
      
      请结合查询结果回答用户问题。数据中包含每个表查到的总行数(totalRows)和前10行详细结果(data)。如果不止10行，会提示有省略的数据。如果结果为空，请说明没有找到相关信息。
    `
    
    messages.value.push({ role: 'assistant', content: '' })
    const lastMsgIndex = messages.value.length - 1

    await AIService.chatStream([
        { role: 'system', content: '你是一个智能数据助手。请根据提供的数据库查询结果回答用户问题。' },
        { role: 'user', content: summaryPrompt }
    ], (chunk) => {
        messages.value[lastMsgIndex].content += chunk
        scrollToBottom()
    })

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
          <div class="logs-container" v-if="searchLogs.length > 0">
            <div v-for="(log, index) in searchLogs" :key="index" class="log-item">
              {{ log }}
            </div>
          </div>
          <div v-if="searchResults.length > 0" class="results-container">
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
          <div v-if="searchResults.length === 0 && searchLogs.length === 0" class="empty-state">
            暂无查询结果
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

.logs-container {
  padding: 10px;
  background-color: #2b2b2b;
  color: #ddd;
  border-radius: 4px;
  margin-bottom: 10px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 12px;
  max-height: 250px;
  overflow-y: auto;
  flex-shrink: 0;
}

.log-item {
  margin-bottom: 4px;
  line-height: 1.4;
  word-break: break-all;
  border-bottom: 1px solid #333;
  padding-bottom: 2px;
}

.log-item:last-child {
  border-bottom: none;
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

