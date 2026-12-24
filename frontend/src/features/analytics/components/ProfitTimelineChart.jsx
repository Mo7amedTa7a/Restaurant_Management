import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import EmptyState from '../../../components/ui/EmptyState';

const ProfitTimelineChart = ({ timeline = [], periodLabel }) => {
  const [mode, setMode] = useState('money'); // 'money' | 'orders'

  const maxMoney = Math.max(
    1,
    ...timeline.map((item) => Math.max(Number(item.netRevenue) || 0, Math.abs(Number(item.netProfit) || 0)))
  );
  const maxOrders = Math.max(1, ...timeline.map((item) => Number(item.ordersCount) || 0));

  return (
    <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-fomo-orange/10 text-fomo-orange p-2.5 rounded-2xl">
            <BarChart3 size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-zinc-900 dark:text-white">
              {mode === 'money' ? 'تطور المبيعات والأرباح' : 'تطور عدد الأوردرات'}
            </h3>
            <p className="text-xs font-bold text-zinc-400">{periodLabel}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Toggle */}
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => setMode('money')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mode === 'money'
                  ? 'bg-fomo-orange text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              المبيعات والأرباح
            </button>
            <button
              type="button"
              onClick={() => setMode('orders')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mode === 'orders'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              عدد الأوردرات
            </button>
          </div>

          {mode === 'money' ? (
            <div className="flex items-center gap-3 text-xs font-black">
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="w-3 h-3 rounded-sm bg-fomo-orange inline-block" />
                الإيرادات
              </span>
              <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
                <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                صافي المكسب
              </span>
            </div>
          ) : (
            <span className="flex items-center gap-1.5 text-xs font-black text-zinc-600 dark:text-zinc-300">
              <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
              عدد الطلبات
            </span>
          )}
        </div>
      </div>

      {timeline.length === 0 ? (
        <EmptyState
          icon={<BarChart3 size={24} />}
          title="لا توجد بيانات لعرض الرسم البياني في هذه الفترة"
          subtitle="ستظهر الأعمدة تلقائياً فور تسجيل الطلبات خلال الفترة المختارة."
        />
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex items-end gap-3 min-w-[420px] h-56 pt-6 px-2">
            {timeline.map((point) => {
              const revHeight = Math.round(((Number(point.netRevenue) || 0) / maxMoney) * 100);
              const profHeight = Math.round((Math.max(0, Number(point.netProfit) || 0) / maxMoney) * 100);
              const ordersHeight = Math.round(((Number(point.ordersCount) || 0) / maxOrders) * 100);
              const isLoss = Number(point.netProfit) < 0;

              return (
                <div
                  key={point.key}
                  className="flex-1 min-w-[48px] flex flex-col items-center h-full justify-end group relative"
                >
                  {/* Hover Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-2 z-20 bg-zinc-900 text-white text-[11px] font-bold px-3 py-2 rounded-xl shadow-xl whitespace-nowrap tabular-nums">
                    <p className="font-black text-fomo-orange mb-0.5">{point.label}</p>
                    <p className="text-blue-300 font-black">{point.ordersCount} طلب</p>
                    <p>إيراد: {Number(point.netRevenue).toFixed(0)} ج.م</p>
                    <p className={isLoss ? 'text-rose-400' : 'text-emerald-400'}>
                      مكسب: {Number(point.netProfit).toFixed(0)} ج.م
                    </p>
                  </div>

                  {mode === 'money' ? (
                    <div className="flex items-end justify-center gap-1.5 w-full h-40">
                      <div
                        className="w-3.5 md:w-4 rounded-t-lg bg-gradient-to-t from-fomo-orange to-fomo-amber transition-all duration-500"
                        style={{ height: `${point.netRevenue > 0 ? Math.max(6, revHeight) : 2}%` }}
                      />
                      <div
                        className={`w-3.5 md:w-4 rounded-t-lg transition-all duration-500 ${
                          isLoss
                            ? 'bg-rose-500'
                            : 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                        }`}
                        style={{
                          height: `${
                            point.netProfit !== 0
                              ? Math.max(6, isLoss ? Math.round((Math.abs(point.netProfit) / maxMoney) * 100) : profHeight)
                              : 2
                          }%`,
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-end w-full h-40">
                      {point.ordersCount > 0 && (
                        <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 mb-1 tabular-nums">
                          {point.ordersCount}
                        </span>
                      )}
                      <div
                        className="w-6 md:w-8 rounded-t-xl bg-gradient-to-t from-blue-600 to-sky-400 transition-all duration-500"
                        style={{ height: `${point.ordersCount > 0 ? Math.max(8, ordersHeight) : 2}%` }}
                      />
                    </div>
                  )}

                  <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mt-2 truncate max-w-full">
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfitTimelineChart;
