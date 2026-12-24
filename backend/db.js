const Database = require('better-sqlite3');
const path = require('path');
const { getLocalDateString } = require('./utils/date');
const { runMigrations } = require('./config/migrations');

const dbPath = path.resolve(__dirname, 'restaurant.db');
const db = new Database(dbPath);

// Initialize core schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'cashier')) NOT NULL,
    full_name TEXT,
    pin_code TEXT DEFAULT '0000',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    category_id INTEGER,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    customer_name TEXT,
    customer_phone TEXT,
    customer_birthday DATE,
    subtotal REAL,
    discount_type TEXT DEFAULT 'percent',
    discount_percent REAL DEFAULT 0,
    discount_amount REAL DEFAULT 0,
    discount_label TEXT,
    total_amount REAL NOT NULL,
    payment_method TEXT,
    working_shift TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    bread_type TEXT,
    is_gift INTEGER DEFAULT 0,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS representatives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS representative_bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    representative_id INTEGER,
    total_amount REAL NOT NULL,
    status TEXT CHECK(status IN ('pending', 'paid')) DEFAULT 'pending',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (representative_id) REFERENCES representatives(id)
  );

  CREATE TABLE IF NOT EXISTS representative_bill_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_id INTEGER,
    product_name TEXT NOT NULL,
    quantity REAL NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (bill_id) REFERENCES representative_bills(id)
  );

  CREATE TABLE IF NOT EXISTS hassala (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE UNIQUE NOT NULL,
    amount_in REAL DEFAULT 0,
    amount_out REAL DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS hassala_out_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hassala_id INTEGER,
    item_name TEXT NOT NULL,
    amount REAL NOT NULL,
    FOREIGN KEY (hassala_id) REFERENCES hassala(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS personal_hassala (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE UNIQUE NOT NULL,
    amount REAL DEFAULT 0,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    discount_type TEXT CHECK(discount_type IN ('percent', 'fixed')) NOT NULL DEFAULT 'percent',
    discount_value REAL NOT NULL DEFAULT 0,
    min_items INTEGER DEFAULT 0,
    min_subtotal REAL DEFAULT 0,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Initialize default shift settings if absent
db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('current_working_shift', ?)").run(getLocalDateString());
db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('working_shift_status', 'active')").run();
db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('working_shift_start_time', ?)").run(new Date().toISOString());
db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('working_shift_end_time', NULL)").run();

// Run idempotent column migrations & default offer seeds
runMigrations(db);

module.exports = db;
