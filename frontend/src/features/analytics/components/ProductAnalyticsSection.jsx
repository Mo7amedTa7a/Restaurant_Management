import { useState, useMemo } from 'react';
import { TrendingUp, Layers, Package } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

const ProductAnalyticsSection = ({ products = [], categories = [] }) => {
  const [sortBy, setSortBy] = useState('qtySold'); // 'qtySold' | 'netProfit' | 'revenue'

  const sortedProducts = useMemo(() => {
    const copy = [...products];
    copy.sort((a, b) => Number(b[sortBy] || 0) - Number(a[sortBy] || 0));
    return copy;
  }, [products, sortBy]);

  const maxCatRevenue = Math.max(1, ...categories.map((c) => Number(c.revenue) || 0));

  return (
    <div className="space-y-6">
      {/* Category Performance Breakdown */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 p-2.5 rounded-2xl">
            <Layers size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-white">أداء الأقسام</h3>
            <p className="text-xs font-bold text-zinc-400">
              مقارنة المبيعات وصافي المكسب لكل قسم من المنيو الجديد
            </p>
          </div>
        </div>

        {categories.length === 0 ? (
          <EmptyState icon={<Layers size={24} />} title="لا توجد مبيعات أقسام في هذه الفترة" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="bg-zinc-50/80 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-sm text-zinc-900 dark:text-white truncate">
                    {cat.name}
                  </span>
                  <span className="text-[11px] font-black text-fomo-orange bg-fomo-orange/10 px-2 py-0.5 rounded-full">
                    {cat.sharePct}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-fomo-orange to-fomo-amber"
                    style={{ width: `${Math.max(6, (cat.revenue / maxCatRevenue) * 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-zinc-500">{cat.qtySold} قطعة</span>
                  <span className="text-zinc-800 dark:text-zinc-200 font-black">
                    {cat.revenue.toFixed(0)} ج.م
                  </span>
                </div>
                <p
                  className={`text-xs font-black ${
                    cat.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                  }`}
                >
                  صافي المكسب: {cat.netProfit.toFixed(2)} ج.م
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Products Profit & Cost Table */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs overflow-hidden">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-fomo-orange/10 text-fomo-orange p-2.5 rounded-2xl">
              <TrendingUp size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-zinc-900 dark:text-white">
                تحليل المنتجات بالتفصيل (الأكثر مبيعاً والأرباح)
              </h3>
              <p className="text-xs font-bold text-zinc-400">
                تفصيل الكمية، الإيراد، تكلفة الخامات، مخصص الهالك، وصافي المكسب لكل صنف
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06] self-start sm:self-auto">
            {[
              { key: 'qtySold', label: 'الأكثر طلباً' },
              { key: 'netProfit', label: 'الأعلى مكسباً' },
              { key: 'revenue', label: 'الأعلى مبيعات' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  sortBy === opt.key
                    ? 'bg-fomo-orange text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {sortedProducts.length === 0 ? (
          <EmptyState
            icon={<Package size={26} />}
            title="لا توجد مبيعات منتجات مسجلة في هذه الفترة"
            subtitle="بمجرد تسجيل الطلبات ستظهر تحليلات كل منتج ومكسبه الصافي هنا."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[780px] tabular-nums">
              <thead className="bg-zinc-50/70 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
                <tr>
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">الصنف</th>
                  <th className="px-5 py-3.5">القسم</th>
                  <th className="px-5 py-3.5 text-center">المباع</th>
                  <th className="px-5 py-3.5">الإيراد المحصل</th>
                  <th className="px-5 py-3.5">تكلفة الخامات</th>
                  <th className="px-5 py-3.5">هالك وتغليف</th>
                  <th className="px-5 py-3.5">صافي المكسب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05] text-sm">
                {sortedProducts.map((p, idx) => (
                  <tr
                    key={`${p.productId}-${p.name}`}
                    className="hover:bg-fomo-orange/[0.03] transition-colors"
                  >
                    <td className="px-5 py-3.5 font-black text-zinc-400 text-xs">#{idx + 1}</td>
                    <td className="px-5 py-3.5 font-black text-zinc-900 dark:text-white">
                      <span>{p.name}</span>
                      {p.giftQty > 0 && (
                        <span className="mr-2 text-[10px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-full">
                          منها {p.giftQty} هدية
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-zinc-500">{p.categoryName}</td>
                    <td className="px-5 py-3.5 text-center font-black text-fomo-orange">{p.qtySold}</td>
                    <td className="px-5 py-3.5 font-black text-zinc-900 dark:text-white">
                      {p.revenue.toFixed(2)} ج.م
                    </td>
                    <td className="px-5 py-3.5 font-bold text-blue-600 dark:text-blue-400">
                      {p.ingredientsCost.toFixed(2)} ج.م
                    </td>
                    <td className="px-5 py-3.5 font-bold text-amber-600 dark:text-amber-400">
                      {p.overheadCost.toFixed(2)} ج.م
                    </td>
                    <td
                      className={`px-5 py-3.5 font-black ${
                        p.netProfit >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500'
                      }`}
                    >
                      {p.netProfit.toFixed(2)} ج.م
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductAnalyticsSection;
