import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ShieldCheck,
  LayoutGrid,
  SlidersHorizontal,
  BarChart3,
  Bell,
  History,
  Grid,
  Tag,
  Users,
  Wallet,
  Lock,
  Activity,
  Printer,
  Edit2,
  Trash2,
  DollarSign,
  Percent,
  Sparkles,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import MainLayout from '../../layouts/MainLayout';
import { useAlert } from '../../context/AlertContext';
import { usePermissions } from '../../context/PermissionsContext';
import { DEFAULT_CASHIER_PERMISSIONS } from '../../constants/permissions';
import VisibilityToggleCard from './components/VisibilityToggleCard';
import CashierAccountsSection from './components/CashierAccountsSection';

const PAGE_ITEMS = [
  {
    key: 'showDashboard',
    label: 'إظهار لوحة التحكم / الطلبات',
    description: 'يظهر للكاشير زر الدخول للطلبات أو التبويبات المسموحة',
    icon: SlidersHorizontal,
  },
  {
    key: 'showAnalytics',
    label: 'صفحة الأرباح والتحليلات',
    description: 'صافي الربح، رأس المال، تكلفة الخامات، وأداء المنتجات',
    icon: BarChart3,
    sensitive: true,
  },
  {
    key: 'showBirthdays',
    label: 'تنبيهات أعياد ميلاد العملاء',
    description: 'جرس الإشعارات في الشريط العلوي ولافتة أعياد الميلاد',
    icon: Bell,
  },
];

const TAB_ITEMS = [
  {
    key: 'tabOrders',
    label: 'الطلبات (سجل الشفت)',
    description: 'مشاهدة طلبات اليوم وإعادة الطباعة وإدارة الشفت',
    icon: History,
  },
  {
    key: 'tabProducts',
    label: 'المنتجات والمنيو',
    description: 'إضافة وتعديل وحذف أصناف وأسعار المنيو',
    icon: Grid,
    sensitive: true,
  },
  {
    key: 'tabOffers',
    label: 'العروض والخصومات',
    description: 'إنشاء وتعديل وإيقاف العروض الترويجية',
    icon: Tag,
  },
  {
    key: 'tabCustomers',
    label: 'العملاء وتصدير الأرقام',
    description: 'قاعدة بيانات أرقام العملاء وتصدير جهات الاتصال',
    icon: Users,
    sensitive: true,
  },
  {
    key: 'tabRepresentatives',
    label: 'المناديب وحساباتهم',
    description: 'فواتير التوصيل وحسابات المناديب',
    icon: Users,
  },
  {
    key: 'tabShopHassala',
    label: 'حصالة المحل',
    description: 'حركة الفلوس والوارد والمنصرف داخل المحل',
    icon: Wallet,
    sensitive: true,
  },
  {
    key: 'tabPersonalHassala',
    label: 'حصالة التوفير',
    description: 'التوفير الشخصي وصندوق الادخار',
    icon: Wallet,
    sensitive: true,
  },
  {
    key: 'tabSecurity',
    label: 'الأمان وتغيير كلمات المرور',
    description: 'تغيير كلمة المرور وكود الـ PIN',
    icon: Lock,
    sensitive: true,
  },
];

const ACTION_ITEMS = [
  {
    key: 'canManageShift',
    label: 'بدء وإنهاء الشفت',
    description: 'السماح للكاشير بفتح وإغلاق شفت العمل من صفحة الطلبات',
    icon: Activity,
  },
  {
    key: 'canReprintOrder',
    label: 'إعادة طباعة الفواتير',
    description: 'زر إعادة الطباعة داخل تفاصيل أي طلب مسجل',
    icon: Printer,
  },
  {
    key: 'canEditOrder',
    label: 'تعديل الطلبات بعد حفظها',
    description: 'تعديل الكميات أو الأصناف أو الخصم لطلب تم تسجيله مسبقاً',
    icon: Edit2,
    sensitive: true,
  },
  {
    key: 'canDeleteOrder',
    label: 'حذف الطلبات المسجلة',
    description: 'السماح بحذف طلب من السجل',
    icon: Trash2,
    sensitive: true,
  },
  {
    key: 'showOrderPrices',
    label: 'إظهار أسعار الفاتورة داخل التفاصيل',
    description: 'عند الإخفاء يرى الكاشير الأصناف والكميات فقط داخل سجل الطلبات',
    icon: DollarSign,
  },
  {
    key: 'canApplyDiscount',
    label: 'تطبيق خصومات وهدايا في شاشة البيع',
    description: 'زر الخصم وزر الصنف الهدية داخل سلة الكاشير',
    icon: Percent,
  },
];

const PRESETS = [
  {
    id: 'safe-cashier',
    label: 'وضع الكاشير الآمن (الموصى به)',
    description: 'البيع + الطلبات + الشفت + الطباعة فقط',
    permissions: DEFAULT_CASHIER_PERMISSIONS,
  },
  {
    id: 'shift-supervisor',
    label: 'وضع مشرف الشفت',
    description: 'الطلبات + تعديل + عروض + عملاء + مناديب (بدون أرباح أو حصالة)',
    permissions: {
      ...DEFAULT_CASHIER_PERMISSIONS,
      showBirthdays: true,
      tabOffers: true,
      tabCustomers: true,
      tabRepresentatives: true,
      canEditOrder: true,
    },
  },
  {
    id: 'pos-only',
    label: 'شاشة البيع فقط',
    description: 'إخفاء لوحة التحكم والطلبات والأرباح تماماً عن الكاشير',
    permissions: {
      ...DEFAULT_CASHIER_PERMISSIONS,
      showDashboard: false,
      tabOrders: false,
      showAnalytics: false,
      showBirthdays: false,
    },
  },
];

