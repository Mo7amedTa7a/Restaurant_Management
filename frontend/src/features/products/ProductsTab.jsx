import { useState, useMemo } from 'react';
import { Edit2, Trash2, Package } from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState';

const ProductsTab = ({ products, categories, searchTerm, onEdit, onDelete }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'all' || String(p.category_id) === String(selectedCategory);
      const matchesSearch =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category_name || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, selectedCategory, searchTerm]);

  return (
    <div className="space-y-4">
      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-fomo-card-bg p-3 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer tabular-nums ${
            selectedCategory === 'all'
              ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-sm'
              : 'bg-zinc-100/80 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-300 hover:text-fomo-orange'
          }`}
        >
          الكل ({products.length})
        </button>

        {categories.map((cat) => {
          const count = products.filter((p) => p.category_id === cat.id).length;
          const active = String(selectedCategory) === String(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(String(cat.id))}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer tabular-nums ${
                active
                  ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-sm'
                  : 'bg-zinc-100/80 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-300 hover:text-fomo-orange'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] shadow-xs border border-zinc-200/70 dark:border-white/[0.06] overflow-x-auto">
        {filteredProducts.length === 0 ? (
          <EmptyState icon={<Package size={24} />} title="لا توجد أصناف مطابقة للبحث" />
        ) : (
          <table className="w-full text-right min-w-[540px]">
            <thead className="bg-zinc-50/80 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
              <tr>
                <th className="px-6 py-4">المنتج</th>
                <th className="px-6 py-4">القسم</th>
                <th className="px-6 py-4">السعر</th>
                <th className="px-6 py-4 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
              {filteredProducts.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-fomo-orange/[0.04] dark:hover:bg-fomo-orange/[0.07] transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-fomo-orange/10 rounded-xl flex items-center justify-center text-fomo-orange font-black text-base shrink-0">
                        {p.name ? p.name[0] : '?'}
                      </div>
                      <div className="min-w-0">
                        <span className="font-black text-zinc-900 dark:text-white text-sm block">
                          {p.name}
                        </span>
                        {p.description && (
                          <span className="text-[11px] font-semibold text-zinc-400 block mt-0.5 truncate max-w-md">
                            {p.description}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="inline-flex px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 font-bold text-xs">
                      {p.category_name}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-black text-fomo-orange text-base tabular-nums">
                    {Number(p.price).toFixed(2)} ج.م
                  </td>
                  <td className="px-6 py-3.5 text-left">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(p)}
                        className="p-2 rounded-xl text-zinc-400 hover:text-blue-600 hover:bg-blue-500/10 transition-colors cursor-pointer"
                        title="تعديل"
                      >
                        <Edit2 size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(p.id)}
                        className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProductsTab;
