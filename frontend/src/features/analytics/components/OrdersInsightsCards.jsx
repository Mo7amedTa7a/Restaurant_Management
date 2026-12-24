import { ShoppingBag, CalendarDays, Receipt, Clock, Trophy, Percent } from 'lucide-react';

const OrdersInsightsCards = ({ kpis = {}, insights }) => {
  const bestDay = insights?.bestDay;
  const peakHour = insights?.peakHour;

  const ordersCount = Number(kpis?.ordersCount ?? 0);
  const shiftsCount = Number(kpis?.shiftsCount ?? 0);
  const activeDaysCount = Number(kpis?.activeDaysCount ?? 0);
  const avgOrdersPerDay = Number(kpis?.avgOrdersPerDay ?? 0);
  const itemsSoldCount = Number(kpis?.itemsSoldCount ?? 0);
  const avgItemsPerOrder = Number(kpis?.avgItemsPerOrder ?? 0);
  const maxOrderValue = Number(kpis?.maxOrderValue ?? 0);
  const discountedOrdersCount = Number(kpis?.discountedOrdersCount ?? 0);
  const discountedOrdersPct = Number(kpis?.discountedOrdersPct ?? 0);

  return (
    <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-5 md:p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-fomo-orange/12 text-fomo-orange p-2.5 rounded-2xl">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-white">
              تحليل الطلبات وحجم التشغيل
            </h3>
            <p className="text-xs font-bold text-zinc-400">
              مؤشرات عدد الأوردرات، متوسط السلة، وساعات وأيام الذروة في الفترة المختارة
            </p>
          </div>
        </div>
        {discountedOrdersCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-black tabular-nums">
            <Percent size={13} />
            <span>
              {discountedOrdersCount} طلب بخصم ({discountedOrdersPct}%)
            </span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
        {/* Total Orders */}
        <div className="bg-zinc-50/90 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-black mb-1.5">
            <ShoppingBag size={13} className="text-fomo-orange" />
            <span>إجمالي الأوردرات</span>
          </div>
          <p className="text-2xl font-black text-zinc-900 dark:text-white">
            {ordersCount} <span className="text-xs font-bold text-zinc-400">طلب</span>
          </p>
          <p className="text-[11px] font-bold text-zinc-400 mt-1">
            خلال {shiftsCount} شفت ({activeDaysCount} يوم)
          </p>
        </div>

        {/* Avg Orders / Day */}
        <div className="bg-zinc-50/90 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-black mb-1.5">
            <CalendarDays size={13} className="text-blue-500" />
            <span>متوسط الأوردرات يومياً</span>
          </div>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {avgOrdersPerDay} <span className="text-xs font-bold text-zinc-400">طلب/يوم</span>
          </p>
          <p className="text-[11px] font-bold text-zinc-400 mt-1">
            بإجمالي {itemsSoldCount} قطعة مباعة
          </p>
        </div>

        {/* Basket Size & Max Order */}
        <div className="bg-zinc-50/90 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-black mb-1.5">
            <Receipt size={13} className="text-emerald-500" />
            <span>متوسط حجم الفاتورة</span>
          </div>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {avgItemsPerOrder} <span className="text-xs font-bold text-zinc-400">صنف/طلب</span>
          </p>
          <p className="text-[11px] font-bold text-zinc-400 mt-1">
            أكبر فاتورة: {maxOrderValue.toFixed(0)} ج.م
          </p>
        </div>

        {/* Peak Hour */}
        <div className="bg-zinc-50/90 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-black mb-1.5">
            <Clock size={13} className="text-purple-500" />
            <span>ساعة الذروة</span>
          </div>
          <p className="text-2xl font-black text-purple-600 dark:text-purple-400">
            {peakHour ? peakHour.label : '---'}
          </p>
          <p className="text-[11px] font-bold text-zinc-400 mt-1">
            {peakHour ? `${peakHour.ordersCount} طلب (${Number(peakHour.netRevenue || 0).toFixed(0)} ج.م)` : 'لا توجد بيانات بعد'}
          </p>
        </div>

        {/* Best Day */}
        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-fomo-orange/10 to-amber-500/5 p-4 rounded-2xl border border-fomo-orange/25">
          <div className="flex items-center gap-1.5 text-fomo-orange text-[11px] font-black mb-1.5">
            <Trophy size={13} />
            <span>أقوى يوم مبيعات</span>
          </div>
          <p className="text-sm font-black text-zinc-900 dark:text-white truncate">
            {bestDay ? bestDay.label : '---'}
          </p>
          <p className="text-[11px] font-black text-fomo-orange mt-1">
            {bestDay ? `${bestDay.ordersCount} طلب • ${Number(bestDay.netRevenue || 0).toFixed(0)} ج.م` : 'لا توجد بيانات بعد'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrdersInsightsCards;
