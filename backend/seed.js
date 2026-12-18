const bcrypt = require('bcryptjs');
const db = require('./db');
const { MENU_CATEGORIES, MENU_PRODUCTS } = require('./menuData');

/**
 * FOMO Database Seeder
 * Initializes the database with the current FOMO menu and default admin user.
 */

async function seed() {
  console.log('🚀 Starting Database Seeding...');

  try {
    // Clear existing data in correct order (dependency order)
    console.log('🧹 Cleaning up old data...');
    db.exec('DELETE FROM order_items');
    db.exec('DELETE FROM orders');
    db.exec('DELETE FROM products');
    db.exec('DELETE FROM categories');
    db.exec('DELETE FROM users');

    // Reset autoincrement sequences
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('order_items', 'orders', 'products', 'categories', 'users')");
    console.log('✅ Database cleared and reset.');

    // 1. Create default admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    db.prepare('INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)')
      .run('admin', hashedPassword, 'admin', 'System Administrator');
    console.log('✅ Admin user created (User: admin / Pass: admin123)');

    // 2. Create categories
    console.log('📂 Seeding categories...');
    const catStmt = db.prepare('INSERT INTO categories (name, is_active) VALUES (?, 1)');
    MENU_CATEGORIES.forEach(cat => catStmt.run(cat));

    // Get category IDs for product mapping
    const catRows = db.prepare('SELECT id, name FROM categories').all();
    const catMap = {};
    catRows.forEach(row => catMap[row.name] = row.id);
    console.log(`✅ ${MENU_CATEGORIES.length} Categories seeded.`);

    // 3. Create products
    console.log('🍔 Seeding products...');
    const prodStmt = db.prepare('INSERT INTO products (name, price, category_id, description, is_active) VALUES (?, ?, ?, ?, 1)');
    MENU_PRODUCTS.forEach(p => prodStmt.run(p.name, p.price, catMap[p.category], p.description || null));
    console.log(`✅ ${MENU_PRODUCTS.length} Products seeded successfully.`);

    console.log('🎉 Seeding process completed successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

seed().then(() => {
  process.exit(0);
});
