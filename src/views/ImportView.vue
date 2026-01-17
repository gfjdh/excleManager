<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { DBService } from '@/services/db'
import { AIService } from '@/services/ai'
import * as XLSX from 'xlsx'
import { ElMessage, ElLoading } from 'element-plus'

const tables = ref<string[]>([])
const currentFileName = ref('')
const uploadFile = ref<any>(null)
const previewData = ref<any[]>([])
const tableStructurePreview = ref<any[]>([])
const showPreview = ref(false)
const processing = ref(false)

// New state for import dialog
const importDialogVisible = ref(false)
const activeStep = ref(0)
const aiOutput = ref('')
const importLog = ref<string[]>([])

const db = DBService.getInstance()

onMounted(async () => {
  await db.init()
  loadTables()
})

const loadTables = () => {
  tables.value = db.getTables()
}

const handleFileChange = async (file: any) => {
  currentFileName.value = file.name
  uploadFile.value = file.raw
}

const processFile = async () => {
  if (!uploadFile.value) {
    ElMessage.warning('请先选择文件')
    return
  }

  processing.value = true
  importDialogVisible.value = true
  activeStep.value = 0
  aiOutput.value = ''
  importLog.value = []

  try {
    importLog.value.push('开始读取 Excel 文件...')
    
    // Give UI a chance to render
    await new Promise(r => setTimeout(r, 100))

    const sheets = await readExcel(uploadFile.value)
    if (sheets.length === 0) throw new Error('表格为空或无工作表')
    
    importLog.value.push(`Excel 读取成功，共 ${sheets.length} 个工作表`)
    activeStep.value = 1

    const baseFileName = currentFileName.value.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, "_")

    for (const sheet of sheets) {
      const { sheetName, data } = sheet
      if (data.length === 0) {
        importLog.value.push(`工作表 [${sheetName}] 为空，跳过`)
        continue
      }

      importLog.value.push(`--------------------------------`)
      importLog.value.push(`开始处理工作表: ${sheetName}`)

      // 1. 准备样本数据给 AI (前5行 raw data)
      const sample = data.slice(0, 5)
      
      // 生成表名: 如果只有一个 Sheet 则使用文件名，否则使用 文件名_Sheet名
      // sanitize sheet name
      const safeSheetName = sheetName.replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, "_")
      
      let tableName = sheets.length === 1 ? baseFileName : `${baseFileName}_${safeSheetName}`
      
      // 防止表名以数字开头
      if (/^\d/.test(tableName)) tableName = 'T_' + tableName

      const prompt = `
      我有一个 Excel 表格数据的二维数组样本（前5行）。
      数据样本: ${JSON.stringify(sample)}。
      
      请分析数据，推断表头和字段类型，生成一个 SQLite 的 CREATE TABLE 语句。
      要求：
      1. 表名必须是 "${tableName}"。
      2. 通常第一行是表头。如果第一行某些列为空，请自动生成字段名 (如 field_B, field_C)。
      3. 必须确保列名唯一：如果发现多行嵌套的表头名称，请合理调整列名，以避免 "duplicate column name" 错误。
      4. 根据数据推断字段类型 (INTEGER, REAL, TEXT)。
      5. 字段顺序必须与 Excel 列顺序完全一致 (从左到右)。
      6. 不要创建样本数据中不存在的额外字段。
      7. 只返回一条 CREATE TABLE SQL语句。不要包含 markdown 格式，不要其他废话。
      `

      importLog.value.push(`正在分析 [${sheetName}] 结构...`)
      
      // 2. 调用 AI 获取建表语句 (Stream)
      let createTableSql = ''
      try {
          await AIService.chatStream(
              [
                  { role: 'system', content: '你是一个数据库专家。' },
                  { role: 'user', content: prompt }
              ],
              (chunk) => {
                  createTableSql += chunk
                  aiOutput.value = createTableSql
              }
          )
      } catch (streamError: any) {
           throw streamError
      }

      if (!createTableSql) throw new Error(`AI 生成 [${sheetName}] SQL 失败`)
      
      const cleanSql = createTableSql.replace(/```sql/g, '').replace(/```/g, '').trim()
      aiOutput.value = cleanSql 
      
      importLog.value.push(`[${sheetName}] AI 结构生成完成`)
      
      // 3. 执行建表
      await new Promise(r => setTimeout(r, 100))
      
      db.run(`DROP TABLE IF EXISTS "${tableName}"`)
      db.run(cleanSql)
      importLog.value.push(`表 "${tableName}" 创建成功`)

      // 4. 获取实际创建的列名（确保顺序一致）
      const tableInfo = db.getTableInfo(tableName) 
      
      // 插入数据
      importLog.value.push(`正在向 "${tableName}" 插入数据...`)
      await new Promise(r => setTimeout(r, 100))
      
      const columns = db.getTableInfo(tableName)[0].values.map((c: any) => c[1])

      await insertData(tableName, data, columns)
      
      importLog.value.push(`[${sheetName}] 数据插入成功`)
    }

    activeStep.value = 3
    ElMessage.success(`导入成功`)
    loadTables()
    
    // Cleaning up state
    currentFileName.value = ''
    uploadFile.value = null

  } catch (e: any) {
    console.error(e)
    importLog.value.push(`导入失败: ${e.message}`)
    ElMessage.error('导入失败: ' + e.message)
  } finally {
    processing.value = false
  }
}

