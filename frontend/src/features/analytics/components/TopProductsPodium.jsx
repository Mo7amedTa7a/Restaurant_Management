import { Flame, Trophy, Package } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

const RANK_STYLES = [
  'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30',
  'bg-gradient-to-br from-zinc-300 to-zinc-500 text-white',
  'bg-gradient-to-br from-orange-500 to-amber-700 text-white',
  'bg-zinc-200 dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-200',
  'bg-zinc-200 dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-200',
];

const TopProductsPodium = ({ products = [] }) => {
  const top5 = [...products]
    .sort((a, b) => b.qtySold - a.qtySold || b.revenue - a.revenue)
    .slice(0, 5);

  const maxQty = Math.max(1, ...top5.map((p) => Number(p.qtySold) || 0));

  return (
    <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-fomo-orange to-fomo-amber text-white p-2.5 rounded-2xl shadow-md shadow-fomo-orange/25">
            <Flame size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-white">
              الأكثر مبيعاً (Top 5)
            </h3>
            <p className="text-xs font-bold text-zinc-400">
              نجوم المنيو الأكثر طلباً من العملاء في الفترة المختارة
            </p>
          </div>
        </div>
        {top5.length > 0 && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400 text-xs font-black">
            <Trophy size={13} />
            <span>#1: {top5[0].name}</span>
          </span>
        )}
      </div>

      {top5.length === 0 ? (
        <EmptyState
          icon={<Package size={24} />}
          title="لا توجد مبيعات في هذه الفترة بعد"
          subtitle="ستظهر هنا أعلى 5 أصناف طلباً تلقائياً مع أول أوردرات مسجلة."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 tabular-nums">
          {top5.map((item, idx) => {
            const pctWidth = Math.max(12, Math.round((item.qtySold / maxQty) * 100));
            return (
              <div
                key={`${item.productId}-${item.name}`}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-b from-fomo-orange/[0.1] to-amber-500/[0.03] border-fomo-orange/35 shadow-sm'
                    : 'bg-zinc-50/80 dark:bg-white/[0.03] border-zinc-200/60 dark:border-white/[0.05]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${RANK_STYLES[idx]}`}
                    >
                      #{idx + 1}
                    </span>
                    <span className="text-[11px] font-black text-fomo-orange bg-fomo-orange/10 px-2 py-0.5 rounded-full">
                      {item.qtySharePct ?? 0}% من القطع
                    </span>
                  </div>
                  <div>
                    <p className="font-black text-sm text-zinc-900 dark:text-white leading-snug line-clamp-2">
                      {item.name}
                    </p>
                    <p className="text-[11px] font-bold text-zinc-400 mt-0.5">{item.categoryName}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-fomo-orange to-fomo-amber"
                      style={{ width: `${pctWidth}%` }}
                    />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black text-fomo-orange">{Number(item.qtySold || 0)} قطعة</span>
                    <span className="text-[11px] font-bold text-zinc-500">
                      {Number(item.revenue || 0).toFixed(0)} ج.م
                    </span>
                  </div>
                  <p
                    className={`text-[11px] font-black ${
                      Number(item.netProfit || 0) >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-500'
                    }`}
                  >
                    مكسب: {Number(item.netProfit || 0).toFixed(0)} ج.م
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TopProductsPodium;
