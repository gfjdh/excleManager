import initSqlJs, { type Database } from 'sql.js'

const DB_NAME = 'sql_db'
const STORE_NAME = 'db_store'
const DB_KEY = 'sqlite_dump'

export class DBService {
  private db: Database | null = null
  private static instance: DBService

  static getInstance(): DBService {
    if (!DBService.instance) {
      DBService.instance = new DBService()
    }
    return DBService.instance
  }

  async init() {
    if (this.db) return

    try {
      const SQL = await initSqlJs({
        locateFile: () => `/sql-wasm.wasm`
      })

      const savedData = await this.loadFromIndexedDB()
      if (savedData) {
        this.db = new SQL.Database(new Uint8Array(savedData))
      } else {
        this.db = new SQL.Database()
      }
      console.log('Database initialized')
    } catch (e) {
      console.error('Failed to initialize database', e)
      throw e
    }
  }

  private loadFromIndexedDB(): Promise<ArrayBuffer | null> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1)
      request.onupgradeneeded = (e: any) => {
        const db = e.target.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      request.onsuccess = (e: any) => {
        const db = e.target.result
        const tx = db.transaction(STORE_NAME, 'readonly')
        const store = tx.objectStore(STORE_NAME)
        const getReq = store.get(DB_KEY)
        getReq.onsuccess = () => resolve(getReq.result)
        getReq.onerror = () => reject(getReq.error)
      }
      request.onerror = (e) => reject(request.error)
    })
  }

  async save() {
    if (!this.db) return
    const data = this.db.export()
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1)
      request.onsuccess = (e: any) => {
        const db = e.target.result
        const tx = db.transaction(STORE_NAME, 'readwrite')
        const store = tx.objectStore(STORE_NAME)
        const putReq = store.put(data, DB_KEY)
        putReq.onsuccess = () => resolve()
        putReq.onerror = () => reject(putReq.error)
      }
      request.onerror = () => reject(request.error)
    })
  }

  exec(sql: string) {
    if (!this.db) throw new Error("DB not initialized")
    return this.db.exec(sql)
  }

  run(sql: string) {
    if (!this.db) throw new Error("DB not initialized")
    this.db.run(sql)
    this.save() // Auto save after modification
  }
  
  // High level helpers
  getTables(): string[] {
    try {
      const res = this.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
      if (res.length > 0 && res[0].values) {
          return res[0].values.flat() as string[]
      }
    } catch (e) {
      console.error("Error getting tables", e)
    }
    return []
  }

  getTableInfo(tableName: string) {
     return this.exec(`PRAGMA table_info("${tableName}")`)
  }

  dropTable(tableName: string) {
    this.run(`DROP TABLE IF EXISTS "${tableName}"`)
  }
}