const ALL_ITEMS = [...PAGE_ITEMS, ...TAB_ITEMS, ...ACTION_ITEMS];

const AdminControlPage = () => {
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const user = useSelector((state) => state.auth.user);
  const { cashierPermissions, updatePermissions } = usePermissions();

  const [savingKey, setSavingKey] = useState(null);
  const [applyingPreset, setApplyingPreset] = useState(null);

  const handleToggle = async (key, nextVal) => {
    setSavingKey(key);
    try {
      const patch = { [key]: nextVal };
      // Automatically turn on showDashboard if admin enables any dashboard tab
      if (nextVal && key.startsWith('tab') && !cashierPermissions.showDashboard) {
        patch.showDashboard = true;
      }
      await updatePermissions(patch);
      const item = ALL_ITEMS.find((i) => i.key === key);
      showAlert(
        `${nextVal ? 'تم إظهار' : 'تم إخفاء'} «${item?.label || key}» للكاشير`,
        'success'
      );
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في حفظ التعديل', 'error');
    } finally {
      setSavingKey(null);
    }
  };

  const handleApplyPreset = async (preset) => {
    setApplyingPreset(preset.id);
    try {
      await updatePermissions(preset.permissions);
      showAlert(`تم تطبيق «${preset.label}» بنجاح`, 'success');
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في تطبيق القالب', 'error');
    } finally {
      setApplyingPreset(null);
    }
  };

  const visibleSummaryItems = ALL_ITEMS.filter((item) => {
    if (item.key.startsWith('tab') && !cashierPermissions.showDashboard) return false;
    return Boolean(cashierPermissions[item.key]);
  });

  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-7 max-w-7xl mx-auto space-y-6 pb-12">
          {/* Admin Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-fomo-orange text-white flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
                <ShieldCheck size={25} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                  تحكم الأدمن وصلاحيات الكاشير
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs md:text-sm mt-0.5">
                  اختر بالضبط إيه يظهر وإيه يختفي لحساب الكاشير — أي تغيير بيتطبق فوراً
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-l from-fomo-orange to-fomo-amber text-white font-black text-xs shadow-md shadow-fomo-orange/25 cursor-pointer hover:brightness-105"
              >
                <BarChart3 size={16} />
                <span>الأرباح والتحليلات</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-fomo-card-bg border border-zinc-200/80 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 font-black text-xs cursor-pointer hover:border-fomo-orange/40"
              >
                <SlidersHorizontal size={16} />
                <span>لوحة التحكم الكاملة</span>
              </button>
            </div>
          </div>

          {/* Live Cashier Preview + Presets */}
          <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 dark:from-[#171722] dark:via-[#14141d] dark:to-[#1d1712] text-white rounded-[28px] p-5 md:p-6 border border-white/[0.08] shadow-xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Eye size={20} />
                </div>
                <div>
                  <h2 className="text-base font-black">ما يراه الكاشير حالياً</h2>
                  <p className="text-xs font-bold text-zinc-400">
                    أنت كأدمن ترى كل شيء دائماً — الإعدادات هنا تنطبق على حسابات الكاشير فقط
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black self-start md:self-auto">
                <CheckCircle2 size={14} />
                <span>{visibleSummaryItems.length + 1} عناصر ظاهرة للكاشير</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-fomo-orange/20 border border-fomo-orange/35 text-fomo-orange text-xs font-black">
                <LayoutGrid size={13} />
                شاشة الكاشير (أساسية)
              </span>
              {visibleSummaryItems.map((item) => (
                <span
                  key={item.key}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/[0.07] border border-white/[0.1] text-zinc-100 text-xs font-bold"
                >
                  {item.label}
                </span>
              ))}
            </div>

            {/* Quick Presets */}
            <div className="pt-4 border-t border-white/[0.08]">
              <p className="text-xs font-black text-amber-400 flex items-center gap-1.5 mb-3">
                <Sparkles size={14} />
                قوالب جاهزة بضغطة واحدة
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={applyingPreset === preset.id}
                    onClick={() => handleApplyPreset(preset)}
                    className="text-right p-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-amber-500/40 transition-all cursor-pointer"
                  >
                    <p className="font-black text-xs md:text-sm text-white">{preset.label}</p>
                    <p className="text-[11px] font-bold text-zinc-400 mt-0.5">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle Sections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-6">
              <VisibilityToggleCard
                title="الصفحات والشريط العلوي"
                subtitle="التحكم في الصفحات الرئيسية الظاهرة للكاشير"
                icon={<LayoutGrid size={21} />}
                items={PAGE_ITEMS}
                permissions={cashierPermissions}
                savingKey={savingKey}
                onToggle={handleToggle}
              />

              <VisibilityToggleCard
                title="صلاحيات الطلبات وشاشة البيع"
                subtitle="التحكم الدقيق في الأزرار والأسعار داخل الطلبات والكاشير"
                icon={<SlidersHorizontal size={21} />}
                items={ACTION_ITEMS}
                permissions={cashierPermissions}
                savingKey={savingKey}
                onToggle={handleToggle}
              />
            </div>

            <VisibilityToggleCard
              title="تبويبات لوحة التحكم"
              subtitle="اختر التبويبات التي يراها الكاشير عند فتح لوحة التحكم"
              icon={<Grid size={21} />}
              items={TAB_ITEMS}
              permissions={cashierPermissions}
              disabled={!cashierPermissions.showDashboard}
              disabledNote="لوحة التحكم مخفية حالياً عن الكاشير — فعّل «إظهار لوحة التحكم / الطلبات» لإتاحة التبويبات المحددة هنا."
              savingKey={savingKey}
              onToggle={handleToggle}
            />
          </div>

          {/* Cashier Accounts Manager */}
          <CashierAccountsSection currentUserId={user?.id} />
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminControlPage;
