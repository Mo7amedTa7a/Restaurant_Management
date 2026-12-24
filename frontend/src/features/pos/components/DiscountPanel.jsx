import { Percent } from 'lucide-react';

/**
 * Reusable invoice discount & offer controls (% or fixed EGP + dynamic offers).
 * Shared between CartSidebar and CheckoutModal to avoid duplication.
 */
const DiscountPanel = ({
  cart,
  activeOffers = [],
  onSwitchType,
  onCustomChange,
  onClearDiscount,
  onApplyOffer,
  onLabelChange,
  showLabelInput = false,
}) => {
  return (
    <div className="bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
          <Percent size={14} className="text-fomo-orange" />
          خصم / عرض الفاتورة
        </span>
        <div className="flex items-center gap-1.5">
          <div className="flex bg-zinc-100 dark:bg-white/[0.05] rounded-xl p-0.5 border border-zinc-200/80 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => onSwitchType('percent')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                cart.discountType === 'percent'
                  ? 'bg-fomo-orange text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              %
            </button>
            <button
              type="button"
              onClick={() => onSwitchType('fixed')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                cart.discountType === 'fixed'
                  ? 'bg-fomo-orange text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              ج.م
            </button>
          </div>
          <input
            type="number"
            min="0"
            max={cart.discountType === 'percent' ? '100' : undefined}
            placeholder="0"
            value={cart.discountValue === 0 ? '' : cart.discountValue}
            onChange={(e) => onCustomChange(e.target.value)}
            className="w-16 bg-zinc-50 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] rounded-xl py-1 px-2 text-center font-black text-xs text-zinc-900 dark:text-white outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={onClearDiscount}
          className={`py-1.5 px-2.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
            cart.discountAmount === 0 && cart.discountValue === 0
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
              : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/[0.1]'
          }`}
        >
          بدون خصم
        </button>

        {activeOffers.map((offer) => {
          const isSelected =
            cart.discountType === offer.discount_type &&
            Number(cart.discountValue) === Number(offer.discount_value) &&
            cart.discountLabel === offer.title;
          const badge =
            offer.discount_type === 'fixed'
              ? `-${offer.discount_value} ج.م`
              : `${offer.discount_value}%`;

          return (
            <button
              key={offer.id}
              type="button"
              onClick={() => onApplyOffer(offer)}
              title={offer.description || offer.title}
              className={`py-1.5 px-2.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                isSelected
                  ? offer.discount_type === 'fixed'
                    ? 'bg-fomo-orange text-white shadow-xs'
                    : 'bg-emerald-600 text-white shadow-xs'
                  : offer.discount_type === 'fixed'
                    ? 'bg-orange-500/10 text-fomo-orange border border-orange-500/25 hover:bg-orange-500/15'
                    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/15'
              }`}
            >
              {offer.title} ({badge})
            </button>
          );
        })}
      </div>

      {showLabelInput && cart.discountValue > 0 && onLabelChange && (
        <input
          type="text"
          placeholder="سبب الخصم / اسم العرض (يظهر على الريسيت)..."
          value={cart.discountLabel}
          onChange={(e) => onLabelChange(e.target.value)}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2 px-3 text-xs font-bold text-zinc-800 dark:text-white outline-none focus:border-fomo-orange"
        />
      )}
    </div>
  );
};

export default DiscountPanel;
