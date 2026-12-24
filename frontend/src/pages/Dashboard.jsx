import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  History,
  Grid,
  Tag,
  Users,
  User as UserIcon,
  Wallet,
  Search,
  Plus,
  Cake,
  X,
} from 'lucide-react';
import api from '../services/api';
import MainLayout from '../layouts/MainLayout';
import { useAlert } from '../context/AlertContext';
import { usePermissions } from '../context/PermissionsContext';

// Modular Feature Tabs
import OrdersTab from '../features/orders/OrdersTab';
import ProductsTab from '../features/products/ProductsTab';
import ProductFormModal from '../features/products/ProductFormModal';
import OffersTab from '../features/offers/OffersTab';
import CustomersTab from '../features/customers/CustomersTab';
import RepresentativesTab from '../features/representatives/RepresentativesTab';
import ShopHassalaTab from '../features/hassala/ShopHassalaTab';
import PersonalHassalaTab from '../features/hassala/PersonalHassalaTab';
import SecurityTab from '../features/security/SecurityTab';

const EMPTY_PRODUCT_FORM = { name: '', price: '', category_id: '', description: '' };

const DASHBOARD_TABS = [
  { id: 'orders', label: 'الطلبات', icon: History, permissionKey: 'tabOrders' },
  { id: 'products', label: 'المنتجات', icon: Grid, permissionKey: 'tabProducts' },
  { id: 'offers', label: 'العروض والخصومات', icon: Tag, permissionKey: 'tabOffers' },
  { id: 'customers', label: 'العملاء', icon: Users, showCustomerCount: true, permissionKey: 'tabCustomers' },
  { id: 'bills', label: 'المناديب', icon: Users, permissionKey: 'tabRepresentatives' },
  { id: 'hassala', label: 'حصالة المحل', icon: Wallet, permissionKey: 'tabShopHassala' },
  { id: 'personal-hassala', label: 'حصالة التوفير', icon: Wallet, accent: 'emerald', permissionKey: 'tabPersonalHassala' },
  { id: 'security', label: 'الأمان والحساب', icon: UserIcon, permissionKey: 'tabSecurity' },
];

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showAlert } = useAlert();
  const { isAdmin, can, loaded: permissionsLoaded } = usePermissions();
  const user = useSelector((state) => state.auth.user);

  const visibleTabs = useMemo(
    () => DASHBOARD_TABS.filter((tab) => can(tab.permissionKey)),
    [can]
  );

  const tabFromUrl = new URLSearchParams(location.search).get('tab');
  const [activeTab, setActiveTab] = useState(tabFromUrl || 'orders');
  const [searchTerm, setSearchTerm] = useState('');

  // Shared Dashboard Datasets
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [birthdays, setBirthdays] = useState([]);
  const [customersCount, setCustomersCount] = useState(0);

  // Product Add/Edit Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);

  // If cashier has zero allowed tabs, send back to POS cleanly
  useEffect(() => {
    if (permissionsLoaded && visibleTabs.length === 0) {
      navigate('/', { replace: true });
    }
  }, [permissionsLoaded, visibleTabs.length, navigate]);

  const fetchSharedData = useCallback(async () => {
    try {
      const [prodRes, catRes, birthRes, custRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/customers/birthdays'),
        api.get('/customers'),
      ]);
      setProducts((prodRes.data || []).filter((p) => p.is_active !== 0));
      setCategories((catRes.data || []).filter((c) => c.is_active !== 0));
      setBirthdays(birthRes.data || []);
      setCustomersCount((custRes.data || []).length);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchSharedData();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchSharedData]);

  const requestedTab = tabFromUrl || activeTab;
  const currentTab = visibleTabs.some((t) => t.id === requestedTab)
    ? requestedTab
    : visibleTabs[0]?.id || 'orders';

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchTerm('');
    navigate(`/dashboard?tab=${tabId}`, { replace: true });
  };

  // Product CRUD Handlers
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || '',
      price: product.price ?? '',
      category_id: product.category_id || '',
      description: product.description || '',
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, productForm);
        showAlert('تم تعديل المنتج بنجاح', 'success');
      } else {
        await api.post('/products', productForm);
        showAlert('تم إضافة المنتج بنجاح', 'success');
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      setProductForm(EMPTY_PRODUCT_FORM);
      fetchSharedData();
    } catch {
      showAlert('فشل في حفظ المنتج', 'error');
    }
  };

  const handleDeleteProduct = (id) => {
    showAlert('هل أنت متأكد من حذف هذا المنتج؟', 'confirm', async () => {
      try {
        await api.delete(`/products/${id}`);
        showAlert('تم حذف المنتج بنجاح', 'success');
        fetchSharedData();
      } catch {
        showAlert('فشل في حذف المنتج', 'error');
      }
    });
  };

  const showSearchInput = ['orders', 'products', 'customers', 'bills'].includes(currentTab);
  const searchPlaceholder =
    currentTab === 'orders'
      ? 'ابحث برقم الطلب أو اسم العميل...'
      : currentTab === 'products'
        ? 'ابحث باسم المنتج أو القسم...'
        : 'ابحث بالاسم أو رقم الهاتف...';

  const isOnlyOrdersView = !isAdmin && visibleTabs.length === 1 && visibleTabs[0]?.id === 'orders';

  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-7 max-w-7xl mx-auto space-y-6">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                {isOnlyOrdersView ? 'سجل الطلبات' : 'لوحة التحكم'}
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs md:text-sm mt-0.5">
                {isOnlyOrdersView
                  ? 'متابعة الطلبات اليومية وإدارة الشفت وإعادة الطباعة'
                  : 'إدارة الطلبات، المنيو، العروض، العملاء، والحسابات اليومية'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
              {showSearchInput && (
                <div className="relative flex-1 sm:w-72">
                  <Search
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                    size={17}
                  />
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    className="w-full bg-white dark:bg-fomo-card-bg border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-2.5 pr-10 pl-9 text-sm font-bold text-zinc-800 dark:text-white focus:outline-none focus:border-fomo-orange transition-all shadow-xs"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              )}

              {currentTab === 'products' && can('tabProducts') && (
                <button
                  type="button"
                  onClick={handleOpenAddProduct}
                  className="bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 font-black text-sm shadow-lg shadow-fomo-orange/25 transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  <Plus size={18} />
                  <span>إضافة منتج</span>
                </button>
              )}
            </div>
          </div>

          {/* Navigation Tabs (hidden if only 1 tab is permitted) */}
          {visibleTabs.length > 1 && (
            <div className="flex gap-1.5 bg-white dark:bg-fomo-card-bg p-1.5 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06] w-full overflow-x-auto no-scrollbar shadow-xs">
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentTab === tab.id;
                const activeClass =
                  tab.accent === 'emerald'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                    : 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-md shadow-fomo-orange/25';

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs md:text-sm transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? activeClass
                        : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100/80 dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{tab.label}</span>
                    {tab.showCustomerCount && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full tabular-nums ${
                          isActive ? 'bg-white/20 text-white' : 'bg-zinc-200/70 dark:bg-white/[0.07]'
                        }`}
                      >
                        {customersCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Today's Birthday Banner */}
          {can('showBirthdays') &&
            can('tabCustomers') &&
            birthdays.length > 0 &&
            currentTab !== 'customers' && (
              <div className="bg-fomo-orange/10 border border-fomo-orange/25 p-4 md:p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="bg-fomo-orange text-white p-3 rounded-2xl shadow-md shadow-fomo-orange/25 shrink-0">
                    <Cake size={22} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-zinc-900 dark:text-white">عيد ميلاد اليوم</h3>
                    <p className="text-zinc-600 dark:text-zinc-400 font-bold text-xs md:text-sm">
                      يوجد {birthdays.length} من عملائنا يحتفلون بعيد ميلادهم اليوم.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {birthdays.slice(0, 3).map((b, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTabChange('customers')}
                      className="bg-white dark:bg-fomo-card-bg px-3.5 py-1.5 rounded-xl border border-fomo-orange/20 font-black text-xs text-fomo-orange hover:bg-fomo-orange hover:text-white transition-colors cursor-pointer"
                    >
                      {b.customer_name}
                    </button>
                  ))}
                </div>
              </div>
            )}

          {/* Active Feature Tab */}
          <div className="animate-fomo-up pb-8">
            {currentTab === 'orders' && can('tabOrders') && (
              <OrdersTab searchTerm={searchTerm} user={user} />
            )}
            {currentTab === 'products' && can('tabProducts') && (
              <ProductsTab
                products={products}
                categories={categories}
                searchTerm={searchTerm}
                onEdit={handleOpenEditProduct}
                onDelete={handleDeleteProduct}
              />
            )}
            {currentTab === 'offers' && can('tabOffers') && (
              <OffersTab onMenuChanged={fetchSharedData} />
            )}
            {currentTab === 'customers' && can('tabCustomers') && (
              <CustomersTab birthdays={birthdays} searchTerm={searchTerm} />
            )}
            {(currentTab === 'bills' || currentTab === 'representatives') &&
              can('tabRepresentatives') && <RepresentativesTab searchTerm={searchTerm} />}
            {currentTab === 'hassala' && can('tabShopHassala') && <ShopHassalaTab />}
            {currentTab === 'personal-hassala' && can('tabPersonalHassala') && (
              <PersonalHassalaTab />
            )}
            {currentTab === 'security' && can('tabSecurity') && <SecurityTab user={user} />}
          </div>
        </div>
      </div>

      <ProductFormModal
        isOpen={isProductModalOpen}
        editingProduct={editingProduct}
        form={productForm}
        categories={categories}
        onChangeForm={setProductForm}
        onSubmit={handleSaveProduct}
        onClose={() => setIsProductModalOpen(false)}
      />
    </MainLayout>
  );
};

export default Dashboard;
