# FOMO — Restaurant Management & POS System

نظام متكامل لإدارة مطعم **FOMO Fast Food** ونقطة البيع (POS)، بتصميم حديث، تحليلات أرباح وتشغيل دقيقة، إدارة عروض وخصومات مرنة، ونظام صلاحيات منفصل للأدمن والكاشير.

---

## المميزات الرئيسية

- **شاشة الكاشير (POS):**
  - كروت موحّدة لكل صنف تجمع خيارَي **`سادة`** و **`موتزاريلا`** في كارت واحد سريع.
  - شريط أقسام رأسي على اليمين لتوسيع مساحة عرض الأصناف، واختيار نوع العيش (`سوري` / `فينو` / `شامي`).
  - عروض وخصومات مرنة (`%` أو مبلغ ثابت `ج.م`) وإمكانية جعل أي قطعة **هدية مجانية**.
  - طباعة فواتير حرارية تفصيلية (ESC/POS) عبر `backend/print_receipt.py`.
- **الأرباح وتحليلات المطعم (`/analytics`):**
  - معادلة ربح وتكلفة دقيقة لكل صنف (المكسب الصافي + مخصص الهالك والزيت والتغليف + تكلفة الخامات) مع إمكانية تعديل المعادلة في أي وقت.
  - متابعة استرداد رأس مال الخامات التشغيلية منذ تاريخ الافتتاح (`2026-12-19`).
  - تقارير يومية، أسبوعية (السبت ← الجمعة)، شهرية، سنوية، ومنذ بداية التشغيل.
  - مؤشرات تشغيلية: عدد الأوردرات ومتوسطها اليومي، أعلى 5 أصناف مبيعاً، ساعات الذروة، أداء أيام الأسبوع، توزيع أنواع العيش، العملاء المتكررين (VIP)، والأصناف الأقل مبيعاً.
- **بوابة الأدمن وصلاحيات الكاشير (`/admin/login` و `/admin`):**
  - صفحة دخول مخصصة للأدمن منفصلة عن دخول الكاشير.
  - تحكم فوري في إظهار أو إخفاء أي صفحة أو تبويب أو صلاحية (تعديل/حذف الطلب، إعادة الطباعة، إدارة الشفت، عرض الأسعار، تطبيق الخصومات) لحسابات الكاشير، مع قوالب جاهزة وإدارة حسابات الكاشير.
- **لوحة التحكم الشاملة (`/dashboard`):**
  - إدارة الطلبات والشفتات، المنيو والأصناف، العروض والخصومات، قاعدة العملاء (مع أعياد الميلاد وتصدير جهات الاتصال `.vcf` و `.csv` لواتساب و Google Contacts)، المناديب، حصالة المحل، وحصالة التوفير.

---

## التقنيات المستخدمة

| الجزء | التقنيات |
|---|---|
| **Backend** | Node.js, Express 5, SQLite (`better-sqlite3`), JWT, Bcrypt, Python (`print_receipt.py`) |
| **Frontend** | React 19, Vite 8, Redux Toolkit, React Router 7, Tailwind CSS v4, Axios, Lucide Icons |

---

## هيكل المشروع

```text
Restaurant_Management/
├── backend/
│   ├── config/          # ترحيلات قاعدة البيانات والإعدادات الافتراضية (migrations.js)
│   ├── middleware/      # حماية JWT وصلاحيات الأدمن ومعالجة الأخطاء
│   ├── routes/          # مسارات API (auth, permissions, analytics, orders, products, categories, offers, customers, representatives, hassala, personal_hassala)
│   ├── services/        # خدمة الطباعة الحرارية (printerService.js)
│   ├── utils/           # أدوات التاريخ المحلي
│   ├── db.js            # اتصال SQLite وتعريف الجداول
│   ├── index.js         # نقطة تشغيل السيرفر (Port 5000)
│   ├── menuData.js      # بيانات المنيو الرسمي
│   ├── seed.js          # تهيئة قاعدة بيانات جديدة بالمنيو الكامل
│   ├── print_receipt.py # سكربت الطابعة الحرارية
│   └── .gitignore
└── frontend/
    ├── public/          # أيقونة الموقع (favicon.svg)
    ├── src/
    │   ├── components/ui/   # مكونات واجهة موحدة (Modal, StatCard, EmptyState, LoadingState)
    │   ├── constants/       # ثوابت صلاحيات الكاشير الافتراضية
    │   ├── context/         # ThemeContext, AlertContext, PermissionsContext
    │   ├── features/        # وحدات معزولة لكل ميزة (pos, orders, analytics, admin, products, offers, customers, representatives, hassala, security)
    │   ├── layouts/         # التخطيط والشريط العلوي (MainLayout)
    │   ├── pages/           # نقاط المسارات
    │   ├── services/        # عميل Axios مع معالجة انتهاء الجلسة (api.js)
    │   ├── store/           # Redux Toolkit (authSlice, cartSlice)
    │   └── utils/           # التنسيقات وتصدير جهات الاتصال
    └── .gitignore
```

---

## التثبيت والتشغيل

### 1. تشغيل الـ Backend
```bash
cd backend
npm install
npm start
```
يعمل السيرفر افتراضياً على `http://localhost:5000` (ويتم تطبيق الترحيلات وإعدادات البداية تلقائياً عند التشغيل).

### 2. تشغيل الـ Frontend
```bash
cd frontend
npm install
npm run dev
```
تعمل الواجهة على `http://localhost:5173`.

### أوامر إضافية للفرونت إند
```bash
cd frontend
npm run lint   # فحص جودة الكود (ESLint)
npm run build  # بناء نسخة الإنتاج (Vite)
```

---

## مسارات الدخول الافتراضية

| البوابة | المسار | الحساب الافتراضي |
|---|---|---|
| **دخول الكاشير** | `/login` | `cashier` / `123456` |
| **دخول الأدمن** | `/admin/login` | `admin` / `admin123` |

> يُنصح بتغيير كلمات المرور من لوحة تحكم الأدمن (`/admin`) وتبويب الأمان بعد أول تشغيل.

---

## أبرز مسارات الـ API

- `POST /api/auth/login` و `POST /api/auth/admin-login` — تسجيل دخول الكاشير والأدمن.
- `GET/POST/PUT/DELETE /api/auth/users` — إدارة حسابات الكاشير (للأدمن فقط).
- `GET/PUT /api/permissions` — قراءة وتعديل صلاحيات الإظهار والإخفاء للكاشير.
- `GET /api/analytics/summary` و `GET/PUT /api/analytics/settings` — تقارير الأرباح والتحليلات وإعدادات المعادلة.
- `/api/products`, `/api/categories`, `/api/offers`, `/api/orders`, `/api/customers`, `/api/representatives`, `/api/hassala`, `/api/personal-hassala`.
