import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const dataDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'pricecheck.db')
const db = new Database(dbPath)

// Enable WAL mode for better concurrent performance
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specification TEXT DEFAULT '',
    unit TEXT NOT NULL,
    factory_price REAL NOT NULL,
    category TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    total_cost REAL NOT NULL,
    total_quoted REAL NOT NULL,
    overall_margin REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS quote_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    factory_price REAL NOT NULL,
    quoted_price REAL NOT NULL,
    guidance_price REAL NOT NULL,
    margin REAL NOT NULL,
    FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE
  );
`)

// Seed data if products table is empty
const count = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }
if (count.cnt === 0) {
  const insert = db.prepare(
    'INSERT INTO products (name, specification, unit, factory_price, category) VALUES (?, ?, ?, ?, ?)'
  )

  const seedData = [
    ['左旋螺纹钢锚杆', 'Φ20×2400mm', '根', 18.5, '锚杆'],
    ['左旋螺纹钢锚杆', 'Φ22×2400mm', '根', 22.0, '锚杆'],
    ['右旋螺纹钢锚杆', 'Φ20×2200mm', '根', 17.0, '锚杆'],
    ['预应力锚索', 'Φ17.8×6300mm', '根', 65.0, '锚索'],
    ['预应力锚索', 'Φ21.6×8300mm', '根', 95.0, '锚索'],
    ['预应力锚索', 'Φ17.8×7300mm', '根', 72.0, '锚索'],
    ['拱形托盘', '150×150×10mm', '块', 4.5, '托盘'],
    ['平托盘', '120×120×8mm', '块', 3.2, '托盘'],
    ['高强度托盘', '150×150×12mm', '块', 6.0, '托盘'],
    ['W钢带', '280×4000×3mm', '根', 38.0, '钢带'],
    ['梯子梁', '3600mm', '根', 28.0, '钢带'],
    ['M钢带', '250×3600×3mm', '根', 34.0, '钢带'],
    ['树脂锚固剂', 'MSK2335', '卷', 5.8, '锚固剂'],
    ['树脂锚固剂', 'MSZ2360', '卷', 7.2, '锚固剂'],
    ['树脂锚固剂', 'MSK2850', '卷', 9.5, '锚固剂'],
    ['金属网片', '1×2m', '张', 12.0, '网片'],
    ['钢筋网片', '1.2×2m Φ6.5', '张', 25.0, '网片'],
    ['经纬网', '1×2m', '张', 8.5, '网片'],
    ['锚杆螺母', 'M22', '个', 1.2, '配件'],
    ['锚杆垫片', 'Φ22', '个', 0.8, '配件'],
    ['锚索锁具', '三孔锁具', '套', 12.0, '配件'],
    ['锚索托盘', '300×300×16mm', '块', 15.0, '配件'],
  ]

  const insertMany = db.transaction((data: (string | number)[][]) => {
    for (const row of data) {
      insert.run(...row)
    }
  })
  insertMany(seedData)
}

export default db
