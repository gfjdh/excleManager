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
  const loading = ElLoading.service({
    lock: true,
    text: '正在解析 Excel 表格并请求 AI 生成数据库结构...',
    background: 'rgba(0, 0, 0, 0.7)',
  })

  try {
    const data = await readExcel(uploadFile.value)
    if (data.length === 0) throw new Error('表格为空')

    // 1. 准备样本数据给 AI
    const headers = Object.keys(data[0])
    const sample = data.slice(0, 3)
    
    // 生成表名 (去除扩展名，替换非字母数字字符)
    let tableName = currentFileName.value.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, "_")
    
    // 防止表名以数字开头
    if (/^\d/.test(tableName)) tableName = 'T_' + tableName

    const prompt = `
    我有一个 Excel 表格，表名为 "${tableName}"。
    表头字段为: ${JSON.stringify(headers)}。
    前三行数据样本为: ${JSON.stringify(sample)}。
    
    请帮我生成一个 SQLite 的 CREATE TABLE 语句。
    要求：
    1. 表名必须是 "${tableName}"。
    2. 根据样本数据推断字段类型 (INTEGER, REAL, TEXT)。
    3. 如果包含 "id" 且为数字，设为主键。
    4. 每个表头字段都必须包含在建表语句中，如果样本数据为空，则设为可空。
    5. 只返回一条 CREATE TABLE SQL语句，不要包含 markdown 格式，不要包含其他解释。
    `

    // 2. 调用 AI 获取建表语句
    const createTableSql = await AIService.chat([
        { role: 'system', content: '你是一个数据库专家，擅长将 Excel 数据转化为 SQLite 数据库表结构。只输出 SQL 语句，不要废话。' },
        { role: 'user', content: prompt }
    ])

    if (!createTableSql) throw new Error('AI 生成 SQL 失败')
    
    const cleanSql = createTableSql.replace(/```sql/g, '').replace(/```/g, '').trim()
    console.log("Create Table SQL:", cleanSql)

    // 3. 执行建表
    db.run(`DROP TABLE IF EXISTS "${tableName}"`) // 覆盖同名表
    db.run(cleanSql)

    // 4. 插入数据
    loading.text = '正在向数据库插入数据...'
    await insertData(tableName, data)

    ElMessage.success(`导入成功，表名: ${tableName}`)
    loadTables()
    currentFileName.value = ''
    uploadFile.value = null

  } catch (e: any) {
    console.error(e)
    ElMessage.error('导入失败: ' + e.message)
  } finally {
    loading.close()
    processing.value = false
  }
}

const readExcel = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result, { type: 'array' })
        const wsName = wb.SheetNames[0]
        const ws = wb.Sheets[wsName]
        const jsonData = XLSX.utils.sheet_to_json(ws)
        resolve(jsonData)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

const insertData = async (tableName: string, data: any[]) => {
  if (data.length === 0) return
  
  const headers = Object.keys(data[0])
  const columns = headers.map(h => `"${h}"`).join(',')
  const placeholders = headers.map(() => '?').join(',')
  
  // 使用事务批量插入
  db.exec('BEGIN TRANSACTION')
  try {
    for (const row of data) {
      const values = headers.map(h => {
        const val = row[h]
        if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`
        if (val === null || val === undefined) return 'NULL'
        return val
      })
      db.exec(`INSERT INTO "${tableName}" (${columns}) VALUES (${values.join(',')})`)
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

