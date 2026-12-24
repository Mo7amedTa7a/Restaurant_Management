import { useMemo } from 'react';
import { LayoutGrid, Utensils, Tag, Plus, Search } from 'lucide-react';
import ProductCard from './ProductCard';
import EmptyState from '../../../components/ui/EmptyState';
import { groupPosProducts } from '../utils/groupPosProducts';

const ProductSection = ({ title, icon, products, onSelect }) => {
  const grouped = useMemo(() => groupPosProducts(products), [products]);
  if (grouped.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-fomo-orange">{icon}</span>
        <h2 className="text-sm md:text-base font-black text-zinc-800 dark:text-white">{title}</h2>
        <span className="text-[11px] font-black text-zinc-400 bg-zinc-100 dark:bg-white/[0.05] px-2 py-0.5 rounded-full tabular-nums">
          {grouped.length}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 md:gap-4">
        {grouped.map((item) => (
          <ProductCard key={item.key} item={item} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
};

const ProductGrid = ({
  products,
  selectedCategory,
  comboOfferCatId,
  sandwichOfferCatId,
  fatayerOfferCatId,
  friesBoxCatId,
  onSelectProduct,
}) => {
  const groupedAll = useMemo(() => groupPosProducts(products), [products]);

  if (products.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <EmptyState
          icon={<Search size={26} />}
          title="لا توجد أصناف مطابقة"
          subtitle="جرّب البحث باسم آخر أو اختر قسماً مختلفاً من القائمة."
        />
      </div>
    );
  }

  if (selectedCategory === 'offers_virtual') {
    return (
      <div className="flex-1 overflow-y-auto pl-1 pb-8 space-y-6">
        <ProductSection
          title="عروض وباقات فومو"
          icon={<Tag size={17} />}
          products={products.filter((p) => p.category_id === comboOfferCatId)}
          onSelect={onSelectProduct}
        />
        <ProductSection
          title="عروض السندوتشات"
          icon={<Utensils size={17} />}
          products={products.filter((p) => p.category_id === sandwichOfferCatId)}
          onSelect={onSelectProduct}
        />
        <ProductSection
          title="عروض الفطائر"
          icon={<LayoutGrid size={17} />}
          products={products.filter((p) => p.category_id === fatayerOfferCatId)}
          onSelect={onSelectProduct}
        />
      </div>
    );
  }

  if (selectedCategory && selectedCategory === friesBoxCatId) {
    return (
      <div className="flex-1 overflow-y-auto pl-1 pb-8 space-y-6">
        <ProductSection
          title="فرايز بوكس"
          icon={<LayoutGrid size={17} />}
          products={products.filter(
            (p) => p.description !== 'صوصات فرايز بوكس' && p.description !== 'إضافات فرايز بوكس'
          )}
          onSelect={onSelectProduct}
        />
        <ProductSection
          title="صوصات"
          icon={<Tag size={17} />}
          products={products.filter((p) => p.description === 'صوصات فرايز بوكس')}
          onSelect={onSelectProduct}
        />
        <ProductSection
          title="إضافات فرايز بوكس"
          icon={<Plus size={17} />}
          products={products.filter((p) => p.description === 'إضافات فرايز بوكس')}
          onSelect={onSelectProduct}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pl-1 pb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 md:gap-4">
        {groupedAll.map((item) => (
          <ProductCard key={item.key} item={item} onSelect={onSelectProduct} />
        ))}
      </div>
    </div>
  );
};

export default ProductGrid;
