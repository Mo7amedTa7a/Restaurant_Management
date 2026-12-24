import { UtensilsCrossed, Crown, AlertCircle, Repeat } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

const BusinessIntelligenceGrid = ({ insights }) => {
  const breadBreakdown = insights?.breadBreakdown || [];
  const customerInsights = insights?.customerInsights || {
    uniqueCustomersCount: 0,
    repeatCustomersCount: 0,
    repeatRatePct: 0,
    topCustomers: [],
  };
  const slowProducts = insights?.slowProducts || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Bread Type Breakdown (سوري / فينو / شامي) */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col">
        <div className="flex items-center gap-3 mb-5">
          <div className="bg-amber-500/12 text-amber-600 dark:text-amber-400 p-2.5 rounded-2xl shrink-0">
            <UtensilsCrossed size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-zinc-900 dark:text-white">توزيع أنواع العيش</h3>
            <p className="text-[11px] font-bold text-zinc-400">
              لتحديد كميات العيش اليومية بدقة (سوري / فينو / شامي)
            </p>
          </div>
        </div>

        {breadBreakdown.length === 0 ? (
          <EmptyState icon={<UtensilsCrossed size={22} />} title="لا توجد سندوتشات مسجلة في هذه الفترة" />
        ) : (
          <div className="space-y-3.5 tabular-nums flex-1">
            {breadBreakdown.map((b, idx) => (
              <div
                key={b.type}
                className="p-3.5 rounded-2xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-200/60 dark:border-white/[0.05] space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-zinc-900 dark:text-white text-sm">عيش {b.type}</span>
                  <span className="text-fomo-orange">
                    {b.count} سندوتش ({b.sharePct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-white/[0.07] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      idx === 0
                        ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber'
                        : idx === 1
                          ? 'bg-blue-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(6, b.sharePct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. VIP & Repeat Customers */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-2xl shrink-0">
              <Crown size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 dark:text-white">أكثر العملاء طلباً</h3>
              <p className="text-[11px] font-bold text-zinc-400">
                العملاء الدائمين ونسبة تكرار الطلب
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4 tabular-nums">
          <div className="bg-zinc-50 dark:bg-white/[0.03] p-3 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
            <p className="text-[10px] font-bold text-zinc-400">عملاء مسجلين بالفترة</p>
            <p className="text-lg font-black text-zinc-900 dark:text-white">
              {customerInsights.uniqueCustomersCount}
            </p>
          </div>
          <div className="bg-emerald-500/[0.08] p-3 rounded-2xl border border-emerald-500/20">
            <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              <Repeat size={11} /> نسبة العملاء المتكررين
            </p>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
              {customerInsights.repeatRatePct}%
            </p>
          </div>
        </div>

        {customerInsights.topCustomers.length === 0 ? (
          <EmptyState icon={<Crown size={22} />} title="لا يوجد عملاء مسجلين بأسمائهم في هذه الفترة" />
        ) : (
          <div className="space-y-2 tabular-nums flex-1">
            {customerInsights.topCustomers.map((c, idx) => (
              <div
                key={`${c.phone || c.name}-${idx}`}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-200/50 dark:border-white/[0.05]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-black text-zinc-900 dark:text-white truncate">
                    #{idx + 1} {c.name}
                  </p>
                  {c.phone && <p className="text-[10px] font-bold text-zinc-400">{c.phone}</p>}
                </div>
                <div className="text-left shrink-0">
                  <span className="text-xs font-black text-fomo-orange block">
                    {c.ordersCount} طلبات
                  </span>
                  <span className="text-[10px] font-bold text-zinc-400">
                    {Number(c.totalSpent || 0).toFixed(0)} ج.م
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Slow-Moving / Zero-Sales Menu Items */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col">
        <div className="flex items-center gap-3 mb-5">
          <div className="bg-rose-500/12 text-rose-500 p-2.5 rounded-2xl shrink-0">
            <AlertCircle size={20} />
          </div>
          <div>
            <h3 className="text-base font-black text-zinc-900 dark:text-white">
              أصناف تحتاج تنشيط / عروض
            </h3>
            <p className="text-[11px] font-bold text-zinc-400">
              أقل وجبات المنيو طلباً خلال الفترة — فكّر تعمل عليها عرض
            </p>
          </div>
        </div>

        {slowProducts.length === 0 ? (
          <EmptyState icon={<AlertCircle size={22} />} title="لا توجد أصناف نشطة للمقارنة" />
        ) : (
          <div className="space-y-2 tabular-nums flex-1">
            {slowProducts.map((p) => (
              <div
                key={p.productId}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-200/50 dark:border-white/[0.05]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-black text-zinc-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-[10px] font-bold text-zinc-400">
                    {p.categoryName} • {p.price} ج.م
                  </p>
                </div>
                <span
                  className={`text-[11px] font-black px-2.5 py-0.5 rounded-full shrink-0 ${
                    p.qtySold === 0
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {p.qtySold === 0 ? 'لم يُطلب' : `${p.qtySold} قطعة`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessIntelligenceGrid;
