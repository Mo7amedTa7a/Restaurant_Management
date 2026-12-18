const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all active categories
router.get('/', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories WHERE COALESCE(is_active, 1) = 1 ORDER BY id ASC').all();
  res.json(categories);
});

// Add category
router.post('/', (req, res) => {
  const { name, image } = req.body;
  const stmt = db.prepare('INSERT INTO categories (name, image, is_active) VALUES (?, ?, 1)');
  const info = stmt.run(name, image || null);
  res.status(201).json({ id: info.lastInsertRowid, name, image: image || null });
});

module.exports = router;
