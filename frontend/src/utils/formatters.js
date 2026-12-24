/**
 * Shared formatting helpers for Arabic dates/times, digits, and WhatsApp links.
 */

export const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toUtcIso = (dateStr) => {
  if (!dateStr) return null;
  return dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
};

export const formatOrderTime = (dateStr) => {
  const iso = toUtcIso(dateStr);
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
};

export const formatOrderDateTime = (dateStr) => {
  const iso = toUtcIso(dateStr);
  if (!iso) return '';
  return new Date(iso).toLocaleString('ar-EG');
};

export const formatArabicFullDate = (ymdStr) => {
  if (!ymdStr) return '---';
  const [y, m, d] = ymdStr.split('-');
  if (!y || !m || !d) return ymdStr;
  return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatArabicMonth = (ym) => {
  if (!ym) return '';
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('ar-EG', {
    month: 'long',
    year: 'numeric',
  });
};

export const normalizeDigits = (str = '') => String(str).replace(/\D/g, '');

export const buildWhatsAppUrl = (phone) => {
  const digits = normalizeDigits(phone);
  if (!digits) return '#';
  const normalized = digits.startsWith('01') ? `2${digits}` : digits;
  return `https://wa.me/${normalized}`;
};

export const calculateAge = (birthday) => {
  if (!birthday) return null;
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};
