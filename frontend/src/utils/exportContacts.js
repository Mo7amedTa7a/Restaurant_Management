/**
 * Utilities for cleaning customer phone numbers and exporting contacts
 * as vCard (.vcf) and Google Contacts / Excel (.csv) files.
 */

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const EXTENDED_ARABIC_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export const toWesternDigits = (value = '') =>
  String(value)
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(EXTENDED_ARABIC_DIGITS.indexOf(d)));

/**
 * Normalizes a phone number into international E.164 format (defaults to Egypt +20).
 * Returns null if the phone number is empty or invalid.
 */
export const normalizePhone = (rawPhone) => {
  if (!rawPhone) return null;

  const trimmed = toWesternDigits(rawPhone).trim();
  if (!trimmed) return null;

  const startsWithPlus = trimmed.startsWith('+');
  const startsWith00 = trimmed.startsWith('00');
  let digits = trimmed.replace(/\D/g, '');

  if (!digits) return null;

  const isInternational = startsWithPlus || startsWith00;
  if (startsWith00) {
    digits = digits.slice(2);
  }

  // Egyptian mobile with country code and extra 0: 2001xxxxxxxxx -> +201xxxxxxxxx
  if (/^2001[0125]\d{8}$/.test(digits)) {
    return `+2${digits.slice(2)}`;
  }

  // Egyptian mobile with country code: 201xxxxxxxxx -> +201xxxxxxxxx
  if (/^201[0125]\d{8}$/.test(digits)) {
    return `+${digits}`;
  }

  // Egyptian mobile starting with 01: must be 11 digits (010/011/012/015)
  if (!isInternational && digits.startsWith('01')) {
    if (/^01[0125]\d{8}$/.test(digits)) {
      return `+2${digits}`;
    }
    return null;
  }

  // Egyptian mobile missing leading 0: 10/11/12/15 + 8 digits
  if (!isInternational && /^1[0125]\d{8}$/.test(digits)) {
    return `+20${digits}`;
  }

  // Other international numbers
  if (isInternational && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }

  // Other valid local/international numbers
  if (digits.length >= 10 && digits.length <= 15) {
    if (digits.startsWith('0')) {
      return `+2${digits}`;
    }
    return `+${digits}`;
  }

  return null;
};

const isMeaningfulName = (name) => {
  if (!name) return false;
  const cleaned = String(name).trim();
  if (!cleaned) return false;
  if (cleaned === '---' || cleaned === 'عميل غير مسجل') return false;
  return true;
};

/**
 * Cleans, validates, and deduplicates customer records by normalized phone number.
 */
export const prepareCustomerContacts = (customers = []) => {
  const map = new Map();
  let noPhoneCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;

  for (const customer of customers) {
    const rawPhone = customer?.customer_phone;
    if (!rawPhone || !String(rawPhone).trim()) {
      noPhoneCount += 1;
      continue;
    }

    const phone = normalizePhone(rawPhone);
    if (!phone) {
      invalidCount += 1;
      continue;
    }

    const candidateName = isMeaningfulName(customer?.customer_name)
      ? String(customer.customer_name).trim().replace(/\s+/g, ' ')
      : '';
    const candidateBirthday = customer?.customer_birthday
      ? String(customer.customer_birthday).trim()
      : '';

    if (map.has(phone)) {
      duplicateCount += 1;
      const existing = map.get(phone);
      if (candidateName && (!existing.name || candidateName.length > existing.name.length)) {
        existing.name = candidateName;
      }
      if (candidateBirthday && !existing.birthday) {
        existing.birthday = candidateBirthday;
      }
    } else {
      map.set(phone, {
        phone,
        rawPhone: String(rawPhone).trim(),
        name: candidateName,
        birthday: candidateBirthday,
      });
    }
  }

  const contacts = Array.from(map.values());

  return {
    contacts,
    stats: {
      totalRows: customers.length,
      validCount: contacts.length,
      duplicateCount,
      invalidCount,
      noPhoneCount,
    },
  };
};

const escapeVCardValue = (value = '') =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');

export const formatContactDisplayName = (contact, prefix = 'عميل فومو', fallbackNumber = 1) => {
  const cleanPrefix = String(prefix || '').trim();
  const cleanName = String(contact?.name || '').trim();

  if (cleanPrefix && cleanName) {
    return `${cleanPrefix} - ${cleanName}`;
  }
  if (cleanPrefix) {
    return `${cleanPrefix} ${fallbackNumber}`;
  }
  if (cleanName) {
    return cleanName;
  }
  return `عميل ${fallbackNumber}`;
};

/**
 * Generates a vCard 3.0 (.vcf) string compatible with Android, iPhone, and Google Contacts.
 */
export const buildVcfContent = (contacts, { prefix = 'عميل فومو', startIndex = 1, org = 'FOMO' } = {}) => {
  const escapedOrg = escapeVCardValue(org);
  const cards = contacts.map((contact, idx) => {
    const displayName = formatContactDisplayName(contact, prefix, startIndex + idx);
    const escapedName = escapeVCardValue(displayName);
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N;CHARSET=UTF-8:;${escapedName};;;`,
      `FN;CHARSET=UTF-8:${escapedName}`,
      `ORG;CHARSET=UTF-8:${escapedOrg}`,
      `TEL;TYPE=CELL,VOICE:${contact.phone}`,
    ];

    if (contact.birthday && /^\d{4}-\d{2}-\d{2}$/.test(contact.birthday)) {
      lines.push(`BDAY:${contact.birthday}`);
    }

    lines.push(`CATEGORIES;CHARSET=UTF-8:${escapedOrg}`);
    lines.push('END:VCARD');
    return lines.join('\r\n');
  });

  return `${cards.join('\r\n')}\r\n`;
};

const escapeCsvCell = (value = '') => {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
};

/**
 * Generates a UTF-8 CSV (with BOM for Excel) matching Google Contacts import format.
 */
export const buildGoogleCsvContent = (contacts, { prefix = 'عميل فومو', startIndex = 1, groupName = 'عملاء فومو' } = {}) => {
  const headers = [
    'Name',
    'Given Name',
    'Group Membership',
    'Phone 1 - Type',
    'Phone 1 - Value',
    'Birthday',
  ];

  const rows = contacts.map((contact, idx) => {
    const displayName = formatContactDisplayName(contact, prefix, startIndex + idx);
    return [
      displayName,
      displayName,
      `* myContacts ::: ${groupName}`,
      'Mobile',
      contact.phone,
      contact.birthday || '',
    ].map(escapeCsvCell).join(',');
  });

  return `\uFEFF${headers.join(',')}\r\n${rows.join('\r\n')}\r\n`;
};

/**
 * Splits contacts into evenly sized batches for optional gradual import.
 */
export const splitIntoBatches = (contacts, batchSize = 0) => {
  if (!contacts.length) return [];
  if (!batchSize || batchSize <= 0 || batchSize >= contacts.length) {
    return [
      {
        index: 1,
        start: 1,
        end: contacts.length,
        items: contacts,
      },
    ];
  }

  const batches = [];
  for (let i = 0; i < contacts.length; i += batchSize) {
    const items = contacts.slice(i, i + batchSize);
    batches.push({
      index: batches.length + 1,
      start: i + 1,
      end: i + items.length,
      items,
    });
  }
  return batches;
};

export const triggerFileDownload = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