const readExcel = (file: File): Promise<{ sheetName: string; data: any[][] }[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result, { type: 'array' })
        const result = wb.SheetNames.map(name => ({
          sheetName: name,
          data: XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1 }) as any[][]
        }))
        resolve(result)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

const insertData = async (tableName: string, data: any[][], columns: string[]) => {
  if (data.length <= 1) return // 只有表头或空
  
  const colNames = columns.map(c => `"${c}"`).join(',')
  
  // 从第一行数据开始 (index 1), index 0 是表头
  const dataRows = data.slice(1)

  // 使用事务批量插入
  db.exec('BEGIN TRANSACTION')
  try {
    for (const row of dataRows) {
      if (!row || row.length === 0) continue

      // 构造 values，确保与 columns 数量一致
      // row 可能比 columns 短 (后面为空)，或者长 (数据多于表头)
      // 我们以生成的 columns 数量为准
      const values = columns.map((_, index) => {
        const val = row[index]
        if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`
        if (val === null || val === undefined) return 'NULL'
        return val
      })
      
      db.exec(`INSERT INTO "${tableName}" (${colNames}) VALUES (${values.join(',')})`)
    }
    
    db.exec('COMMIT')
  } catch (e) {
    db.exec('ROLLBACK')
    throw e
  }

  await db.save() // Only save once at the end
}

const deleteTable = (name: string) => {
  try {
    db.dropTable(name)
    loadTables()
    ElMessage.success('删除成功')
    if (previewData.value && showPreview.value) showPreview.value = false
  } catch (e: any) {
    ElMessage.error('删除失败')
  }
}

const viewTable = (name: string) => {
  try {
    // Get table info
    const info = db.getTableInfo(name)
    // The result from PRAGMA table_info is [[cid, name, type, notnull, dflt_value, pk]]
    if (info.length > 0) {
        tableStructurePreview.value = info[0].values.map((v: any) => ({
            cid: v[0],
            name: v[1],
            type: v[2],
            pk: v[5]
        }))
    }

    // Get table data
    const res = db.exec(`SELECT * FROM "${name}" LIMIT 20`)
    if (res.length > 0) {
      const columns = res[0].columns
      const values = res[0].values
      previewData.value = values.map((row: any[]) => {
        const obj: any = {}
        columns.forEach((col, idx) => {
          obj[col] = row[idx]
        })
        return obj
      })
    } else {
      previewData.value = []
    }
    showPreview.value = true
  } catch (e) {
    console.error(e)
    ElMessage.error('查询数据失败')
  }
}
</script>

<template>
  <div class="import-view">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>导入 Excel 表格</span>
        </div>
      </template>
      <div class="upload-area">
        <el-upload
          drag
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          accept=".xlsx, .xls"
          :limit="1"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            拖拽文件到这里 或 <em>点击上传</em>
          </div>
        </el-upload>
        <div style="margin-top: 15px; text-align: center;">
             <el-button type="primary" @click="processFile" :loading="processing" :disabled="!uploadFile">开始解析并存入数据库</el-button>
        </div>
      </div>
    </el-card>

    <el-card class="box-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>已有表格列表</span>
          <el-button type="text" @click="loadTables">刷新</el-button>
        </div>
      </template>
      <el-table :data="tables.map(t => ({ name: t }))" style="width: 100%">
        <el-table-column prop="name" label="表名" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="viewTable(scope.row.name)">查看数据</el-button>
            <el-button size="small" type="danger" @click="deleteTable(scope.row.name)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Import Progress Dialog -->
    <el-dialog 
        v-model="importDialogVisible" 
        title="导入进度" 
        width="60%" 
        :close-on-click-modal="false" 
        :close-on-press-escape="false" 
        :show-close="!processing"
    >
      <el-steps :active="activeStep" finish-status="success" align-center style="margin-bottom: 20px;">
        <el-step title="读取文件" />
        <el-step title="AI生成结构" />
        <el-step title="创建表与插入" />
      </el-steps>

      <div style="height: 300px; display: flex; flex-direction: column;">
          <div style="flex: 1; overflow-y: auto; background: #f5f7fa; padding: 10px; border-radius: 4px; border: 1px solid #e4e7ed;">
            <div v-if="aiOutput" style="white-space: pre-wrap; font-family: monospace; margin-bottom: 15px;">
              <div style="font-weight: bold; margin-bottom: 5px; color: #409EFF;">AI 回答:</div>
              {{ aiOutput }}
            </div>
            
             <div v-if="importLog.length > 0">
                 <div style="font-weight: bold; margin-bottom: 5px; color: #67C23A;">执行日志:</div>
                 <div v-for="(log, index) in importLog" :key="index" style="font-size: 12px; line-height: 1.5; color: #606266;">
                    - {{ log }}
                 </div>
             </div>
          </div>
      </div>
      
       <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false" :disabled="processing">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="showPreview" title="数据预览 & 结构" width="80%">
      <h3>表格结构</h3>
      <el-table :data="tableStructurePreview" border size="small" style="margin-bottom: 20px;">
        <el-table-column prop="cid" label="ID" width="50" />
        <el-table-column prop="name" label="字段名" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="pk" label="主键" />
      </el-table>

      <h3>前 20 条数据</h3>
      <el-table :data="previewData" border height="400">
        <el-table-column 
            v-for="col in Object.keys(previewData[0] || {})" 
            :key="col" 
            :prop="col" 
            :label="col" 
        />
      </el-table>
    </el-dialog>
  </div>
</template>

<style scoped>
.upload-area {
  padding: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

