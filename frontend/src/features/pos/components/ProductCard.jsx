import { Plus } from 'lucide-react';

const FRIES_INTERNAL_SECTIONS = ['فرايز بوكس', 'صوصات فرايز بوكس', 'إضافات فرايز بوكس'];

/**
 * Unified POS Product Card:
 * - Dual-variant cards render a sleek segmented bottom bar with "سادة" & "موتزاريلا" direct-add buttons.
 * - Single-price cards render a matching full-width price action button.
 */
const ProductCard = ({ item, onSelect }) => {
  const showDescription =
    item.description && !FRIES_INTERNAL_SECTIONS.includes(item.description);

  if (item.type === 'dual') {
    const { plain, mozzarella } = item;
    return (
      <div className="bg-white dark:bg-fomo-card-bg rounded-2xl md:rounded-[24px] p-4 md:p-5 border border-zinc-200/80 dark:border-white/[0.07] hover:border-fomo-orange/40 transition-all duration-200 flex flex-col justify-between gap-4 shadow-xs hover:shadow-xl">
        {/* Title & Ingredients */}
        <div className="text-right">
          <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white leading-snug">
            {item.title}
          </h3>
          {showDescription && (
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Dual Segmented Price Bar: Plain (Right) & Mozzarella (Left) */}
        <div className="grid grid-cols-2 gap-1.5 bg-zinc-100/90 dark:bg-black/35 p-1.5 rounded-2xl border border-zinc-200/80 dark:border-white/[0.06] overflow-hidden">
          <button
            type="button"
            onClick={() => onSelect(plain)}
            className="min-w-0 bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-zinc-950 font-black rounded-xl py-2 px-1.5 transition-all active:scale-95 cursor-pointer shadow-md shadow-fomo-orange/25 flex flex-col items-center justify-center leading-tight"
          >
            <span className="text-[11px] font-extrabold opacity-85">سادة</span>
            <span className="text-sm font-black tabular-nums mt-0.5">{plain.price} ج.م</span>
          </button>

          <button
            type="button"
            onClick={() => onSelect(mozzarella)}
            className="min-w-0 bg-white dark:bg-white/[0.05] hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-300 border border-transparent hover:border-amber-500/30 text-zinc-700 dark:text-zinc-200 font-black rounded-xl py-2 px-1.5 transition-all active:scale-95 cursor-pointer flex flex-col items-center justify-center leading-tight"
          >
            <span className="text-[11px] font-bold opacity-80">موتزاريلا</span>
            <span className="text-sm font-black tabular-nums mt-0.5">{mozzarella.price} ج.م</span>
          </button>
        </div>
      </div>
    );
  }

  const product = item.product;

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="text-right bg-white dark:bg-fomo-card-bg rounded-2xl md:rounded-[24px] p-4 md:p-5 border border-zinc-200/80 dark:border-white/[0.07] hover:border-fomo-orange/50 transition-all duration-200 group flex flex-col justify-between gap-4 shadow-xs hover:shadow-xl hover:-translate-y-0.5 cursor-pointer active:scale-[0.98]"
    >
      <div className="w-full">
        <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white group-hover:text-fomo-orange transition-colors leading-snug">
          {item.title}
        </h3>
        {showDescription && (
          <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}
      </div>

      <div className="w-full bg-zinc-100/90 dark:bg-black/35 p-1.5 rounded-2xl border border-zinc-200/80 dark:border-white/[0.06]">
        <div className="w-full bg-fomo-orange/10 dark:bg-fomo-orange/15 group-hover:bg-gradient-to-l group-hover:from-fomo-orange group-hover:to-fomo-amber text-fomo-orange group-hover:text-zinc-950 font-black rounded-xl py-2 px-3 text-xs md:text-sm transition-all flex items-center justify-between tabular-nums">
          <span>{product.price} ج.م</span>
          <span className="w-6 h-6 rounded-lg bg-fomo-orange/15 group-hover:bg-black/15 flex items-center justify-center">
            <Plus size={14} />
          </span>
        </div>
      </div>
    </button>
  );
};

export default ProductCard;
