import { Clock, Calendar } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

const PeakTimesSection = ({ insights }) => {
  const hourly = insights?.hourlyPerformance || [];
  const weekdays = insights?.weekdayPerformance || [];
  const peakHour = insights?.peakHour;
  const busiestWeekday = insights?.busiestWeekday;

  const maxHourOrders = Math.max(1, ...hourly.map((h) => Number(h.ordersCount) || 0));
  const maxDayOrders = Math.max(1, ...weekdays.map((w) => Number(w.ordersCount) || 0));
  const hasWeekdayOrders = weekdays.some((w) => w.ordersCount > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Peak Hours */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-3">
            <div className="bg-purple-500/12 text-purple-600 dark:text-purple-400 p-2.5 rounded-2xl">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white">
                ساعات الذروة في اليوم
              </h3>
              <p className="text-xs font-bold text-zinc-400">
                أكثر ساعات فيها ضغط طلبات لتنظيم التحضير والعمالة
              </p>
            </div>
          </div>
          {peakHour && (
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-300 text-[11px] font-black shrink-0 tabular-nums">
              الذروة: {peakHour.label}
            </span>
          )}
        </div>

        {hourly.length === 0 ? (
          <EmptyState icon={<Clock size={22} />} title="لا توجد ساعات تشغيل مسجلة في هذه الفترة" />
        ) : (
          <div className="space-y-2.5 tabular-nums flex-1">
            {hourly.map((h) => {
              const isPeak = peakHour && h.hour === peakHour.hour;
              const widthPct = Math.max(8, Math.round((h.ordersCount / maxHourOrders) * 100));
              return (
                <div key={h.hour} className="flex items-center gap-3">
                  <span
                    className={`w-12 text-xs font-black shrink-0 ${
                      isPeak ? 'text-fomo-orange' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {h.label}
                  </span>
                  <div className="flex-1 h-7 rounded-xl bg-zinc-100 dark:bg-white/[0.04] overflow-hidden relative">
                    <div
                      className={`h-full rounded-xl transition-all duration-500 ${
                        isPeak
                          ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber'
                          : 'bg-purple-500/70 dark:bg-purple-500/60'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <div className="w-28 text-left shrink-0">
                    <span className="text-xs font-black text-zinc-900 dark:text-white">
                      {h.ordersCount} طلب
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 block">
                      {Number(h.netRevenue || 0).toFixed(0)} ج.م
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Weekday Performance (Sat -> Fri) */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/12 text-blue-600 dark:text-blue-400 p-2.5 rounded-2xl">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white">
                أداء أيام الأسبوع (السبت ← الجمعة)
              </h3>
              <p className="text-xs font-bold text-zinc-400">
                اعرف أي أيام الأسبوع فيها أعلى شغل لتجهيز خاماتك صح
              </p>
            </div>
          </div>
          {busiestWeekday && (
            <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-300 text-[11px] font-black shrink-0">
              الأقوى: {busiestWeekday.label}
            </span>
          )}
        </div>

        {!hasWeekdayOrders ? (
          <EmptyState icon={<Calendar size={22} />} title="لا توجد بيانات أيام أسبوع في هذه الفترة" />
        ) : (
          <div className="space-y-2.5 tabular-nums flex-1">
            {weekdays.map((day) => {
              const isBest = busiestWeekday && day.jsDay === busiestWeekday.jsDay && day.ordersCount > 0;
              const widthPct = day.ordersCount > 0 ? Math.max(8, Math.round((day.ordersCount / maxDayOrders) * 100)) : 0;
              return (
                <div key={day.jsDay} className="flex items-center gap-3">
                  <span
                    className={`w-16 text-xs font-black shrink-0 ${
                      isBest ? 'text-fomo-orange' : 'text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {day.label}
                  </span>
                  <div className="flex-1 h-7 rounded-xl bg-zinc-100 dark:bg-white/[0.04] overflow-hidden">
                    {widthPct > 0 && (
                      <div
                        className={`h-full rounded-xl transition-all duration-500 ${
                          isBest
                            ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber'
                            : 'bg-blue-500/75 dark:bg-blue-500/65'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    )}
                  </div>
                  <div className="w-28 text-left shrink-0">
                    <span className="text-xs font-black text-zinc-900 dark:text-white">
                      {day.ordersCount} طلب
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 block">
                      {Number(day.netRevenue || 0).toFixed(0)} ج.م
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PeakTimesSection;
