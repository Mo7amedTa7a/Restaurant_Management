import { useState, useEffect, useMemo, useCallback } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';
import { usePermissions } from '../../context/PermissionsContext';
import { formatOrderDateTime } from '../../utils/formatters';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import PinGateModal from '../security/PinGateModal';
import ShiftControlCard from './components/ShiftControlCard';
import OrdersDayGroup from './components/OrdersDayGroup';
import OrderDetailsModal from './components/OrderDetailsModal';

const OrdersTab = ({ searchTerm, user }) => {
  const { showAlert } = useAlert();
  const { can } = usePermissions();
  const canManageShift = can('canManageShift');
  const canEditOrder = can('canEditOrder');
  const canDeleteOrder = can('canDeleteOrder');
  const canReprintOrder = can('canReprintOrder');
  const showOrderPrices = can('showOrderPrices');
  const showAnalytics = can('showAnalytics');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeOffers, setActiveOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  // Working Shift State
  const [shiftState, setShiftState] = useState({
    workingShift: '',
    status: 'active',
    startTime: '',
    endTime: '',
  });
  const [isConfirmEndShiftOpen, setIsConfirmEndShiftOpen] = useState(false);
  const [isEndShiftSummaryOpen, setIsEndShiftSummaryOpen] = useState(false);
  const [shiftSummary, setShiftSummary] = useState(null);
  const [isStartingShift, setIsStartingShift] = useState(false);
  const [isEndingShift, setIsEndingShift] = useState(false);

  const fetchOrdersData = useCallback(async () => {
    try {
      const [orderRes, prodRes] = await Promise.all([api.get('/orders'), api.get('/products')]);
      setOrders(orderRes.data || []);
      setProducts((prodRes.data || []).filter((p) => p.is_active !== 0));

      try {
        const offersRes = await api.get('/offers?active=1');
        setActiveOffers(offersRes.data || []);
      } catch {
        // Optional fallback
      }

      try {
        const shiftRes = await api.get('/orders/working-shift');
        setShiftState({
          workingShift: shiftRes.data.workingShift || '',
          status: shiftRes.data.status || 'active',
          startTime: shiftRes.data.startTime || '',
          endTime: shiftRes.data.endTime || '',
        });
      } catch {
        // Optional fallback
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchOrdersData();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchOrdersData]);

  // Shift Handlers
  const handleStartShift = async () => {
    setIsStartingShift(true);
    try {
      const res = await api.post('/orders/start-shift');
      setShiftState({
        workingShift: res.data.workingShift,
        status: res.data.status,
        startTime: res.data.startTime || '',
        endTime: res.data.endTime || '',
      });
      showAlert('تم بدء شفت عمل جديد بنجاح', 'success');
      fetchOrdersData();
    } catch {
      showAlert('فشل في بدء شفت جديد', 'error');
    } finally {
      setIsStartingShift(false);
    }
  };

  const handleEndShift = async () => {
    setIsEndingShift(true);
    setIsConfirmEndShiftOpen(false);
    try {
      const res = await api.post('/orders/end-shift');
      setShiftState({
        workingShift: res.data.workingShift,
        status: res.data.status,
        startTime: res.data.startTime || '',
        endTime: res.data.endTime || '',
      });
      setShiftSummary(res.data.summary);
      setIsEndShiftSummaryOpen(true);
      showAlert('تم إنهاء شفت العمل بنجاح', 'success');
      fetchOrdersData();
    } catch {
      showAlert('فشل في إنهاء شفت العمل', 'error');
    } finally {
      setIsEndingShift(false);
    }
  };

  // Order Actions
  const handleReprint = async (order) => {
    if (!order || isPrinting) return;
    setIsPrinting(true);
    try {
      const printData = {
        id: order.id,
        date: formatOrderDateTime(order.created_at),
        cashier: order.cashier_name || 'admin',
        customer_name: order.customer_name || '',
        customer_phone: order.customer_phone || '',
        subtotal: order.subtotal ?? order.total_amount,
        discount_type:
          order.discount_type ||
          (order.discount_percent > 0 ? 'percent' : order.discount_amount > 0 ? 'fixed' : 'percent'),
        discount_percent: order.discount_percent || 0,
        discount_amount: order.discount_amount || 0,
        discount_label: order.discount_label || '',
        total_amount: order.total_amount,
        items: (order.items || []).map((item) => {
          const p = products.find((prod) => prod.id === item.product_id);
          const isGift = Boolean(item.is_gift) || Number(item.price) === 0;
          const breadSuffix = item.bread_type ? ` (${item.bread_type})` : '';
          const giftSuffix = isGift ? ' [هدية]' : '';
          return {
            name: (item.product_name || p?.name || 'منتج') + breadSuffix + giftSuffix,
            quantity: item.quantity,
            price: item.price,
            is_gift: isGift,
          };
        }),
      };
      await api.post('/orders/print', printData);
      showAlert('تم إعادة إرسال الطلب للطابعة', 'success');
    } catch {
      showAlert('فشل في الطباعة', 'error');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleSaveEdit = async (editForm) => {
    try {
      await api.put(`/orders/${editForm.id}`, {
        items: editForm.items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
          price: i.price,
          bread_type: i.bread_type || null,
          is_gift: i.is_gift ? 1 : 0,
        })),
        subtotal: editForm.subtotal,
        discount_type: editForm.discount_type || 'percent',
        discount_percent: editForm.discount_percent || 0,
        discount_amount: editForm.discount_amount || 0,
        discount_label: editForm.discount_label || null,
        total_amount: editForm.total_amount,
        customer_name: editForm.customer_name,
        customer_phone: editForm.customer_phone,
        customer_birthday: editForm.customer_birthday,
      });
      showAlert('تم تحديث الطلب بنجاح', 'success');
      setSelectedOrder(null);
      fetchOrdersData();
    } catch (err) {
      showAlert('فشل في تحديث الطلب: ' + (err.response?.data?.error || err.message), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!orderToDelete) return;
    try {
      await api.delete(`/orders/${orderToDelete.id}`);
      showAlert('تم حذف الطلب بنجاح', 'success');
      setOrderToDelete(null);
      setSelectedOrder(null);
      fetchOrdersData();
    } catch {
      showAlert('فشل في حذف الطلب', 'error');
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        (o.customer_name || 'عميل عام').toLowerCase().includes(q) ||
        String(o.id).includes(q) ||
        (o.customer_phone || '').includes(q)
    );
  }, [orders, searchTerm]);

  const sortedDays = useMemo(() => {
    const grouped = filteredOrders.reduce((acc, order) => {
      let wsKey = order.working_shift;
      const dateObj = new Date(order.created_at);
      if (!wsKey) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        wsKey = `${y}-${m}-${d}`;
      }

      let displayDate = wsKey;
      let timestamp = dateObj.getTime();

      if (wsKey.includes('T') || wsKey.includes('Z')) {
        const shiftDate = new Date(wsKey);
        const dateStr = shiftDate.toLocaleDateString('ar-EG', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        const timeStr = shiftDate.toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
        });
        displayDate = `شفت يوم ${dateStr} (${timeStr})`;
        timestamp = shiftDate.getTime();
      } else {
        const parts = wsKey.split('-');
        if (parts.length === 3) {
          const localDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          displayDate = localDate.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });
          timestamp = localDate.getTime();
        }
      }

      if (!acc[wsKey]) {
        acc[wsKey] = {
          dateStr: displayDate,
          workingShift: wsKey,
          timestamp,
          orders: [],
        };
      }
      acc[wsKey].orders.push(order);
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => b.timestamp - a.timestamp);
  }, [filteredOrders]);

  if (loading) return <LoadingState label="جاري تحميل سجل الطلبات..." />;

  return (
    <div className="space-y-6">
      {canManageShift && (
        <ShiftControlCard
          workingShift={shiftState.workingShift}
          status={shiftState.status}
          startTime={shiftState.startTime}
          endTime={shiftState.endTime}
          isStarting={isStartingShift}
          isEnding={isEndingShift}
          onStartShift={handleStartShift}
          onRequestEndShift={() => setIsConfirmEndShiftOpen(true)}
          isConfirmEndOpen={isConfirmEndShiftOpen}
          onCloseConfirmEnd={() => setIsConfirmEndShiftOpen(false)}
          onConfirmEndShift={handleEndShift}
          shiftSummary={shiftSummary}
          isSummaryOpen={isEndShiftSummaryOpen}
          onCloseSummary={() => setIsEndShiftSummaryOpen(false)}
          showAnalyticsHint={showAnalytics}
        />
      )}

      {/* Orders Grouped by Shift / Day */}
      <div className="space-y-5">
        {sortedDays.length > 0 ? (
          sortedDays.map((day) => (
            <OrdersDayGroup
              key={day.workingShift}
              day={day}
              onSelectOrder={setSelectedOrder}
              canEditOrder={canEditOrder}
            />
          ))
        ) : (
          <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06]">
            <EmptyState icon={<Search size={24} />} title="لا توجد نتائج للبحث" />
          </div>
        )}
      </div>

      <OrderDetailsModal
        order={selectedOrder}
        activeOffers={activeOffers}
        isPrinting={isPrinting}
        canEdit={canEditOrder}
        canDelete={canDeleteOrder}
        canReprint={canReprintOrder}
        showPrices={showOrderPrices}
        onClose={() => setSelectedOrder(null)}
        onSaveEdit={handleSaveEdit}
        onDelete={(order) => setOrderToDelete(order)}
        onReprint={handleReprint}
      />

      {orderToDelete && (
        <PinGateModal
          userId={user?.id}
          persistSession={false}
          title="تأكيد حذف الطلب"
          subtitle={`أدخل كود PIN لتأكيد حذف الطلب #ORD-${orderToDelete.id}`}
          onSuccess={handleConfirmDelete}
          onCancel={() => setOrderToDelete(null)}
        />
      )}
    </div>
  );
};

export default OrdersTab;
