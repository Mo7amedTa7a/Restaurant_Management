import { useMemo } from 'react';
import { LayoutGrid, Utensils, Beer, IceCream, Plus, Tag } from 'lucide-react';
import { groupPosProducts } from '../utils/groupPosProducts';

const getCategoryIcon = (name = '') => {
  if (name.includes('سندوتشات') || name.includes('برجر')) return <Utensils size={16} />;
  if (name.includes('مشروبات')) return <Beer size={16} />;
  if (name.includes('الحلوة') || name.includes('حلويات')) return <IceCream size={16} />;
  if (name.includes('إضافات') || name.includes('اضافات')) return <Plus size={16} />;
  if (name.includes('عروض') || name.includes('العروض')) return <Tag size={16} />;
  return <LayoutGrid size={16} />;
};

const CategorySidebar = ({
  categories,
  products,
  selectedCategory,
  onSelectCategory,
  hasOffers,
  isOfferCategoryId,
  variant = 'desktop',
}) => {
  const groupedProducts = useMemo(() => groupPosProducts(products), [products]);
  const offerCount = groupedProducts.filter((p) => isOfferCategoryId(p.category_id)).length;

  const items = [
    { id: null, label: 'الكل', icon: <LayoutGrid size={16} />, count: groupedProducts.length },
    ...(hasOffers
      ? [{ id: 'offers_virtual', label: 'العروض', icon: <Tag size={16} />, count: offerCount }]
      : []),
    ...categories.map((cat) => ({
      id: cat.id,
      label: cat.name,
      icon: getCategoryIcon(cat.name),
      count: groupedProducts.filter((p) => p.category_id === cat.id).length,
    })),
  ];

  if (variant === 'mobile') {
    return (
      <div className="md:hidden shrink-0 mb-3 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 pb-1">
          {items.map((item) => {
            const active = selectedCategory === item.id;
            return (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-black text-xs transition-all border whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber border-transparent text-white shadow-md shadow-fomo-orange/25'
                    : 'bg-white dark:bg-fomo-card-bg border-zinc-200/80 dark:border-white/[0.06] text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <aside className="hidden md:flex w-48 lg:w-56 shrink-0 border-l border-zinc-200/80 dark:border-white/[0.06] bg-white/75 dark:bg-fomo-card-bg/60 p-3 flex-col gap-1.5 overflow-y-auto">
      <div className="flex items-center justify-between px-2.5 pt-1 pb-2">
        <span className="text-[11px] font-black text-zinc-400 tracking-wide">الأقسام</span>
        <span className="text-[10px] font-black text-zinc-400 tabular-nums">{items.length}</span>
      </div>

      {items.map((item) => {
        const active = selectedCategory === item.id;
        return (
          <button
            key={String(item.id)}
            type="button"
            onClick={() => onSelectCategory(item.id)}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl font-black text-xs lg:text-sm transition-all border cursor-pointer text-right group ${
              active
                ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber border-transparent text-white shadow-lg shadow-fomo-orange/25'
                : 'bg-transparent border-transparent text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100/90 dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <span className={`shrink-0 ${active ? 'text-white' : 'text-zinc-400 group-hover:text-fomo-orange'}`}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            <span
              className={`text-[10px] font-black tabular-nums px-2 py-0.5 rounded-full shrink-0 ${
                active
                  ? 'bg-white/20 text-white'
                  : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-400'
              }`}
            >
              {item.count}
            </span>
          </button>
        );
      })}
    </aside>
  );
};

export default CategorySidebar;
