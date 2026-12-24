import { DollarSign, TrendingUp, Package, Flame, Tag, Gift, Receipt } from 'lucide-react';
import StatCard from '../../../components/ui/StatCard';

const FinancialBreakdownCards = ({ kpis, periodComparison, onQuickSelectPeriod }) => {
  const quickCards = [
    { key: 'day', title: 'اليوم', data: periodComparison?.today },
    { key: 'week', title: 'هذا الأسبوع', data: periodComparison?.thisWeek },
    { key: 'month', title: 'هذا الشهر', data: periodComparison?.thisMonth },
    { key: 'year', title: 'هذه السنة', data: periodComparison?.thisYear },
  ];

  return (
    <div className="space-y-5">
      {/* Main 4 Financial Buckets for Selected Period */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign size={22} />}
          label="الإيرادات الصافية (المحصل)"
          value={`${kpis.netRevenue.toFixed(2)} ج.م`}
          subtitle={`${kpis.ordersCount} طلب • متوسط ${kpis.avgOrderValue.toFixed(1)} ج.م`}
          accent="orange"
        />

        <StatCard
          icon={<TrendingUp size={22} />}
          label="صافي المكسب الحقيقي"
          value={`${kpis.netProfit.toFixed(2)} ج.م`}
          subtitle={`هامش الربح: ${kpis.profitMarginPct.toFixed(1)}%`}
          accent="emerald"
        />

        <StatCard
          icon={<Package size={22} />}
          label="تكلفة الخامات (مكونات الأصناف)"
          value={`${kpis.ingredientsCost.toFixed(2)} ج.م`}
          subtitle="المبلغ المخصص لإعادة شراء الخامات"
          accent="blue"
        />

        <StatCard
          icon={<Flame size={22} />}
          label="مخصص الهالك والزيت والتغليف"
          value={`${kpis.overheadCost.toFixed(2)} ج.م`}
          subtitle={`${kpis.itemsSoldCount} صنف مباع في الفترة`}
          accent="purple"
        />
      </div>

      {/* Transparency Strip: Gross Sales vs Discounts vs Gifts */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-2xl p-4 border border-zinc-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs font-bold tabular-nums">
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
          <Receipt size={15} className="text-zinc-400" />
          <span>المبيعات قبل الخصومات:</span>
          <span className="font-black text-zinc-900 dark:text-white">{kpis.grossSales.toFixed(2)} ج.م</span>
        </div>

        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <Tag size={15} />
          <span>خصومات الفواتير:</span>
          <span className="font-black">-{kpis.invoiceDiscounts.toFixed(2)} ج.م</span>
        </div>

        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-300">
          <Gift size={15} />
          <span>أصناف الهدايا:</span>
          <span className="font-black">
            {kpis.giftsCount} قطعة ({kpis.giftsValue.toFixed(2)} ج.م)
          </span>
        </div>

        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
          <span>إجمالي التكاليف التشغيلية:</span>
          <span className="font-black text-rose-500">{kpis.totalCost.toFixed(2)} ج.م</span>
        </div>
      </div>

      {/* 4-Period Snapshot: Day / Week / Month / Year */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {quickCards.map(({ key, title, data }) => (
          <button
            key={key}
            type="button"
            onClick={() => onQuickSelectPeriod(key)}
            className="text-right bg-white dark:bg-fomo-card-bg p-4 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06] hover:border-fomo-orange/50 transition-all cursor-pointer group tabular-nums"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-zinc-500 dark:text-zinc-400 group-hover:text-fomo-orange transition-colors">
                {title}
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.05] text-zinc-500">
                {data?.ordersCount || 0} طلب
              </span>
            </div>
            <p className="text-base md:text-lg font-black text-zinc-900 dark:text-white">
              {Number(data?.netRevenue || 0).toFixed(2)} ج.م
            </p>
            <p
              className={`text-xs font-black mt-1 ${
                Number(data?.netProfit || 0) >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-500'
              }`}
            >
              مكسب: {Number(data?.netProfit || 0).toFixed(2)} ج.م
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FinancialBreakdownCards;
