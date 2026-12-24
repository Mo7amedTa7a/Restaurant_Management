const bcrypt = require('bcryptjs');

/**
 * Safe, idempotent SQLite schema migrations and initial default seeds.
 * Runs automatically on backend startup without touching existing user data.
 */

const DEFAULT_CASHIER_PERMISSIONS = {
  showDashboard: true,
  showAnalytics: false,
  showBirthdays: false,
  tabOrders: true,
  tabProducts: false,
  tabOffers: false,
  tabCustomers: false,
  tabRepresentatives: false,
  tabShopHassala: false,
  tabPersonalHassala: false,
  tabSecurity: false,
  canManageShift: true,
  canReprintOrder: true,
  canEditOrder: false,
  canDeleteOrder: false,
  showOrderPrices: true,
  canApplyDiscount: true,
};

function ensureColumn(db, tableName, columnName, columnDef) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!columns.some((col) => col.name === columnName)) {
    db.prepare(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`).run();
  }
}

function runMigrations(db) {
  try {
    // Orders columns (shifts & flexible discounts)
    ensureColumn(db, 'orders', 'working_shift', 'TEXT');
    ensureColumn(db, 'orders', 'subtotal', 'REAL');
    ensureColumn(db, 'orders', 'discount_type', "TEXT DEFAULT 'percent'");
    ensureColumn(db, 'orders', 'discount_percent', 'REAL DEFAULT 0');
    ensureColumn(db, 'orders', 'discount_amount', 'REAL DEFAULT 0');
    ensureColumn(db, 'orders', 'discount_label', 'TEXT');

    // Order items columns (gift / free item flag)
    ensureColumn(db, 'order_items', 'is_gift', 'INTEGER DEFAULT 0');

    // Menu archiving & ingredients description
    ensureColumn(db, 'products', 'is_active', 'INTEGER DEFAULT 1');
    ensureColumn(db, 'products', 'description', 'TEXT');
    ensureColumn(db, 'categories', 'is_active', 'INTEGER DEFAULT 1');

    // Users PIN column (used by Dashboard security gate)
    ensureColumn(db, 'users', 'pin_code', "TEXT DEFAULT '0000'");

    // Optional per-product custom cost override for future fine-tuning
    ensureColumn(db, 'products', 'cost_price', 'REAL');
  } catch (err) {
    console.error('[Migrations] Column migration failed:', err);
  }

  // Seed default analytics financial settings (safe INSERT OR IGNORE)
  try {
    const upsertDefault = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    upsertDefault.run('analytics_start_date', '2026-12-19');
    upsertDefault.run('analytics_initial_capital', '15000');
    upsertDefault.run('analytics_profit_per_item', '20');
    upsertDefault.run('analytics_overhead_per_item', '10');
    upsertDefault.run('analytics_small_item_margin_pct', '30');
    upsertDefault.run('cashier_permissions', JSON.stringify(DEFAULT_CASHIER_PERMISSIONS));
  } catch (err) {
    console.error('[Migrations] Analytics settings seed failed:', err);
  }

  // Seed a default cashier user if no cashier account exists yet
  try {
    const { cnt } = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'cashier'").get();
    if (cnt === 0) {
      const existingByName = db.prepare("SELECT id FROM users WHERE username = 'cashier'").get();
      if (!existingByName) {
        const hashed = bcrypt.hashSync('123456', 10);
        db.prepare(
          'INSERT INTO users (username, password, role, full_name, pin_code) VALUES (?, ?, ?, ?, ?)'
        ).run('cashier', hashed, 'cashier', 'موظف الكاشير', '0000');
      }
    }
  } catch (err) {
    console.error('[Migrations] Default cashier seed failed:', err);
  }

  // Seed default manageable offers only if table is empty
  try {
    const { cnt } = db.prepare('SELECT COUNT(*) as cnt FROM offers').get();
    if (cnt === 0) {
      const insertOffer = db.prepare(`
        INSERT INTO offers (title, discount_type, discount_value, min_items, min_subtotal, description, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      insertOffer.run('عميل قديم', 'percent', 50, 0, 0, 'خصم الافتتاح لعملائنا القدامى (50%)', 1);
      insertOffer.run('عميل جديد', 'percent', 20, 0, 0, 'خصم الافتتاح للعملاء الجدد (20%)', 1);
    }
  } catch (err) {
    console.error('[Migrations] Default offers seed failed:', err);
  }
}

module.exports = { runMigrations };
