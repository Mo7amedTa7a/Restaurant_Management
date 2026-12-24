import { useState } from 'react';
import { Printer, UserCheck, Sparkles } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import DiscountPanel from './DiscountPanel';
import { normalizeDigits } from '../../../utils/formatters';

const CheckoutModal = ({
  isOpen,
  onClose,
  cart,
  canApplyDiscount = true,
  customers,
  customerData,
  onChangeCustomerData,
  activeOffers,
  discountSummaryText,
  onSwitchDiscountType,
  onCustomDiscountChange,
  onClearDiscount,
  onApplyOffer,
  onDiscountLabelChange,
  isPrinting,
  isOrderSaved,
  isWaitingForPrintConfirmation,
  onCancelPrintWait,
  onConfirmCheckout,
  onSaveOrderToDB,
  onRetryPrint,
  onStartNewOrder,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredCustomers = customerData.name
    ? customers.filter(
        (c) =>
          c.customer_name?.toLowerCase().includes(customerData.name.toLowerCase()) ||
          c.customer_phone?.includes(customerData.name)
      )
    : [];

  const matchedExistingCustomer = (() => {
    const typedPhone = normalizeDigits(customerData.phone);
    if (typedPhone.length >= 10) {
      return customers.find((c) => normalizeDigits(c.customer_phone) === typedPhone);
    }
    const typedName = (customerData.name || '').trim().toLowerCase();
    if (typedName.length >= 2) {
      return customers.find((c) => (c.customer_name || '').trim().toLowerCase() === typedName);
    }
    return null;
  })();

  const oldCustomerOffer = activeOffers.find((o) => o.title.includes('قديم'));
  const newCustomerOffer = activeOffers.find((o) => o.title.includes('جديد'));

  return (
    <Modal
      isOpen={isOpen}
      onClose={isOrderSaved ? onStartNewOrder : onClose}
      title="تأكيد الفاتورة وبيانات العميل"
      subtitle="بيانات العميل اختيارية — يمكنك التأكيد والطباعة مباشرة"
      icon={<UserCheck size={20} />}
      size="md"
    >
      <div className="p-5 md:p-6 space-y-5">
        {/* Customer Inputs */}
        <div className="space-y-3.5">
          <div className="relative">
            <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
              اسم العميل
            </label>
            <input
              type="text"
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all text-zinc-900 dark:text-white"
              placeholder="أدخل اسم العميل أو ابحث..."
              value={customerData.name}
              onChange={(e) => {
                onChangeCustomerData({ ...customerData, name: e.target.value });
                setShowDropdown(e.target.value.length > 0);
              }}
              onFocus={() => {
                if (customerData.name.length > 0) setShowDropdown(true);
              }}
            />
            {showDropdown && filteredCustomers.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.1] rounded-2xl shadow-xl z-20 max-h-44 overflow-y-auto">
                {filteredCustomers.slice(0, 8).map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="w-full text-right p-3 hover:bg-fomo-orange/10 cursor-pointer border-b border-zinc-100 dark:border-white/[0.05] last:border-0 transition-colors"
                    onClick={() => {
                      onChangeCustomerData({
                        name: c.customer_name || '',
                        phone: c.customer_phone || '',
                        birthday: c.customer_birthday || '',
                      });
                      setShowDropdown(false);
                    }}
                  >
                    <p className="font-black text-xs text-zinc-900 dark:text-white">{c.customer_name}</p>
                    <p className="text-[11px] font-bold text-zinc-400 tabular-nums">{c.customer_phone}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
                رقم الهاتف
              </label>
              <input
                type="tel"
                className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all text-zinc-900 dark:text-white tabular-nums"
                placeholder="01xxxxxxxxx"
                value={customerData.phone}
                onChange={(e) => onChangeCustomerData({ ...customerData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
                تاريخ الميلاد
              </label>
              <input
                type="date"
                className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all text-zinc-900 dark:text-white"
                value={customerData.birthday}
                onChange={(e) => onChangeCustomerData({ ...customerData, birthday: e.target.value })}
              />
            </div>
          </div>

          {/* Smart Returning / New Customer Hint */}
          {matchedExistingCustomer ? (
            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles size={14} /> عميل سابق مسجل في النظام
              </span>
              {canApplyDiscount && oldCustomerOffer && cart.discountLabel !== oldCustomerOffer.title && (
                <button
                  type="button"
                  onClick={() => onApplyOffer(oldCustomerOffer)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shrink-0 cursor-pointer"
                >
                  تطبيق عرض القديم
                </button>
              )}
            </div>
          ) : (
            normalizeDigits(customerData.phone).length >= 10 && (
              <div className="bg-blue-500/10 border border-blue-500/25 rounded-2xl p-3 flex items-center justify-between gap-2">
                <span className="text-xs font-black text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                  <Sparkles size={14} /> عميل جديد (غير مسجل سابقاً)
                </span>
                {canApplyDiscount && newCustomerOffer && cart.discountLabel !== newCustomerOffer.title && (
                  <button
                    type="button"
                    onClick={() => onApplyOffer(newCustomerOffer)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shrink-0 cursor-pointer"
                  >
                    تطبيق عرض الجديد
                  </button>
                )}
              </div>
            )
          )}
        </div>

        {/* Discount & Summary */}
        <div className="space-y-3">
          {canApplyDiscount && (
            <DiscountPanel
              cart={cart}
              activeOffers={activeOffers}
              onSwitchType={onSwitchDiscountType}
              onCustomChange={onCustomDiscountChange}
              onClearDiscount={onClearDiscount}
              onApplyOffer={onApplyOffer}
              onLabelChange={onDiscountLabelChange}
              showLabelInput
            />
          )}

          <div className="bg-fomo-orange/10 dark:bg-fomo-orange/10 border border-fomo-orange/20 rounded-2xl p-4 space-y-1.5 tabular-nums">
            {cart.discountAmount > 0 && (
              <>
                <div className="flex justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  <span>قبل الخصم</span>
                  <span>{cart.subtotal.toFixed(2)} ج.م</span>
                </div>
                <div className="flex justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
                  <span>{discountSummaryText}</span>
                  <span>-{cart.discountAmount.toFixed(2)} ج.م</span>
                </div>
              </>
            )}
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm font-black text-zinc-800 dark:text-zinc-200">
                {cart.discountAmount > 0 ? 'الصافي المطلوب' : 'إجمالي الفاتورة'}
              </span>
              <span className="text-xl font-black text-fomo-orange">{cart.total.toFixed(2)} ج.م</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {isWaitingForPrintConfirmation ? (
          <div className="space-y-3">
            <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/25 text-center">
              <p className="text-amber-700 dark:text-amber-300 font-black text-sm">
                هل تمت عملية الطباعة بنجاح؟
              </p>
              <p className="text-amber-600/80 dark:text-amber-400/80 text-xs font-bold mt-1">
                يمكنك الحفظ مباشرة أو إعادة المحاولة مع الطابعة
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onCancelPrintWait}
                className="flex-1 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 py-3.5 rounded-2xl font-black text-sm cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={onSaveOrderToDB}
                disabled={isPrinting}
                className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                {isPrinting ? 'جاري الحفظ...' : 'نعم، حفظ الطلب'}
              </button>
            </div>
            <button
              type="button"
              onClick={onRetryPrint}
              className="w-full text-zinc-500 dark:text-zinc-400 text-xs font-black hover:text-fomo-orange cursor-pointer"
            >
              إعادة محاولة الطباعة
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={isOrderSaved ? onStartNewOrder : onClose}
                className="flex-1 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 py-3.5 rounded-2xl font-black text-sm cursor-pointer"
              >
                {isOrderSaved ? 'إغلاق' : 'إلغاء'}
              </button>
              <button
                type="button"
                onClick={onConfirmCheckout}
                disabled={isPrinting}
                className={`flex-[2] py-3.5 rounded-2xl font-black text-sm shadow-xl transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer ${
                  isOrderSaved
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                    : 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-fomo-orange/25'
                }`}
              >
                {isPrinting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>جاري التجهيز...</span>
                  </>
                ) : isOrderSaved ? (
                  <>
                    <Printer size={18} /> إعادة طباعة
                  </>
                ) : (
                  'تأكيد وطباعة الفاتورة'
                )}
              </button>
            </div>

            {isOrderSaved && (
              <button
                type="button"
                onClick={onStartNewOrder}
                className="w-full bg-fomo-orange hover:bg-fomo-orange-hover text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 cursor-pointer"
              >
                بدء طلب جديد
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default CheckoutModal;
