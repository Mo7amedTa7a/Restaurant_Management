const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

function buildAuthPayload(user) {
  const normalizedRole = String(user.role || 'cashier').toLowerCase();
  const token = jwt.sign(
    { id: user.id, role: normalizedRole },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: normalizedRole,
      full_name: user.full_name,
    },
  };
}

// Register (Admin only)
router.post('/register', authenticateToken, requireAdmin, async (req, res) => {
  const { username, password, role, full_name } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)');
    const info = stmt.run(username.trim(), hashedPassword, role === 'admin' ? 'admin' : 'cashier', full_name || username.trim());
    res.status(201).json({ id: info.lastInsertRowid, username: username.trim(), role: role === 'admin' ? 'admin' : 'cashier' });
  } catch {
    res.status(400).json({ error: 'اسم المستخدم موجود بالفعل أو البيانات غير صالحة' });
  }
});

// Standard Login (Cashier or Admin)
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get((username || '').trim());
    if (!user) return res.status(400).json({ error: 'اسم المستخدم غير موجود' });

    const isMatch = await bcrypt.compare(password || '', user.password);
    if (!isMatch) return res.status(400).json({ error: 'كلمة المرور غير صحيحة' });

    res.json(buildAuthPayload(user));
  } catch {
    res.status(500).json({ error: 'حدث خطأ في السيرفر' });
  }
});

// Dedicated Admin Login (Rejects non-admin accounts)
router.post('/admin-login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get((username || '').trim());
    if (!user) return res.status(400).json({ error: 'بيانات الأدمن غير صحيحة' });

    const isMatch = await bcrypt.compare(password || '', user.password);
    if (!isMatch) return res.status(400).json({ error: 'بيانات الأدمن غير صحيحة' });

    if (String(user.role || '').toLowerCase() !== 'admin') {
      return res.status(403).json({
        error: 'هذا الحساب مخصص للكاشير فقط — استخدم صفحة دخول الكاشير',
      });
    }

    res.json(buildAuthPayload(user));
  } catch {
    res.status(500).json({ error: 'حدث خطأ في السيرفر' });
  }
});

// Verify active session token and return fresh user profile
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db
      .prepare('SELECT id, username, role, full_name FROM users WHERE id = ?')
      .get(req.user.id);
    if (!user) return res.status(401).json({ error: 'الحساب غير موجود' });
    res.json({
      user: {
        ...user,
        role: String(user.role || 'cashier').toLowerCase(),
      },
    });
  } catch {
    res.status(500).json({ error: 'حدث خطأ في السيرفر' });
  }
});

// Admin: List all users (for managing cashier accounts)
router.get('/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = db
      .prepare('SELECT id, username, role, full_name FROM users ORDER BY CASE WHEN role = \'admin\' THEN 0 ELSE 1 END, id ASC')
      .all();
    res.json(users);
  } catch (err) {
    console.error('List Users Error:', err);
    res.status(500).json({ error: 'فشل في جلب قائمة الحسابات' });
  }
});

// Admin: Create new cashier or admin user
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
  const { username, password, full_name, role } = req.body;
  const cleanUsername = (username || '').trim();
  const cleanName = (full_name || '').trim() || cleanUsername;
  const safeRole = role === 'admin' ? 'admin' : 'cashier';

  if (!cleanUsername || cleanUsername.length < 3) {
    return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' });
  }
  if (!password || String(password).length < 4) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 4 أحرف على الأقل' });
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUsername);
    if (existing) {
      return res.status(400).json({ error: 'اسم المستخدم مستخدم بالفعل' });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const info = db
      .prepare('INSERT INTO users (username, password, role, full_name, pin_code) VALUES (?, ?, ?, ?, ?)')
      .run(cleanUsername, hashedPassword, safeRole, cleanName, '0000');

    res.status(201).json({
      id: info.lastInsertRowid,
      username: cleanUsername,
      role: safeRole,
      full_name: cleanName,
    });
  } catch (err) {
    console.error('Create User Error:', err);
    res.status(500).json({ error: 'فشل في إنشاء الحساب' });
  }
});

// Admin: Reset password for any user
router.put('/users/:id/password', authenticateToken, requireAdmin, async (req, res) => {
  const targetId = Number(req.params.id);
  const { newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 4 أحرف على الأقل' });
  }
  try {
    const hashed = await bcrypt.hash(String(newPassword), 10);
    const info = db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashed, targetId);
    if (info.changes === 0) return res.status(404).json({ error: 'الحساب غير موجود' });
    res.json({ message: 'تم تحديث كلمة المرور بنجاح' });
  } catch (err) {
    console.error('Reset User Password Error:', err);
    res.status(500).json({ error: 'فشل في تحديث كلمة المرور' });
  }
});

// Admin: Delete a cashier/secondary account (never self or last admin)
router.delete('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  const targetId = Number(req.params.id);
  try {
    if (targetId === req.user.id) {
      return res.status(400).json({ error: 'لا يمكنك حذف حسابك الحالي' });
    }
    const target = db.prepare('SELECT id, role FROM users WHERE id = ?').get(targetId);
    if (!target) return res.status(404).json({ error: 'الحساب غير موجود' });

    if (target.role === 'admin') {
      const { cnt } = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'").get();
      if (cnt <= 1) {
        return res.status(400).json({ error: 'لا يمكن حذف آخر حساب أدمن في النظام' });
      }
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
    res.json({ message: 'تم حذف الحساب بنجاح' });
  } catch (err) {
    console.error('Delete User Error:', err);
    res.status(500).json({ error: 'فشل في حذف الحساب' });
  }
});

// Change Password
router.put('/change-password', authenticateToken, async (req, res) => {
  const { userId, newPassword } = req.body;
  const targetId = req.user.role === 'admin' && userId ? Number(userId) : req.user.id;
  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const stmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
    const info = stmt.run(hashedPassword, targetId);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change Password Error:', error);
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// Change PIN
router.put('/change-pin', authenticateToken, async (req, res) => {
  const { userId, newPin } = req.body;
  const targetId = req.user.role === 'admin' && userId ? Number(userId) : req.user.id;
  try {
    const stmt = db.prepare('UPDATE users SET pin_code = ? WHERE id = ?');
    stmt.run(newPin, targetId);
    res.json({ message: 'PIN updated successfully' });
  } catch (error) {
    console.error('Change PIN Error:', error);
    res.status(500).json({ error: 'Failed to update PIN' });
  }
});

// Verify PIN
router.post('/verify-pin', async (req, res) => {
  const { userId, pin } = req.body;
  try {
    const user = db.prepare('SELECT pin_code FROM users WHERE id = ?').get(userId);
    if (user && user.pin_code === pin) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'كود الحماية غير صحيح' });
    }
  } catch {
    res.status(500).json({ error: 'فشل في التحقق من الكود' });
  }
});

module.exports = router;
