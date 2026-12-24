const express = require('express');
const router = express.Router();
const db = require('../db');

const COMBO_CATEGORY_NAME = 'العروض';

const ensureComboCategory = () => {
  const existing = db.prepare('SELECT id, is_active FROM categories WHERE name = ?').get(COMBO_CATEGORY_NAME);
  if (existing) {
    if (existing.is_active === 0) {
      db.prepare('UPDATE categories SET is_active = 1 WHERE id = ?').run(existing.id);
    }
    return existing.id;
  }
  const info = db.prepare('INSERT INTO categories (name, is_active) VALUES (?, 1)').run(COMBO_CATEGORY_NAME);
  return info.lastInsertRowid;
};

// ==================== Invoice Discount Offers (percent / fixed) ====================

// Get all invoice discount offers (?active=1 for POS)
router.get('/', (req, res) => {
  try {
    const onlyActive = req.query.active === '1' || req.query.active === 'true';
    const sql = onlyActive
      ? 'SELECT * FROM offers WHERE COALESCE(is_active, 1) = 1 ORDER BY id ASC'
      : 'SELECT * FROM offers ORDER BY is_active DESC, id DESC';
    const offers = db.prepare(sql).all();
    res.json(offers);
  } catch (error) {
    console.error('Failed to fetch offers:', error);
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

// Create invoice discount offer
router.post('/', (req, res) => {
  try {
    const {
      title,
      discount_type = 'percent',
      discount_value = 0,
      min_items = 0,
      min_subtotal = 0,
      description = '',
      is_active = 1,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'اسم العرض مطلوب' });
    }
    const type = discount_type === 'fixed' ? 'fixed' : 'percent';
    const val = Number(discount_value);
    if (Number.isNaN(val) || val <= 0) {
      return res.status(400).json({ error: 'قيمة الخصم يجب أن تكون أكبر من صفر' });
    }
    if (type === 'percent' && val > 100) {
      return res.status(400).json({ error: 'نسبة الخصم لا يمكن أن تتجاوز 100%' });
    }

    const info = db.prepare(`
      INSERT INTO offers (title, discount_type, discount_value, min_items, min_subtotal, description, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(title).trim(),
      type,
      val,
      Math.max(0, parseInt(min_items, 10) || 0),
      Math.max(0, Number(min_subtotal) || 0),
      description ? String(description).trim() : null,
      is_active ? 1 : 0
    );

    const created = db.prepare('SELECT * FROM offers WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (error) {
    console.error('Failed to create offer:', error);
    res.status(500).json({ error: 'Failed to create offer' });
  }
});

// Update invoice discount offer
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    const discount_type = req.body.discount_type !== undefined
      ? (req.body.discount_type === 'fixed' ? 'fixed' : 'percent')
      : existing.discount_type;
    const discount_value = req.body.discount_value !== undefined
      ? Number(req.body.discount_value)
      : existing.discount_value;
    const min_items = req.body.min_items !== undefined
      ? Math.max(0, parseInt(req.body.min_items, 10) || 0)
      : existing.min_items;
    const min_subtotal = req.body.min_subtotal !== undefined
      ? Math.max(0, Number(req.body.min_subtotal) || 0)
      : existing.min_subtotal;
    const description = req.body.description !== undefined
      ? (req.body.description ? String(req.body.description).trim() : null)
      : existing.description;
    const is_active = req.body.is_active !== undefined
      ? (req.body.is_active ? 1 : 0)
      : existing.is_active;

    if (!title) {
      return res.status(400).json({ error: 'اسم العرض مطلوب' });
    }
    if (Number.isNaN(discount_value) || discount_value <= 0) {
      return res.status(400).json({ error: 'قيمة الخصم يجب أن تكون أكبر من صفر' });
    }
    if (discount_type === 'percent' && discount_value > 100) {
      return res.status(400).json({ error: 'نسبة الخصم لا يمكن أن تتجاوز 100%' });
    }

    db.prepare(`
      UPDATE offers
      SET title = ?, discount_type = ?, discount_value = ?, min_items = ?, min_subtotal = ?, description = ?, is_active = ?
      WHERE id = ?
    `).run(title, discount_type, discount_value, min_items, min_subtotal, description, is_active, id);

    const updated = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    console.error('Failed to update offer:', error);
    res.status(500).json({ error: 'Failed to update offer' });
  }
});

// Toggle invoice offer active state
router.patch('/:id/toggle', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM offers WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Offer not found' });

    const nextActive = existing.is_active ? 0 : 1;
    db.prepare('UPDATE offers SET is_active = ? WHERE id = ?').run(nextActive, id);
    res.json({ ...existing, is_active: nextActive });
  } catch (error) {
    console.error('Failed to toggle offer:', error);
    res.status(500).json({ error: 'Failed to toggle offer' });
  }
});

// Delete invoice offer
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const info = db.prepare('DELETE FROM offers WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Offer not found' });
    res.json({ message: 'Offer deleted successfully' });
  } catch (error) {
    console.error('Failed to delete offer:', error);
    res.status(500).json({ error: 'Failed to delete offer' });
  }
});

// ==================== Combo / Bundle Offers (products in 'العروض' category) ====================

// Get all combo offers (both active and paused) for Dashboard management
router.get('/combos', (req, res) => {
  try {
    const cat = db.prepare('SELECT id FROM categories WHERE name = ?').get(COMBO_CATEGORY_NAME);
    if (!cat) return res.json([]);
    const combos = db.prepare(`
      SELECT id, name, price, description, category_id, COALESCE(is_active, 1) as is_active
      FROM products
      WHERE category_id = ?
      ORDER BY is_active DESC, id DESC
    `).all(cat.id);
    res.json(combos);
  } catch (error) {
    console.error('Failed to fetch combo offers:', error);
    res.status(500).json({ error: 'Failed to fetch combo offers' });
  }
});

// Create a combo offer
router.post('/combos', (req, res) => {
  try {
    const { name, price, description = '', is_active = 1 } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'اسم عرض الوجبة مطلوب' });
    }
    const numPrice = Number(price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ error: 'سعر العرض غير صالح' });
    }

    const catId = ensureComboCategory();
    const info = db.prepare(`
      INSERT INTO products (name, price, category_id, description, is_active)
      VALUES (?, ?, ?, ?, ?)
    `).run(String(name).trim(), numPrice, catId, description ? String(description).trim() : null, is_active ? 1 : 0);

    const created = db.prepare('SELECT id, name, price, description, category_id, is_active FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (error) {
    console.error('Failed to create combo offer:', error);
    res.status(500).json({ error: 'Failed to create combo offer' });
  }
});

// Update a combo offer
router.put('/combos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Combo offer not found' });

    const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    const price = req.body.price !== undefined ? Number(req.body.price) : existing.price;
    const description = req.body.description !== undefined
      ? (req.body.description ? String(req.body.description).trim() : null)
      : existing.description;
    const is_active = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : existing.is_active;

    if (!name) return res.status(400).json({ error: 'اسم العرض مطلوب' });
    if (Number.isNaN(price) || price < 0) return res.status(400).json({ error: 'سعر العرض غير صالح' });

    db.prepare('UPDATE products SET name = ?, price = ?, description = ?, is_active = ? WHERE id = ?')
      .run(name, price, description, is_active, id);

    const updated = db.prepare('SELECT id, name, price, description, category_id, is_active FROM products WHERE id = ?').get(id);
    res.json(updated);
  } catch (error) {
    console.error('Failed to update combo offer:', error);
    res.status(500).json({ error: 'Failed to update combo offer' });
  }
});

// Toggle combo offer active state
router.patch('/combos/:id/toggle', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT id, name, price, description, category_id, COALESCE(is_active, 1) as is_active FROM products WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Combo offer not found' });

    const nextActive = existing.is_active ? 0 : 1;
    db.prepare('UPDATE products SET is_active = ? WHERE id = ?').run(nextActive, id);
    res.json({ ...existing, is_active: nextActive });
  } catch (error) {
    console.error('Failed to toggle combo offer:', error);
    res.status(500).json({ error: 'Failed to toggle combo offer' });
  }
});

// Delete combo offer (archives if referenced in historical orders)
router.delete('/combos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const ref = db.prepare('SELECT COUNT(*) as count FROM order_items WHERE product_id = ?').get(id);
    if (ref && ref.count > 0) {
      db.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id);
      return res.json({ message: 'Combo archived (referenced in orders)', archived: true });
    }
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Combo offer not found' });
    res.json({ message: 'Combo deleted successfully', archived: false });
  } catch (error) {
    console.error('Failed to delete combo offer:', error);
    res.status(500).json({ error: 'Failed to delete combo offer' });
  }
});

module.exports = router;
