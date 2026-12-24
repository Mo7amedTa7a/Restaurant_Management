const jwt = require('jsonwebtoken');

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

function authenticateToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'انتهت جلسة الدخول — يرجى تسجيل الدخول مرة أخرى' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || String(req.user.role || '').toLowerCase() !== 'admin') {
    return res.status(403).json({ error: 'هذه الصلاحية مخصصة للأدمن فقط' });
  }
  return next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
};
