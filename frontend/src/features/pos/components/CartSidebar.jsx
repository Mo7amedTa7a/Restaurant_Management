import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Gift,
  Percent,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import DiscountPanel from './DiscountPanel';

const CartSidebar = ({
  cart,
  isOpen,
  onClose,
  isDiscountOpen,
  onToggleDiscountOpen,
  canApplyDiscount = true,
  activeOffers,
  discountSummaryText,
  onToggleGift,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSwitchDiscountType,
  onCustomDiscountChange,
  onClearDiscount,
  onApplyOffer,
  onCheckout,
}) => {
  const totalCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[55] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:relative inset-y-0 left-0 z-[60] lg:z-10
          transition-all duration-300 ease-in-out
          border-r border-zinc-200/80 dark:border-white/[0.06]
          bg-white dark:bg-fomo-card-bg
          h-full flex flex-col shrink-0 shadow-2xl lg:shadow-none
          ${isOpen ? 'w-[86vw] sm:w-84 lg:w-96 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden border-none'}
        `}
      >
        {/* Ticket Header */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-fomo-orange/10 text-fomo-orange flex items-center justify-center">
              <ShoppingCart size={18} />
            </div>
            <div>
              <h2 className="text-base font-black text-zinc-900 dark:text-white leading-none">
                الطلب الحالي
              </h2>
              <p className="text-[11px] font-bold text-zinc-400 mt-1 tabular-nums">
                {totalCount > 0 ? `${totalCount} صنف في السلة` : 'أضف أصنافاً للبدء'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cart.items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs text-rose-500 hover:bg-rose-500/10 px-2.5 py-1.5 rounded-xl transition-colors font-black cursor-pointer"
              >
                مسح
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-xl"
              aria-label="إغلاق السلة"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-center px-6">
              <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-white/[0.04] flex items-center justify-center mb-3">
                <ShoppingCart size={28} className="opacity-40" />
              </div>
              <p className="font-black text-sm text-zinc-500 dark:text-zinc-400">السلة فارغة حالياً</p>
              <p className="text-xs font-semibold text-zinc-400 mt-1">
                اضغط على أي صنف من القائمة لإضافته للفاتورة
              </p>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.cartId}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border transition-all ${
                  item.isGift
                    ? 'bg-emerald-500/10 border-emerald-500/25'
                    : 'bg-zinc-50/80 dark:bg-white/[0.03] border-zinc-200/60 dark:border-white/[0.05]'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-black text-xs md:text-sm truncate text-zinc-900 dark:text-white">
                      {item.name}
                    </h4>
                    {item.breadType && (
                      <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 bg-zinc-200/70 dark:bg-white/[0.06] px-1.5 py-0.5 rounded-md">
                        {item.breadType}
                      </span>
                    )}
                    {item.isGift && (
                      <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                        هدية
                      </span>
                    )}
                  </div>

                  {item.isGift ? (
                    <div className="flex items-center gap-2 text-xs mt-1 tabular-nums">
                      <span className="text-emerald-600 dark:text-emerald-400 font-black">مجاني (0 ج.م)</span>
                      {item.originalPrice > 0 && (
                        <span className="text-zinc-400 line-through text-[11px]">{item.originalPrice} ج.م</span>
                      )}
                    </div>
                  ) : (
                    <p className="text-fomo-orange font-black text-xs mt-1 tabular-nums">
                      {(item.price * item.quantity).toFixed(0)} ج.م
                      {item.quantity > 1 && (
                        <span className="text-zinc-400 font-bold mr-1 text-[10px]">
                          ({item.price} × {item.quantity})
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {canApplyDiscount && (
                    <button
                      type="button"
                      title={item.isGift ? 'إلغاء الهدية وإرجاع السعر' : 'جعل قطعة واحدة هدية مجانية'}
                      onClick={() => onToggleGift(item.cartId)}
                      className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                        item.isGift
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'text-zinc-400 hover:text-emerald-600 hover:bg-emerald-500/10'
                      }`}
                    >
                      <Gift size={15} />
                    </button>
                  )}

                  <div className="flex items-center bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartId, item.quantity - 1)}
                      className="p-1.5 text-zinc-400 hover:text-fomo-orange transition-colors cursor-pointer"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="font-black text-xs text-zinc-800 dark:text-white px-2 min-w-[22px] text-center tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.cartId, item.quantity + 1)}
                      className="p-1.5 text-zinc-400 hover:text-fomo-orange transition-colors cursor-pointer"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartId)}
                    className="p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                    aria-label="حذف الصنف"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Collapsible Discount + Totals + Checkout CTA */}
        <div className="p-4 border-t border-zinc-100 dark:border-white/[0.06] bg-zinc-50/90 dark:bg-black/20 shrink-0 space-y-3">
          {/* Collapsible Discount Pill */}
          {canApplyDiscount && (
            <div>
              <button
                type="button"
                onClick={onToggleDiscountOpen}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  cart.discountAmount > 0
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-white/[0.04] border-zinc-200/80 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 hover:border-fomo-orange/40 hover:text-fomo-orange'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Percent
                    size={13}
                    className={cart.discountAmount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-fomo-orange'}
                  />
                  <span className="truncate">
                    {cart.discountAmount > 0 ? discountSummaryText : 'إضافة خصم / عرض'}
                  </span>
                </span>
                {isDiscountOpen ? <ChevronUp size={15} className="shrink-0" /> : <ChevronDown size={15} className="shrink-0" />}
              </button>

              {isDiscountOpen && (
                <div className="mt-2 animate-fomo-up">
                  <DiscountPanel
                    cart={cart}
                    activeOffers={activeOffers}
                    onSwitchType={onSwitchDiscountType}
                    onCustomChange={onCustomDiscountChange}
                    onClearDiscount={onClearDiscount}
                    onApplyOffer={onApplyOffer}
                  />
                </div>
              )}
            </div>
          )}

          {/* Totals Breakdown */}
          {cart.discountAmount > 0 ? (
            <div className="space-y-1.5 tabular-nums">
              <div className="flex justify-between text-zinc-400 font-bold text-xs">
                <span>قبل الخصم</span>
                <span className="line-through">{cart.subtotal.toFixed(2)} ج.م</span>
              </div>
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-black text-xs">
                <span>{discountSummaryText}</span>
                <span>-{cart.discountAmount.toFixed(2)} ج.م</span>
              </div>
              <div className="flex justify-between items-center text-zinc-800 dark:text-white font-black text-sm pt-1.5 border-t border-zinc-200/80 dark:border-white/[0.08]">
                <span>الصافي بعد الخصم</span>
                <span className="text-fomo-orange text-2xl font-black">{cart.total.toFixed(2)} ج.م</span>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-300 font-black text-sm tabular-nums">
              <span>الإجمالي</span>
              <span className="text-fomo-orange text-2xl font-black">{cart.total.toFixed(2)} ج.م</span>
            </div>
          )}

          <button
            type="button"
            onClick={onCheckout}
            disabled={cart.items.length === 0}
            className="w-full py-3.5 rounded-2xl font-black text-sm md:text-base text-white bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 shadow-xl shadow-fomo-orange/25 transition-all active:scale-[0.98] disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed cursor-pointer"
          >
            تأكيد الطلب
          </button>
        </div>
      </aside>
    </>
  );
};

export default CartSidebar;
