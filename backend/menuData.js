/**
 * FOMO New Menu Catalog
 * Shared between database migration and seed.js.
 */

const MENU_CATEGORIES = [
  'السندوتشات',
  'فطار سندوتشات',
  'الفطائر الحادقة',
  'فطار فطائر',
  'الفطائر الحلوة',
  'فرايز بوكس',
  'الإضافات',
  'المشروبات',
];

const MENU_PRODUCTS = [
  // ==================== السندوتشات (شامي - فينو - سوري) ====================
  { category: 'السندوتشات', name: 'استربس سادة', price: 55, description: 'استربس، بطاطس، لانشون، رومي' },
  { category: 'السندوتشات', name: 'استربس موتزاريلا', price: 60, description: 'استربس، بطاطس، لانشون، رومي، موتزاريلا' },
  { category: 'السندوتشات', name: 'بانيه سادة', price: 50, description: 'فراخ بانيه، بطاطس، لانشون، رومي' },
  { category: 'السندوتشات', name: 'بانيه موتزاريلا', price: 55, description: 'فراخ بانيه، بطاطس، لانشون، رومي، موتزاريلا' },
  { category: 'السندوتشات', name: 'شاورما سادة', price: 60, description: 'شاورما، بطاطس، ثومية' },
  { category: 'السندوتشات', name: 'شاورما موتزاريلا', price: 65, description: 'شاورما، بطاطس، ثومية، موتزاريلا' },
  { category: 'السندوتشات', name: 'تشيكن رانش سادة', price: 50, description: 'فراخ، بطاطس، خس، صوص رانش' },
  { category: 'السندوتشات', name: 'تشيكن رانش موتزاريلا', price: 55, description: 'فراخ، بطاطس، خس، صوص رانش، موتزاريلا' },
  { category: 'السندوتشات', name: 'فاهيتا فراخ سادة', price: 55, description: 'فراخ، بطاطس، صوص رانش' },
  { category: 'السندوتشات', name: 'فاهيتا فراخ موتزاريلا', price: 60, description: 'فراخ، بطاطس، صوص رانش، موتزاريلا' },
  { category: 'السندوتشات', name: 'تشيكن اتشيز سادة', price: 55, description: 'فراخ، بطاطس، خس، صوص الجبنة' },
  { category: 'السندوتشات', name: 'تشيكن اتشيز موتزاريلا', price: 60, description: 'فراخ، بطاطس، خس، صوص الجبنة، موتزاريلا' },
  { category: 'السندوتشات', name: 'كبدة سادة', price: 55, description: 'كبدة إسكندراني، بصل، فلفل' },
  { category: 'السندوتشات', name: 'كبدة موتزاريلا', price: 60, description: 'كبدة إسكندراني، بصل، فلفل، موتزاريلا' },
  { category: 'السندوتشات', name: 'كفتة سادة', price: 55, description: 'كفتة، بطاطس، طحينة' },
  { category: 'السندوتشات', name: 'كفتة موتزاريلا', price: 60, description: 'كفتة، بطاطس، طحينة، موتزاريلا' },
  { category: 'السندوتشات', name: 'سجق سادة', price: 55, description: 'سجق، بطاطس، طحينة' },
  { category: 'السندوتشات', name: 'سجق موتزاريلا', price: 60, description: 'سجق، بطاطس، طحينة، موتزاريلا' },

  // ==================== فطار سندوتشات ====================
  { category: 'فطار سندوتشات', name: 'بطاطس سادة', price: 35, description: 'بطاطس، كاتشب ومايونيز' },
  { category: 'فطار سندوتشات', name: 'بطاطس موتزاريلا', price: 40, description: 'بطاطس، كاتشب ومايونيز، موتزاريلا' },
  { category: 'فطار سندوتشات', name: 'بطاطس تشيز سادة', price: 40, description: 'بطاطس، صوص جبنة شيدر' },
  { category: 'فطار سندوتشات', name: 'بطاطس تشيز موتزاريلا', price: 45, description: 'بطاطس، صوص جبنة شيدر، موتزاريلا' },
  { category: 'فطار سندوتشات', name: 'بيض بسطرمة سادة', price: 40, description: 'بسطرمة، بيض، جبنة، بطاطس' },
  { category: 'فطار سندوتشات', name: 'بيض بسطرمة موتزاريلا', price: 45, description: 'بسطرمة، بيض، جبنة، بطاطس، موتزاريلا' },
  { category: 'فطار سندوتشات', name: 'بسطرمة كيري سادة', price: 40, description: 'بسطرمة، كيري، بطاطس' },
  { category: 'فطار سندوتشات', name: 'بسطرمة كيري موتزاريلا', price: 45, description: 'بسطرمة، كيري، بطاطس، موتزاريلا' },
  { category: 'فطار سندوتشات', name: 'بيض سادة', price: 30, description: 'بيض، بطاطس، صوص' },
  { category: 'فطار سندوتشات', name: 'بيض موتزاريلا', price: 35, description: 'بيض، بطاطس، صوص، موتزاريلا' },

  // ==================== الفطائر الحادقة ====================
  { category: 'الفطائر الحادقة', name: 'فطيرة استربس سادة', price: 85, description: 'استربس، لانشون، رومي، بطاطس' },
  { category: 'الفطائر الحادقة', name: 'فطيرة استربس موتزاريلا', price: 90, description: 'استربس، لانشون، رومي، بطاطس، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة بانيه سادة', price: 80, description: 'فراخ بانيه، بطاطس، لانشون، رومي' },
  { category: 'الفطائر الحادقة', name: 'فطيرة بانيه موتزاريلا', price: 85, description: 'فراخ بانيه، بطاطس، لانشون، رومي، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة شاورما سادة', price: 95, description: 'شاورما، بطاطس، ثومية' },
  { category: 'الفطائر الحادقة', name: 'فطيرة شاورما موتزاريلا', price: 105, description: 'شاورما، بطاطس، ثومية، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة فاهيتا فراخ سادة', price: 90, description: 'فراخ، بطاطس، صوص رانش' },
  { category: 'الفطائر الحادقة', name: 'فطيرة فاهيتا فراخ موتزاريلا', price: 100, description: 'فراخ، بطاطس، صوص رانش، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة كبدة سادة', price: 75, description: 'كبدة، بطاطس، طحينة' },
  { category: 'الفطائر الحادقة', name: 'فطيرة كبدة موتزاريلا', price: 80, description: 'كبدة، بطاطس، طحينة، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة كفتة سادة', price: 90, description: 'كفتة، بطاطس، طحينة' },
  { category: 'الفطائر الحادقة', name: 'فطيرة كفتة موتزاريلا', price: 95, description: 'كفتة، بطاطس، طحينة، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة سجق سادة', price: 85, description: 'سجق، بطاطس، طحينة' },
  { category: 'الفطائر الحادقة', name: 'فطيرة سجق موتزاريلا', price: 90, description: 'سجق، بطاطس، طحينة، موتزاريلا' },
  { category: 'الفطائر الحادقة', name: 'فطيرة سوبر مكس سادة', price: 105, description: 'شاورما، سجق، بسطرمة، بطاطس، صوص' },
  { category: 'الفطائر الحادقة', name: 'فطيرة سوبر مكس موتزاريلا', price: 110, description: 'شاورما، سجق، بسطرمة، بطاطس، صوص، موتزاريلا' },

  // ==================== فطار فطائر ====================
  { category: 'فطار فطائر', name: 'فطيرة بسطرمة بيض سادة', price: 70, description: 'بسطرمة، بيض، جبنة، بطاطس' },
  { category: 'فطار فطائر', name: 'فطيرة بسطرمة بيض موتزاريلا', price: 75, description: 'بسطرمة، بيض، جبنة، بطاطس، موتزاريلا' },
  { category: 'فطار فطائر', name: 'فطيرة بطاطس تشيز سادة', price: 60, description: 'بطاطس، صوص شيدر' },
  { category: 'فطار فطائر', name: 'فطيرة بطاطس تشيز موتزاريلا', price: 65, description: 'بطاطس، صوص شيدر، موتزاريلا' },
  { category: 'فطار فطائر', name: 'فطيرة بطاطس سادة', price: 50, description: 'بطاطس، كاتشب ومايونيز' },
  { category: 'فطار فطائر', name: 'فطيرة بطاطس موتزاريلا', price: 55, description: 'بطاطس، كاتشب ومايونيز، موتزاريلا' },
  { category: 'فطار فطائر', name: 'فطيرة بيض سادة', price: 50, description: 'بيض، جبنة، بطاطس' },
  { category: 'فطار فطائر', name: 'فطيرة بيض موتزاريلا', price: 55, description: 'بيض، جبنة، بطاطس، موتزاريلا' },
  { category: 'فطار فطائر', name: 'فطيرة مكس لانشون رومي سادة', price: 55, description: 'رومي، لانشون، جبنة، بطاطس' },
  { category: 'فطار فطائر', name: 'فطيرة مكس لانشون رومي موتزاريلا', price: 60, description: 'رومي، لانشون، جبنة، بطاطس، موتزاريلا' },

  // ==================== الفطائر الحلوة ====================
  { category: 'الفطائر الحلوة', name: 'فطيرة نوتيلا كلاسيك', price: 45, description: null },
  { category: 'الفطائر الحلوة', name: 'فطيرة نوتيلا بالموز', price: 50, description: null },
  { category: 'الفطائر الحلوة', name: 'فطيرة نوتيلا اوريو', price: 50, description: null },
  { category: 'الفطائر الحلوة', name: 'فطيرة سوبر حلو', price: 60, description: 'نوتيلا، لوتس، موز' },
  { category: 'الفطائر الحلوة', name: 'فطيرة دابل حلو', price: 45, description: 'حلاوة طحينية، مربى' },
  { category: 'الفطائر الحلوة', name: 'فطيرة تربل حلو', price: 50, description: 'حلاوة طحينية، مربى، عسل أبيض' },
  { category: 'الفطائر الحلوة', name: 'فطيرة فور سيزون', price: 60, description: 'نوتيلا، حلاوة طحينية، مربى، عسل أبيض' },

  // ==================== فرايز بوكس ====================
  { category: 'فرايز بوكس', name: 'بطاطس سادة (فرايز بوكس)', price: 45, description: 'فرايز بوكس' },
  // صوصات فرايز بوكس
  { category: 'فرايز بوكس', name: 'صوص كاتشب (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص مايونيز (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص موتزاريلا (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص رانش (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص باربيكيو (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص شيدر (فرايز)', price: 15, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص هالبينو شيدر (فرايز)', price: 20, description: 'صوصات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'صوص سويت شيلي (فرايز)', price: 10, description: 'صوصات فرايز بوكس' },
  // إضافات فرايز بوكس
  { category: 'فرايز بوكس', name: 'إضافة استربس (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة بانيه (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة شاورما (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة فاهيتا (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة سجق (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة كفتة (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },
  { category: 'فرايز بوكس', name: 'إضافة كبدة (فرايز)', price: 25, description: 'إضافات فرايز بوكس' },

  // ==================== الإضافات ====================
  { category: 'الإضافات', name: 'إضافة موتزاريلا', price: 10, description: null },
  { category: 'الإضافات', name: 'كول سلو', price: 15, description: null },
  { category: 'الإضافات', name: 'ثومية', price: 10, description: null },
  { category: 'الإضافات', name: 'حشو زيادة', price: 25, description: null },
  { category: 'الإضافات', name: 'طحينة', price: 10, description: null },
  { category: 'الإضافات', name: 'مخلل', price: 10, description: null },

  // ==================== المشروبات ====================
  { category: 'المشروبات', name: 'فيوري', price: 20, description: null },
  { category: 'المشروبات', name: 'مياه صغيرة', price: 5, description: null },
  { category: 'المشروبات', name: 'مياه كبيرة', price: 10, description: null },
  { category: 'المشروبات', name: 'ماكس', price: 15, description: null },
  { category: 'المشروبات', name: 'بيبسي', price: 15, description: null },
  { category: 'المشروبات', name: 'تويست', price: 15, description: null },
];

module.exports = {
  MENU_CATEGORIES,
  MENU_PRODUCTS,
};
