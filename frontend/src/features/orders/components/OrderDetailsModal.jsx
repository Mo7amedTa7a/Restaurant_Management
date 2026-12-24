import { useState } from 'react';
import { Package, Percent, Edit2, Trash2, Printer, Save } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import { formatOrderDateTime } from '../../../utils/formatters';

const computeEditTotals = (items, discountType, discountValue, discountLabel) => {
  const subtotal = Number(
    items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0).toFixed(2)
  );
  const type = discountType === 'fixed' ? 'fixed' : 'percent';
  const rawVal = Math.max(0, Number(discountValue) || 0);
  const safeVal = type === 'percent' ? Math.min(100, rawVal) : rawVal;
  const discountAmount =
    type === 'fixed'
      ? Number(Math.min(subtotal, safeVal).toFixed(2))
      : Number(((subtotal * safeVal) / 100).toFixed(2));
  const totalAmount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  return {
    subtotal,
    discount_type: type,
    discount_value: safeVal,
    discount_percent: type === 'percent' ? safeVal : 0,
    discount_amount: discountAmount,
    discount_label: safeVal > 0 ? discountLabel || '' : '',
    total_amount: totalAmount,
  };
};

const OrderDetailsModal = ({
  order,
  activeOffers,
  isPrinting,
  canEdit = true,
  canDelete = true,
  canReprint = true,
  showPrices = true,
  onClose,
  onSaveEdit,
  onDelete,
  onReprint,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  if (!order) return null;

  const startEdit = () => {
    const itemsCopy = (order.items || []).map((i) => ({ ...i }));
    const inferredType =
      order.discount_type === 'fixed' || (!order.discount_percent && Number(order.discount_amount) > 0)
        ? 'fixed'
        : 'percent';
    const initialVal =
      inferredType === 'fixed'
        ? Number(order.discount_amount) || 0
        : Number(order.discount_percent) || 0;
    const totals = computeEditTotals(itemsCopy, inferredType, initialVal, order.discount_label || '');
    setEditForm({ ...order, items: itemsCopy, ...totals });
    setIsEditing(true);
  };

  const updateItemQty = (index, newQty) => {
    const updatedItems = [...editForm.items];
    if (newQty <= 0) {
      updatedItems.splice(index, 1);
    } else {
      updatedItems[index] = { ...updatedItems[index], quantity: newQty };
    }
    const totals = computeEditTotals(
      updatedItems,
      editForm.discount_type,
      editForm.discount_value,
      editForm.discount_label
    );
    setEditForm({ ...editForm, items: updatedItems, ...totals });
  };

  const updateDiscount = (type, value, label) => {
    const totals = computeEditTotals(editForm.items, type, value, label);
    setEditForm({ ...editForm, ...totals });
  };

  const activeData = isEditing && editForm ? editForm : order;
  const hasDiscount = Number(activeData.discount_percent) > 0 || Number(activeData.discount_amount) > 0;

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={() => {
        setIsEditing(false);
        onClose();
      }}
      title={isEditing ? `تعديل الطلب #ORD-${order.id}` : `تفاصيل الطلب #ORD-${order.id}`}
      subtitle={formatOrderDateTime(order.created_at)}
      icon={<Package size={20} />}
      size="2xl"
    >
      <div className="p-6 space-y-6">
        {/* Customer Info */}
        {isEditing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-black text-zinc-400 mb-1">اسم العميل</label>
              <input
                className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3 text-sm font-bold outline-none focus:border-fomo-orange"
                value={editForm.customer_name || ''}
                onChange={(e) => setEditForm({ ...editForm, customer_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-zinc-400 mb-1">رقم الهاتف</label>
              <input
                className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-xl p-3 text-sm font-bold outline-none focus:border-fomo-orange tabular-nums"
                value={editForm.customer_phone || ''}
                onChange={(e) => setEditForm({ ...editForm, customer_phone: e.target.value })}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-zinc-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-100 dark:border-white/[0.05]">
              <p className="text-[11px] font-bold text-zinc-400 mb-0.5">اسم العميل</p>
              <p className="font-black text-sm text-zinc-900 dark:text-white">
                {order.customer_name || 'عميل عام'}
              </p>
            </div>
            <div className="bg-zinc-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-100 dark:border-white/[0.05]">
              <p className="text-[11px] font-bold text-zinc-400 mb-0.5">رقم الهاتف</p>
              <p className="font-black text-sm text-zinc-900 dark:text-white tabular-nums">
                {order.customer_phone || 'غير متوفر'}
              </p>
            </div>
            <div className="bg-zinc-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-100 dark:border-white/[0.05]">
              <p className="text-[11px] font-bold text-zinc-400 mb-0.5">تاريخ الميلاد</p>
              <p className="font-black text-sm text-zinc-900 dark:text-white tabular-nums">
                {order.customer_birthday || 'غير متوفر'}
              </p>
            </div>
          </div>
        )}

        {/* Items Table */}
        <div className="border border-zinc-200/70 dark:border-white/[0.06] rounded-2xl overflow-hidden">
          <table className="w-full text-right">
            <thead className="bg-zinc-50 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
              <tr>
                <th className="px-5 py-3">الصنف</th>
                <th className="px-5 py-3 text-center">الكمية</th>
                {showPrices && <th className="px-5 py-3">السعر</th>}
                {showPrices && <th className="px-5 py-3">الإجمالي</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
              {(activeData.items || []).map((item, idx) => {
                const isGift = Boolean(item.is_gift) || Number(item.price) === 0;
                return (
                  <tr
                    key={idx}
                    className={`text-sm ${isGift ? 'bg-emerald-500/[0.06]' : ''}`}
                  >
                    <td className="px-5 py-3.5 font-bold text-zinc-900 dark:text-white">
                      <span>{item.product_name}</span>
                      {item.bread_type && (
                        <span className="text-zinc-400 text-xs mr-1.5">({item.bread_type})</span>
                      )}
                      {isGift && (
                        <span className="mr-2 bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                          هدية
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center tabular-nums">
                      {isEditing ? (
                        <div className="flex items-center justify-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => updateItemQty(idx, item.quantity - 1)}
                            className="w-7 h-7 bg-zinc-100 dark:bg-white/[0.06] rounded-lg flex items-center justify-center text-rose-500 font-black cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-black w-5">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateItemQty(idx, item.quantity + 1)}
                            className="w-7 h-7 bg-zinc-100 dark:bg-white/[0.06] rounded-lg flex items-center justify-center text-emerald-500 font-black cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <span className="font-black text-fomo-orange">×{item.quantity}</span>
                      )}
                    </td>
                    {showPrices && (
                      <td className="px-5 py-3.5 text-zinc-500 tabular-nums">
                        {isGift ? 'مجاني' : `${Number(item.price).toFixed(2)} ج.م`}
                      </td>
                    )}
                    {showPrices && (
                      <td className="px-5 py-3.5 font-black text-zinc-900 dark:text-white tabular-nums">
                        {isGift ? (
                          <span className="text-emerald-600 dark:text-emerald-400">هدية</span>
                        ) : (
                          `${(Number(item.price) * Number(item.quantity)).toFixed(2)} ج.م`
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Edit Mode Discount Editor */}
        {isEditing && (
          <div className="bg-zinc-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/80 dark:border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                <Percent size={14} className="text-fomo-orange" />
                خصم / عرض الفاتورة
              </span>
              <div className="flex items-center gap-1.5">
                <div className="flex bg-white dark:bg-zinc-900 rounded-xl p-0.5 border border-zinc-200 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => updateDiscount('percent', 0, '')}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      editForm.discount_type !== 'fixed' ? 'bg-fomo-orange text-white' : 'text-zinc-500'
                    }`}
                  >
                    %
                  </button>
                  <button
                    type="button"
                    onClick={() => updateDiscount('fixed', 0, '')}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      editForm.discount_type === 'fixed' ? 'bg-fomo-orange text-white' : 'text-zinc-500'
                    }`}
                  >
                    ج.م
                  </button>
                </div>
                <input
                  type="number"
                  min="0"
                  max={editForm.discount_type === 'fixed' ? undefined : '100'}
                  placeholder="0"
                  value={editForm.discount_value === 0 ? '' : editForm.discount_value}
                  onChange={(e) => {
                    const type = editForm.discount_type === 'fixed' ? 'fixed' : 'percent';
                    const raw = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0);
                    const val = type === 'percent' ? Math.min(100, raw) : raw;
                    const label = val > 0 ? editForm.discount_label || 'خصم خاص' : '';
                    updateDiscount(type, val, label);
                  }}
                  className="w-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-1 px-2 text-center font-black text-xs outline-none focus:border-fomo-orange tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => updateDiscount('percent', 0, '')}
                className={`py-1.5 px-3 rounded-xl text-xs font-black cursor-pointer ${
                  editForm.discount_value === 0
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                    : 'bg-white dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-white/[0.08]'
                }`}
              >
                بدون خصم
              </button>
              {activeOffers.map((offer) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => updateDiscount(offer.discount_type, offer.discount_value, offer.title)}
                  className={`py-1.5 px-3 rounded-xl text-xs font-black cursor-pointer ${
                    editForm.discount_type === offer.discount_type &&
                    Number(editForm.discount_value) === Number(offer.discount_value) &&
                    editForm.discount_label === offer.title
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-white/[0.08]'
                  }`}
                >
                  {offer.title} ({offer.discount_type === 'fixed' ? `-${offer.discount_value} ج.م` : `${offer.discount_value}%`})
                </button>
              ))}
            </div>

            {editForm.discount_value > 0 && (
              <input
                type="text"
                placeholder="سبب الخصم / اسم العرض..."
                value={editForm.discount_label || ''}
                onChange={(e) => setEditForm({ ...editForm, discount_label: e.target.value })}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2 px-3 text-xs font-bold outline-none focus:border-fomo-orange"
              />
            )}
          </div>
        )}

        {/* Totals Summary */}
        {showPrices && (
          <div className="bg-fomo-orange/[0.08] p-5 rounded-2xl border border-fomo-orange/20 space-y-2 tabular-nums">
            {hasDiscount && (
              <>
                <div className="flex justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  <span>قبل الخصم</span>
                  <span>{Number(activeData.subtotal ?? activeData.total_amount).toFixed(2)} ج.م</span>
                </div>
                <div className="flex justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
                  <span>
                    {activeData.discount_type === 'fixed' || !activeData.discount_percent
                      ? `خصم ${Number(activeData.discount_amount || 0).toFixed(0)} ج.م`
                      : `خصم ${activeData.discount_percent}%`}
                    {activeData.discount_label ? ` (${activeData.discount_label})` : ''}
                  </span>
                  <span>-{Number(activeData.discount_amount || 0).toFixed(2)} ج.م</span>
                </div>
                <div className="border-t border-fomo-orange/15 pt-1" />
              </>
            )}
            <div className="flex justify-between items-center">
              <span className="font-black text-sm text-zinc-600 dark:text-zinc-300">
                {hasDiscount ? 'الصافي بعد الخصم' : 'إجمالي الحساب'}
              </span>
              <span className="text-2xl font-black text-fomo-orange">
                {Number(activeData.total_amount).toFixed(2)} ج.م
              </span>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {(isEditing || canEdit || canDelete || canReprint) && (
          <div className="flex flex-wrap gap-3">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 py-3.5 rounded-2xl font-black text-sm cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveEdit(editForm);
                    setIsEditing(false);
                  }}
                  className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                >
                  <Save size={18} /> حفظ التغييرات
                </button>
              </>
            ) : (
              <>
                {canEdit && (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="flex-1 bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Edit2 size={17} /> تعديل
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(order)}
                    className="flex-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trash2 size={17} /> حذف
                  </button>
                )}
                {canReprint && (
                  <button
                    type="button"
                    onClick={() => onReprint(order)}
                    disabled={isPrinting}
                    className="flex-1 bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 disabled:opacity-50 text-white py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-fomo-orange/25 cursor-pointer"
                  >
                    <Printer size={17} /> {isPrinting ? 'جاري الطباعة...' : 'طباعة'}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OrderDetailsModal;
