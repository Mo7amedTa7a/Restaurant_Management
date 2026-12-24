import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LogOut,
  User,
  LayoutGrid,
  Moon,
  Sun,
  SlidersHorizontal,
  BarChart3,
  ShoppingCart,
  Bell,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { useTheme } from '../context/ThemeContext';
import { usePermissions } from '../context/PermissionsContext';
import api from '../services/api';
import logoImg from '../assets/logo/logo.png';

const DASHBOARD_TAB_KEYS = [
  'tabOrders',
  'tabProducts',
  'tabOffers',
  'tabCustomers',
  'tabRepresentatives',
  'tabShopHassala',
  'tabPersonalHassala',
  'tabSecurity',
];

const MainLayout = ({ children, setIsCartOpen, isCartOpen, cartCount = 0 }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isDarkMode, toggleTheme } = useTheme();
  const { isAdmin, can } = usePermissions();
  const user = useSelector((state) => state.auth.user);
  const [birthdayCount, setBirthdayCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const hasAnyDashboardTab = DASHBOARD_TAB_KEYS.some((key) => can(key));
  const showDashboardNav = can('showDashboard') && hasAnyDashboardTab;
  const showAnalyticsNav = can('showAnalytics');
  const showBirthdaysNav = can('showBirthdays') && can('tabCustomers');

  useEffect(() => {
    if (!showBirthdaysNav) return;
    let active = true;
    const fetchBirthdays = async () => {
      try {
        const res = await api.get('/customers/birthdays');
        if (active) setBirthdayCount(res.data.length);
      } catch {
        // Silently ignore background badge refresh errors
      }
    };
    fetchBirthdays();
    const interval = setInterval(fetchBirthdays, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [showBirthdaysNav]);

  const isPosPage = location.pathname === '/';
  const isDashboardPage = location.pathname === '/dashboard';
  const isAnalyticsPage = location.pathname === '/analytics';
  const isAdminPage = location.pathname === '/admin';

  const handleNavigate = (path) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    dispatch(logout());
    navigate('/login');
  };

  const navBtnClass = (active) =>
    `flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
      active
        ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-md shadow-fomo-orange/25'
        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
    }`;

  const mobileNavBtnClass = (active) =>
    `w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-sm transition-all ${
      active
        ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-lg shadow-fomo-orange/25'
        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]'
    }`;

  return (
    <div
      className="h-screen bg-fomo-light-bg dark:bg-fomo-dark-bg text-zinc-900 dark:text-white flex flex-col overflow-hidden transition-colors duration-250"
      dir="rtl"
    >
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute top-0 right-0 w-72 h-full bg-white dark:bg-fomo-card-bg shadow-2xl flex flex-col border-l border-zinc-200/70 dark:border-white/[0.06]">
            <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.06]">
              <img src={logoImg} alt="FOMO" className="h-9 object-contain" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-xl"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              <button
                type="button"
                onClick={() => handleNavigate('/')}
                className={mobileNavBtnClass(isPosPage)}
              >
                <LayoutGrid size={18} /> شاشة الكاشير
              </button>

              {showDashboardNav && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/dashboard')}
                  className={mobileNavBtnClass(isDashboardPage)}
                >
                  <SlidersHorizontal size={18} /> {isAdmin ? 'لوحة التحكم' : 'الطلبات'}
                </button>
              )}

              {showAnalyticsNav && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/analytics')}
                  className={mobileNavBtnClass(isAnalyticsPage)}
                >
                  <BarChart3 size={18} /> الأرباح والتحليلات
                </button>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/admin')}
                  className={mobileNavBtnClass(isAdminPage)}
                >
                  <ShieldCheck size={18} /> صلاحيات الكاشير
                </button>
              )}

              <div className="border-t border-zinc-100 dark:border-white/[0.06] my-3" />

              {showBirthdaysNav && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/dashboard?tab=customers')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
                >
                  <Bell size={18} /> أعياد ميلاد اليوم
                  {birthdayCount > 0 && (
                    <span className="mr-auto min-w-5 h-5 px-1.5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full font-black">
                      {birthdayCount}
                    </span>
                  )}
                </button>
              )}

              {can('tabSecurity') && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/dashboard?tab=security')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
                >
                  <User size={18} /> الأمان والحساب
                </button>
              )}

              {!isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavigate('/admin/login')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-sm text-amber-500 bg-amber-500/10 hover:bg-amber-500/15"
                >
                  <ShieldCheck size={18} /> دخول الأدمن
                </button>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                {isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              </button>
            </nav>

            <div className="p-4 border-t border-zinc-100 dark:border-white/[0.06]">
              <div className="flex items-center gap-3 px-3 py-2 mb-3">
                <div className="w-10 h-10 bg-fomo-orange/15 rounded-2xl flex items-center justify-center text-fomo-orange font-black">
                  {(user?.username || 'A')[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-black text-sm">{user?.full_name || user?.username || 'المستخدم'}</p>
                  <p className="text-[11px] text-emerald-500 font-bold">
                    {isAdmin ? 'حساب أدمن' : 'حساب كاشير'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl font-black text-sm text-rose-500 bg-rose-500/10 hover:bg-rose-500/15 transition-all"
              >
                <LogOut size={18} /> تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Glass Header */}
      <header className="h-15 border-b border-zinc-200/80 dark:border-white/[0.06] flex items-center justify-between px-3 md:px-5 bg-white/85 dark:bg-fomo-card-bg/85 backdrop-blur-xl shrink-0 z-20">
        <div className="flex items-center gap-3 md:gap-5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 text-zinc-500 dark:text-zinc-400 hover:text-fomo-orange rounded-xl"
            aria-label="القائمة"
          >
            <Menu size={22} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img src={logoImg} alt="FOMO" className="h-8 md:h-9 object-contain transition-transform group-hover:scale-105" />
          </button>

          {/* Segmented Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-100/90 dark:bg-white/[0.04] p-1 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className={navBtnClass(isPosPage)}
            >
              <LayoutGrid size={15} />
              <span>الكاشير</span>
            </button>

            {showDashboardNav && (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className={navBtnClass(isDashboardPage)}
              >
                <SlidersHorizontal size={15} />
                <span>{isAdmin ? 'لوحة التحكم' : 'الطلبات'}</span>
              </button>
            )}

            {showAnalyticsNav && (
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className={navBtnClass(isAnalyticsPage)}
              >
                <BarChart3 size={15} />
                <span>الأرباح والتحليلات</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className={navBtnClass(isAdminPage)}
              >
                <ShieldCheck size={15} />
                <span>صلاحيات الكاشير</span>
              </button>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden md:flex p-2.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-fomo-orange hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-all cursor-pointer"
            title={isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Birthdays Notification */}
          {showBirthdaysNav && (
            <button
              type="button"
              onClick={() => navigate('/dashboard?tab=customers')}
              className="hidden md:flex relative p-2.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-fomo-orange hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-all cursor-pointer"
              title="أعياد ميلاد اليوم"
            >
              <Bell size={18} />
              {birthdayCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full font-black animate-pulse">
                  {birthdayCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Toggle on POS */}
          {isPosPage && setIsCartOpen && (
            <button
              type="button"
              onClick={() => setIsCartOpen(!isCartOpen)}
              className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                isCartOpen
                  ? 'bg-fomo-orange/10 border-fomo-orange/30 text-fomo-orange'
                  : 'bg-zinc-100 dark:bg-white/[0.05] border-transparent text-zinc-600 dark:text-zinc-300 hover:border-fomo-orange/30'
              }`}
            >
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">السلة</span>
              {cartCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 bg-fomo-orange text-white text-[11px] flex items-center justify-center rounded-full font-black tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Quick Admin Switch for Cashier Session */}
          {!isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-black transition-all cursor-pointer"
              title="تسجيل دخول الأدمن"
            >
              <ShieldCheck size={15} />
              <span>دخول الأدمن</span>
            </button>
          )}

          {/* User Chip */}
          <button
            type="button"
            onClick={() => {
              if (isAdmin) navigate('/admin');
              else if (can('tabSecurity')) navigate('/dashboard?tab=security');
            }}
            className={`hidden md:flex items-center gap-2 pr-1.5 pl-3 py-1 rounded-2xl bg-zinc-100/80 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.06] transition-all ${
              isAdmin || can('tabSecurity') ? 'hover:border-fomo-orange/40 cursor-pointer' : 'cursor-default'
            }`}
            title={isAdmin ? 'لوحة تحكم الأدمن والصلاحيات' : user?.username}
          >
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${
                isAdmin ? 'bg-amber-500/20 text-amber-500' : 'bg-fomo-orange/15 text-fomo-orange'
              }`}
            >
              {(user?.username || 'A')[0].toUpperCase()}
            </span>
            <div className="text-right leading-tight">
              <span className="block text-xs font-black text-zinc-700 dark:text-zinc-200">
                {user?.username || 'user'}
              </span>
              <span className="block text-[9px] font-bold text-zinc-400">
                {isAdmin ? 'أدمن' : 'كاشير'}
              </span>
            </div>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="hidden md:flex p-2.5 rounded-xl text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
            title="تسجيل الخروج"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden min-h-0">{children}</main>
    </div>
  );
};

export default MainLayout;
