const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

const DEFAULT_CASHIER_PERMISSIONS = {
  // Navigation & Pages
  showDashboard: true,
  showAnalytics: false,
  showBirthdays: false,
  // Dashboard Tabs
  tabOrders: true,
  tabProducts: false,
  tabOffers: false,
  tabCustomers: false,
  tabRepresentatives: false,
  tabShopHassala: false,
  tabPersonalHassala: false,
  tabSecurity: false,
  // POS & Orders Actions
  canManageShift: true,
  canReprintOrder: true,
  canEditOrder: false,
  canDeleteOrder: false,
  showOrderPrices: true,
  canApplyDiscount: true,
};

function loadCashierPermissions() {
  try {
    const row = db.prepare("SELECT value FROM settings WHERE key = 'cashier_permissions'").get();
    if (!row || !row.value) return { ...DEFAULT_CASHIER_PERMISSIONS };
    const parsed = JSON.parse(row.value);
    const merged = { ...DEFAULT_CASHIER_PERMISSIONS };
    for (const key of Object.keys(DEFAULT_CASHIER_PERMISSIONS)) {
      if (typeof parsed[key] === 'boolean') {
        merged[key] = parsed[key];
      }
    }
    return merged;
  } catch {
    return { ...DEFAULT_CASHIER_PERMISSIONS };
  }
}

router.get('/', (req, res) => {
  try {
    res.json({
      permissions: loadCashierPermissions(),
      defaults: DEFAULT_CASHIER_PERMISSIONS,
    });
  } catch (err) {
    console.error('Get Permissions Error:', err);
    res.status(500).json({ error: 'فشل في تحميل إعدادات الصلاحيات' });
  }
});

router.put('/', authenticateToken, requireAdmin, (req, res) => {
  try {
    const incoming = req.body?.permissions || req.body || {};
    const current = loadCashierPermissions();
    const next = { ...current };

    for (const key of Object.keys(DEFAULT_CASHIER_PERMISSIONS)) {
      if (typeof incoming[key] === 'boolean') {
        next[key] = incoming[key];
      }
    }

    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
      'cashier_permissions',
      JSON.stringify(next)
    );

    res.json({ permissions: next });
  } catch (err) {
    console.error('Update Permissions Error:', err);
    res.status(500).json({ error: 'فشل في حفظ الصلاحيات' });
  }
});

module.exports = router;
module.exports.DEFAULT_CASHIER_PERMISSIONS = DEFAULT_CASHIER_PERMISSIONS;
module.exports.loadCashierPermissions = loadCashierPermissions;
