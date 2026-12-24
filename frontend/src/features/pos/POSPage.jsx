import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, X } from 'lucide-react';
import api from '../../services/api';
import {
  addToCart,
  toggleItemGift,
  removeFromCart,
  updateQuantity,
  clearCart,
  setDiscount,
} from '../../store/slices/cartSlice';
import MainLayout from '../../layouts/MainLayout';
import { useAlert } from '../../context/AlertContext';
import { usePermissions } from '../../context/PermissionsContext';
import CategorySidebar from './components/CategorySidebar';
import ProductGrid from './components/ProductGrid';
import CartSidebar from './components/CartSidebar';
import BreadModal from './components/BreadModal';
import CheckoutModal from './components/CheckoutModal';
import PrintConfirmModal from './components/PrintConfirmModal';
import { groupPosProducts } from './utils/groupPosProducts';

const POSPage = () => {
  const dispatch = useDispatch();
  const { showAlert } = useAlert();
  const { can } = usePermissions();
  const canApplyDiscount = can('canApplyDiscount');
  const cart = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [activeOffers, setActiveOffers] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(true);
  const [isCartDiscountOpen, setIsCartDiscountOpen] = useState(false);

  // Modals & Checkout State
  const [selectedProductForBread, setSelectedProductForBread] = useState(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerData, setCustomerData] = useState({ name: '', phone: '', birthday: '' });
  const [isPrinting, setIsPrinting] = useState(false);
  const [isOrderSaved, setIsOrderSaved] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [pendingOrderData, setPendingOrderData] = useState(null);
  const [isWaitingForPrintConfirmation, setIsWaitingForPrintConfirmation] = useState(false);

  const loadPosData = useCallback(async () => {
    try {
      const [prodRes, catRes, custRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/customers'),
      ]);
      setProducts(prodRes.data.filter((p) => p.is_active !== 0));
      setCategories(catRes.data.filter((c) => c.is_active !== 0));
      setCustomers(custRes.data || []);
    } catch (err) {
      console.error('Failed to load POS data:', err);
    }

    try {
      const offersRes = await api.get('/offers?active=1');
      setActiveOffers(offersRes.data || []);
    } catch {
      // Offers endpoint optional if server has not restarted yet
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await loadPosData();
    })();
    return () => {
      mounted = false;
    };
  }, [loadPosData]);

  const startNewOrder = useCallback(() => {
    dispatch(clearCart());
    setIsCustomerModalOpen(false);
    setIsCartDiscountOpen(false);
    setIsOrderSaved(false);
    setLastOrder(null);
    setPendingOrderData(null);
    setCustomerData({ name: '', phone: '', birthday: '' });
    loadPosData();
  }, [dispatch, loadPosData]);

  // Category IDs
  const comboOfferCatId = categories.find((c) => c.name === 'العروض')?.id;
  const fatayerOfferCatId = categories.find((c) => c.name === 'عروض فطائر')?.id;
  const sandwichOfferCatId = categories.find((c) => c.name === 'عروض سندوتشات')?.id;
  const friesBoxCatId = categories.find((c) => c.name === 'فرايز بوكس')?.id;

  const isOfferCategoryId = useCallback(
    (catId) => Boolean(catId && (catId === comboOfferCatId || catId === fatayerOfferCatId || catId === sandwichOfferCatId)),
    [comboOfferCatId, fatayerOfferCatId, sandwichOfferCatId]
  );

  const hasOffers = useMemo(
    () => products.some((p) => isOfferCategoryId(p.category_id)),
    [products, isOfferCategoryId]
  );

  const mainCategories = useMemo(
    () => categories.filter((c) => c.name !== 'العروض' && c.name !== 'عروض فطائر' && c.name !== 'عروض سندوتشات'),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      let matchesCategory = true;
      if (selectedCategory === 'offers_virtual') {
        matchesCategory = isOfferCategoryId(p.category_id);
      } else if (selectedCategory) {
        matchesCategory = p.category_id === selectedCategory;
      }
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchTerm, isOfferCategoryId]);

  // Sandwich bread selection check
  const handleSelectProduct = (product) => {
    const cat = categories.find((c) => c.id === product.category_id);
    const needsBread = Boolean(cat && cat.name.includes('سندوتشات') && !cat.name.includes('عروض'));
    if (needsBread) {
      setSelectedProductForBread(product);
    } else {
      dispatch(addToCart(product));
    }
  };

  const handleSelectBread = (breadType) => {
    if (!selectedProductForBread) return;
    dispatch(addToCart({ ...selectedProductForBread, breadType }));
    setSelectedProductForBread(null);
  };

  // Discount & Offer Handlers
  const totalCartItemsCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  const handleSwitchDiscountType = (nextType) => {
    dispatch(setDiscount({ type: nextType, value: 0, label: '' }));
  };

  const handleCustomDiscountChange = (rawVal) => {
    const type = cart.discountType === 'fixed' ? 'fixed' : 'percent';
    if (rawVal === '') {
      dispatch(setDiscount({ type, value: 0, label: '' }));
      return;
    }
    const num = Math.max(0, Number(rawVal) || 0);
    const parsed = type === 'percent' ? Math.min(100, num) : num;
    const autoLabel =
      parsed === 0
        ? ''
        : type === 'percent' && parsed === 50
          ? 'عميل قديم'
          : type === 'percent' && parsed === 20
            ? 'عميل جديد'
            : cart.discountLabel || 'خصم خاص';
    dispatch(setDiscount({ type, value: parsed, label: autoLabel }));
  };

  const handleApplyOffer = (offer) => {
    if (offer.min_items > 0 && totalCartItemsCount < offer.min_items) {
      showAlert(`عرض "${offer.title}" يتطلب ${offer.min_items} أصناف على الأقل في السلة`, 'error');
      return;
    }
    if (offer.min_subtotal > 0 && cart.subtotal < offer.min_subtotal) {
      showAlert(`عرض "${offer.title}" يتطلب فاتورة بقيمة ${offer.min_subtotal} ج.م على الأقل`, 'error');
      return;
    }
    dispatch(
      setDiscount({
        type: offer.discount_type === 'fixed' ? 'fixed' : 'percent',
        value: Number(offer.discount_value) || 0,
        label: offer.title,
      })
    );
  };

  const discountSummaryText =
    cart.discountType === 'fixed'
      ? `خصم ${cart.discountAmount.toFixed(0)} ج.م${cart.discountLabel ? ` (${cart.discountLabel})` : ''}`
      : `خصم ${cart.discountPercent}%${cart.discountLabel ? ` (${cart.discountLabel})` : ''}`;

  // Printing & Order Persistence
  const sendToPrinter = async (orderToPrint = pendingOrderData) => {
    if (!orderToPrint) return false;
    try {
      setIsPrinting(true);
      const printData = {
        id: orderToPrint.id,
        date: new Date().toLocaleString('ar-EG'),
        cashier: user?.username || 'admin',
        customer_name: orderToPrint.customer_name || '',
        customer_phone: orderToPrint.customer_phone || '',
        subtotal: orderToPrint.subtotal ?? orderToPrint.total_amount,
        discount_type: orderToPrint.discount_type || 'percent',
        discount_percent: orderToPrint.discount_percent || 0,
        discount_amount: orderToPrint.discount_amount || 0,
        discount_label: orderToPrint.discount_label || '',
        total_amount: orderToPrint.total_amount,
        items: (orderToPrint.items || []).map((item) => {
          const p = products.find((prod) => prod.id === item.product_id);
          const breadSuffix = item.bread_type ? ` (${item.bread_type})` : '';
          const giftSuffix = item.is_gift ? ' [هدية]' : '';
          return {
            name: (p?.name || 'منتج') + breadSuffix + giftSuffix,
            quantity: item.quantity,
            price: item.price,
            is_gift: Boolean(item.is_gift),
          };
        }),
      };

      await api.post('/orders/print', printData);
      showAlert('تم إرسال الطلب للطابعة', 'success');
      setIsPrinting(false);
      return true;
    } catch (err) {
      showAlert('فشل في الطباعة: ' + (err.response?.data?.details || err.message), 'error');
      setIsPrinting(false);
      return false;
    }
  };

  const saveOrderToDB = async (orderToSave = pendingOrderData) => {
    try {
      setIsPrinting(true);
      const res = await api.post('/orders', orderToSave);
      setLastOrder({ ...orderToSave, id: res.data.id });
      setIsOrderSaved(true);
      setIsWaitingForPrintConfirmation(false);
      setIsPrinting(false);
      showAlert('تم حفظ الطلب بنجاح', 'success');
      setTimeout(startNewOrder, 1800);
    } catch (err) {
      setIsPrinting(false);
      showAlert('فشل في حفظ الطلب: ' + (err.response?.data?.error || err.message), 'error');
    }
  };

  const handleConfirmCheckout = async () => {
    try {
      setIsPrinting(true);
      if (isOrderSaved && lastOrder) {
        await sendToPrinter(lastOrder);
        return;
      }

      const orderData = {
        user_id: user.id,
        items: cart.items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
          bread_type: item.breadType || null,
          is_gift: item.isGift ? 1 : 0,
        })),
        subtotal: cart.subtotal,
        discount_type: cart.discountType,
        discount_percent: cart.discountPercent,
        discount_amount: cart.discountAmount,
        discount_label: cart.discountLabel || null,
        total_amount: cart.total,
        payment_method: 'cash',
        customer_name: customerData.name || null,
        customer_phone: customerData.phone || null,
        customer_birthday: customerData.birthday || null,
        created_at: new Date().toISOString(),
      };

      let nextId = `T-${String(Date.now()).slice(-6)}`;
      try {
        const idRes = await api.get('/orders/next-id');
        nextId = idRes.data.nextId;
      } catch {
        // Fallback temporary ID if next-id call fails
      }

      const orderWithId = { ...orderData, id: nextId };
      setPendingOrderData(orderWithId);

      const printSuccess = await sendToPrinter(orderWithId);
      if (printSuccess) {
        await saveOrderToDB(orderWithId);
      } else {
        setIsWaitingForPrintConfirmation(true);
      }
    } catch (err) {
      setIsPrinting(false);
      showAlert('فشل في تجهيز الطلب: ' + (err.response?.data?.error || err.message), 'error');
    }
  };

  const handleOpenCheckout = () => {
    if (!user) return showAlert('يرجى تسجيل الدخول أولاً', 'error');
    if (cart.items.length === 0) return showAlert('السلة فارغة', 'error');
    setIsCustomerModalOpen(true);
  };

  return (
    <MainLayout
      setIsCartOpen={setIsCartOpen}
      isCartOpen={isCartOpen}
      cartCount={totalCartItemsCount}
    >
      {/* Right Vertical Category Sidebar (Desktop) */}
      <CategorySidebar
        variant="desktop"
        categories={mainCategories}
        products={products}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        hasOffers={hasOffers}
        isOfferCategoryId={isOfferCategoryId}
      />

      {/* Center Products Workspace */}
      <div className="flex-1 flex flex-col p-3 md:p-5 overflow-hidden min-h-0">
        {/* Compact Horizontal Categories on Mobile */}
        <CategorySidebar
          variant="mobile"
          categories={mainCategories}
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          hasOffers={hasOffers}
          isOfferCategoryId={isOfferCategoryId}
        />

        {/* Search Bar */}
        <div className="flex items-center justify-between gap-3 mb-3.5 shrink-0">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
              size={17}
            />
            <input
              type="text"
              placeholder="ابحث عن صنف أو مكوّن..."
              className="w-full bg-white dark:bg-fomo-card-bg border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-2.5 pr-10 pl-9 focus:outline-none focus:border-fomo-orange focus:ring-2 focus:ring-fomo-orange/15 transition-all text-sm font-bold text-zinc-800 dark:text-white shadow-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
                aria-label="مسح البحث"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <span className="hidden sm:inline-flex text-xs font-black text-zinc-400 tabular-nums shrink-0">
            {groupPosProducts(filteredProducts).length} صنف
          </span>
        </div>

        {/* Products Grid */}
        <ProductGrid
          products={filteredProducts}
          selectedCategory={selectedCategory}
          comboOfferCatId={comboOfferCatId}
          sandwichOfferCatId={sandwichOfferCatId}
          fatayerOfferCatId={fatayerOfferCatId}
          friesBoxCatId={friesBoxCatId}
          onSelectProduct={handleSelectProduct}
        />
      </div>

      {/* Left Order Ticket Sidebar (Cart) */}
      <CartSidebar
        cart={cart}
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        isDiscountOpen={isCartDiscountOpen}
        onToggleDiscountOpen={() => setIsCartDiscountOpen((prev) => !prev)}
        canApplyDiscount={canApplyDiscount}
        activeOffers={activeOffers}
        discountSummaryText={discountSummaryText}
        onToggleGift={(cartId) => dispatch(toggleItemGift(cartId))}
        onUpdateQuantity={(cartId, quantity) => dispatch(updateQuantity({ cartId, quantity }))}
        onRemoveItem={(cartId) => dispatch(removeFromCart(cartId))}
        onClearCart={() => dispatch(clearCart())}
        onSwitchDiscountType={handleSwitchDiscountType}
        onCustomDiscountChange={handleCustomDiscountChange}
        onClearDiscount={() => dispatch(setDiscount({ type: 'percent', value: 0, label: '' }))}
        onApplyOffer={handleApplyOffer}
        onCheckout={handleOpenCheckout}
      />

      {/* Modals */}
      <BreadModal
        isOpen={Boolean(selectedProductForBread)}
        product={selectedProductForBread}
        onSelectBread={handleSelectBread}
        onClose={() => setSelectedProductForBread(null)}
      />

      <CheckoutModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        cart={cart}
        canApplyDiscount={canApplyDiscount}
        customers={customers}
        customerData={customerData}
        onChangeCustomerData={setCustomerData}
        activeOffers={activeOffers}
        discountSummaryText={discountSummaryText}
        onSwitchDiscountType={handleSwitchDiscountType}
        onCustomDiscountChange={handleCustomDiscountChange}
        onClearDiscount={() => dispatch(setDiscount({ type: 'percent', value: 0, label: '' }))}
        onApplyOffer={handleApplyOffer}
        onDiscountLabelChange={(label) =>
          dispatch(setDiscount({ type: cart.discountType, value: cart.discountValue, label }))
        }
        isPrinting={isPrinting}
        isOrderSaved={isOrderSaved}
        isWaitingForPrintConfirmation={isWaitingForPrintConfirmation}
        onCancelPrintWait={() => {
          setIsWaitingForPrintConfirmation(false);
          setIsCustomerModalOpen(false);
        }}
        onConfirmCheckout={handleConfirmCheckout}
        onSaveOrderToDB={() => saveOrderToDB(pendingOrderData)}
        onRetryPrint={() => sendToPrinter(pendingOrderData)}
        onStartNewOrder={startNewOrder}
      />

      <PrintConfirmModal
        isOpen={isWaitingForPrintConfirmation && !isCustomerModalOpen}
        isPrinting={isPrinting}
        onRetryPrint={() => sendToPrinter(pendingOrderData)}
        onSaveOrder={() => saveOrderToDB(pendingOrderData)}
        onClose={() => setIsWaitingForPrintConfirmation(false)}
      />
    </MainLayout>
  );
};

export default POSPage;
