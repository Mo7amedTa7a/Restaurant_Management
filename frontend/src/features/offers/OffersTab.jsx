import { useState, useEffect, useCallback } from 'react';
import {
  Tag,
  Percent,
  Plus,
  Edit2,
  Trash2,
  Gift,
  Power,
  Sparkles,
  CheckCircle2,
  PauseCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import InvoiceOfferModal from './components/InvoiceOfferModal';
import ComboOfferModal from './components/ComboOfferModal';

const EMPTY_INVOICE_FORM = {
  title: '',
  discount_type: 'fixed',
  discount_value: '',
  min_items: '',
  min_subtotal: '',
  description: '',
  is_active: true,
};

const EMPTY_COMBO_FORM = {
  name: '',
  price: '',
  description: '',
  is_active: true,
};

const OffersTab = ({ onMenuChanged }) => {
  const { showAlert } = useAlert();
  const [invoiceOffers, setInvoiceOffers] = useState([]);
  const [comboOffers, setComboOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState(EMPTY_INVOICE_FORM);

  const [isComboModalOpen, setIsComboModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [comboForm, setComboForm] = useState(EMPTY_COMBO_FORM);

  const loadOffers = useCallback(async () => {
    try {
      const [invRes, comboRes] = await Promise.all([api.get('/offers'), api.get('/offers/combos')]);
      setInvoiceOffers(invRes.data || []);
      setComboOffers(comboRes.data || []);
    } catch {
      showAlert('فشل في تحميل العروض — تأكد من تشغيل سيرفر الباك إند', 'error');
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await loadOffers();
    })();
    return () => {
      mounted = false;
    };
  }, [loadOffers]);

  // Invoice Offer Actions
  const handleSaveInvoice = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: invoiceForm.title.trim(),
        discount_type: invoiceForm.discount_type,
        discount_value: Number(invoiceForm.discount_value),
        min_items: parseInt(invoiceForm.min_items, 10) || 0,
        min_subtotal: Number(invoiceForm.min_subtotal) || 0,
        description: invoiceForm.description.trim(),
        is_active: invoiceForm.is_active ? 1 : 0,
      };
      if (editingInvoice) {
        await api.put(`/offers/${editingInvoice.id}`, payload);
        showAlert('تم تحديث عرض الخصم بنجاح', 'success');
      } else {
        await api.post('/offers', payload);
        showAlert('تم إضافة عرض الخصم بنجاح', 'success');
      }
      setIsInvoiceModalOpen(false);
      loadOffers();
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في حفظ عرض الخصم', 'error');
    }
  };

  const handleToggleInvoice = async (offer) => {
    try {
      await api.patch(`/offers/${offer.id}/toggle`);
      loadOffers();
    } catch {
      showAlert('فشل في تغيير حالة العرض', 'error');
    }
  };

  const handleDeleteInvoice = (offer) => {
    showAlert(`هل أنت متأكد من حذف عرض "${offer.title}"؟`, 'confirm', async () => {
      try {
        await api.delete(`/offers/${offer.id}`);
        showAlert('تم حذف العرض بنجاح', 'success');
        loadOffers();
      } catch {
        showAlert('فشل في حذف العرض', 'error');
      }
    });
  };

  // Combo Offer Actions
  const handleSaveCombo = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: comboForm.name.trim(),
        price: Number(comboForm.price),
        description: comboForm.description.trim(),
        is_active: comboForm.is_active ? 1 : 0,
      };
      if (editingCombo) {
        await api.put(`/offers/combos/${editingCombo.id}`, payload);
        showAlert('تم تحديث عرض الوجبة بنجاح', 'success');
      } else {
        await api.post('/offers/combos', payload);
        showAlert('تم إضافة عرض الوجبة بنجاح', 'success');
      }
      setIsComboModalOpen(false);
      loadOffers();
      if (onMenuChanged) onMenuChanged();
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في حفظ عرض الوجبة', 'error');
    }
  };

  const handleToggleCombo = async (combo) => {
    try {
      await api.patch(`/offers/combos/${combo.id}/toggle`);
      loadOffers();
      if (onMenuChanged) onMenuChanged();
    } catch {
      showAlert('فشل في تغيير حالة عرض الوجبة', 'error');
    }
  };

  const handleDeleteCombo = (combo) => {
    showAlert(`هل أنت متأكد من حذف عرض "${combo.name}"؟`, 'confirm', async () => {
      try {
        await api.delete(`/offers/combos/${combo.id}`);
        showAlert('تم حذف عرض الوجبة بنجاح', 'success');
        loadOffers();
        if (onMenuChanged) onMenuChanged();
      } catch {
        showAlert('فشل في حذف عرض الوجبة', 'error');
      }
    });
  };

  if (loading) return <LoadingState label="جاري تحميل العروض والخصومات..." />;

  return (
    <div className="space-y-6">
      {/* Gift Hint Banner */}
      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-[26px] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="bg-emerald-600 text-white p-3 rounded-2xl shrink-0 shadow-lg shadow-emerald-600/20">
          <Gift size={22} />
        </div>
        <div>
          <h4 className="font-black text-emerald-900 dark:text-emerald-200 text-sm md:text-base">
            ميزة الصنف الهدية جاهزة مباشرة في السلة
          </h4>
          <p className="text-xs font-bold text-emerald-700/90 dark:text-emerald-300/80 mt-0.5">
            لعروض مثل «ساندوتشين وعليهم واحد هدية»: أضف الأصناف في سلة الكاشير واضغط زر الهدية (🎁) ليتم فصل قطعة مجانية (0 ج.م) وتوضيحها على الريسيت كـ [هدية].
          </p>
        </div>
      </div>

      {/* Section 1: Invoice Discounts */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs overflow-hidden">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-fomo-orange/10 p-3 rounded-2xl text-fomo-orange">
              <Percent size={22} />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-black text-zinc-900 dark:text-white">
                خصومات الفاتورة السريعة (% أو ج.م)
              </h3>
              <p className="text-xs font-bold text-zinc-400 mt-0.5">
                تحكم في أزرار الخصم التي تظهر للكاشير عند تفعيلها
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingInvoice(null);
              setInvoiceForm(EMPTY_INVOICE_FORM);
              setIsInvoiceModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white px-5 py-2.5 rounded-2xl font-black text-xs md:text-sm shadow-lg shadow-fomo-orange/25 cursor-pointer shrink-0"
          >
            <Plus size={17} /> إضافة خصم جديد
          </button>
        </div>

        <div className="p-6">
          {invoiceOffers.length === 0 ? (
            <EmptyState icon={<Percent size={24} />} title="لا توجد خصومات مضافة بعد" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {invoiceOffers.map((offer) => {
                const isActive = Boolean(offer.is_active);
                const isFixed = offer.discount_type === 'fixed';
                return (
                  <div
                    key={offer.id}
                    className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-all ${
                      isActive
                        ? 'bg-zinc-50/80 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/[0.07]'
                        : 'bg-zinc-100/50 dark:bg-white/[0.01] border-dashed border-zinc-200 dark:border-white/[0.06] opacity-60'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black tabular-nums ${
                            isFixed
                              ? 'bg-fomo-orange/15 text-fomo-orange'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {isFixed ? `خصم ${offer.discount_value} ج.م` : `خصم ${offer.discount_value}%`}
                        </span>
                        <span
                          className={`flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-zinc-200 dark:bg-white/[0.06] text-zinc-500'
                          }`}
                        >
                          {isActive ? <CheckCircle2 size={12} /> : <PauseCircle size={12} />}
                          {isActive ? 'مفعّل' : 'متوقف'}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-zinc-900 dark:text-white">{offer.title}</h4>
                      {offer.description && (
                        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">{offer.description}</p>
                      )}
                      {(offer.min_items > 0 || offer.min_subtotal > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                          {offer.min_items > 0 && (
                            <span className="text-[11px] font-bold bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-lg">
                              من {offer.min_items} أصناف
                            </span>
                          )}
                          {offer.min_subtotal > 0 && (
                            <span className="text-[11px] font-bold bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-lg">
                              من {offer.min_subtotal} ج.م
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => handleToggleInvoice(offer)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
                          isActive
                            ? 'bg-zinc-200/70 hover:bg-zinc-300/80 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <Power size={13} /> {isActive ? 'إيقاف' : 'تفعيل'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingInvoice(offer);
                          setInvoiceForm({
                            title: offer.title || '',
                            discount_type: offer.discount_type === 'fixed' ? 'fixed' : 'percent',
                            discount_value: offer.discount_value ?? '',
                            min_items: offer.min_items || '',
                            min_subtotal: offer.min_subtotal || '',
                            description: offer.description || '',
                            is_active: Boolean(offer.is_active),
                          });
                          setIsInvoiceModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-white dark:bg-white/[0.05] text-zinc-500 hover:text-blue-600 border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInvoice(offer)}
                        className="p-2 rounded-xl bg-white dark:bg-white/[0.05] text-zinc-500 hover:text-rose-600 border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Combo Offers */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs overflow-hidden">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-purple-500/10 p-3 rounded-2xl text-purple-600 dark:text-purple-400">
              <Sparkles size={22} />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-black text-zinc-900 dark:text-white">
                عروض الوجبات والباقات (تبويب «العروض»)
              </h3>
              <p className="text-xs font-bold text-zinc-400 mt-0.5">
                باقات جاهزة بسعر خاص تظهر تلقائياً في تبويب العروض بشاشة الكاشير
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingCombo(null);
              setComboForm(EMPTY_COMBO_FORM);
              setIsComboModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white px-5 py-2.5 rounded-2xl font-black text-xs md:text-sm shadow-md cursor-pointer shrink-0"
          >
            <Plus size={17} /> إضافة عرض وجبة
          </button>
        </div>

        <div className="p-6">
          {comboOffers.length === 0 ? (
            <EmptyState
              icon={<Tag size={24} />}
              title="لا توجد عروض وجبات حالياً"
              subtitle="أضف أول عرض وجبة (مثل: ساندوتشين + واحد هدية) ليظهر في تبويب «العروض» بالكاشير."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {comboOffers.map((combo) => {
                const isActive = Boolean(combo.is_active);
                return (
                  <div
                    key={combo.id}
                    className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-all ${
                      isActive
                        ? 'bg-zinc-50/80 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/[0.07]'
                        : 'bg-zinc-100/50 dark:bg-white/[0.01] border-dashed border-zinc-200 dark:border-white/[0.06] opacity-60'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="bg-fomo-orange/15 text-fomo-orange px-3 py-1 rounded-full text-sm font-black tabular-nums">
                          {Number(combo.price).toFixed(2)} ج.م
                        </span>
                        <span
                          className={`flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-zinc-200 dark:bg-white/[0.06] text-zinc-500'
                          }`}
                        >
                          {isActive ? <CheckCircle2 size={12} /> : <PauseCircle size={12} />}
                          {isActive ? 'ظاهر بالكاشير' : 'موقوف'}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-zinc-900 dark:text-white">{combo.name}</h4>
                      {combo.description && (
                        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">{combo.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-zinc-200/60 dark:border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => handleToggleCombo(combo)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
                          isActive
                            ? 'bg-zinc-200/70 hover:bg-zinc-300/80 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <Power size={13} /> {isActive ? 'إيقاف' : 'تفعيل'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCombo(combo);
                          setComboForm({
                            name: combo.name || '',
                            price: combo.price ?? '',
                            description: combo.description || '',
                            is_active: Boolean(combo.is_active),
                          });
                          setIsComboModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-white dark:bg-white/[0.05] text-zinc-500 hover:text-blue-600 border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCombo(combo)}
                        className="p-2 rounded-xl bg-white dark:bg-white/[0.05] text-zinc-500 hover:text-rose-600 border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <InvoiceOfferModal
        isOpen={isInvoiceModalOpen}
        editingOffer={editingInvoice}
        form={invoiceForm}
        onChangeForm={setInvoiceForm}
        onSubmit={handleSaveInvoice}
        onClose={() => setIsInvoiceModalOpen(false)}
      />

      <ComboOfferModal
        isOpen={isComboModalOpen}
        editingCombo={editingCombo}
        form={comboForm}
        onChangeForm={setComboForm}
        onSubmit={handleSaveCombo}
        onClose={() => setIsComboModalOpen(false)}
      />
    </div>
  );
};

export default OffersTab;
