import { Rocket, CheckCircle2, Flame, Package } from 'lucide-react';
import { formatArabicFullDate } from '../../../utils/formatters';

const CapitalRecoveryCard = ({ recovery, settings }) => {
  if (!recovery) return null;

  const isRecovered = recovery.remainingToRecover <= 0 && recovery.initialCapital > 0;
  const clampedPct = Math.min(100, Math.max(0, recovery.recoveryPct));

  return (
    <div className="bg-gradient-to-br from-[#14141a] via-[#1a1512] to-[#23160c] dark:from-[#16161d] dark:via-[#1c1510] dark:to-[#27170b] text-white rounded-[28px] p-6 md:p-7 border border-fomo-orange/25 shadow-xl relative overflow-hidden">
      <div className="pointer-events-none absolute -left-12 -top-12 w-56 h-56 rounded-full bg-fomo-orange/15 blur-3xl" />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-fomo-orange/20 border border-fomo-orange/30 text-fomo-orange flex items-center justify-center shrink-0">
              {isRecovered ? <CheckCircle2 size={24} /> : <Rocket size={24} />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg md:text-xl font-black">
                  متابعة استرداد خامات البداية التشغيلية
                </h2>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-fomo-orange/20 text-fomo-orange border border-fomo-orange/30">
                  منذ {formatArabicFullDate(recovery.startDate)}
                </span>
              </div>
              <p className="text-xs font-bold text-zinc-400 mt-0.5">
                معادلة الصنف: مكسب {settings.profitPerItem} ج.م • هالك وزيت وتغليف {settings.overheadPerItem} ج.م • الباقي تكلفة خامات الصنف
              </p>
            </div>
          </div>

          <div className="text-right md:text-left tabular-nums shrink-0">
            <p className="text-[11px] font-bold text-zinc-400">رأس مال الخامات المبدئي</p>
            <p className="text-2xl font-black text-fomo-orange">
              {Number(recovery.initialCapital).toLocaleString('en-US')} ج.م
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-black tabular-nums">
            <span className="text-zinc-300">
              {isRecovered
                ? `تم استرداد رأس المال بالكامل + فائض ربح ${recovery.surplusAfterRecovery.toFixed(2)} ج.م`
                : `المتبقي لاسترداد رأس المال: ${recovery.remainingToRecover.toFixed(2)} ج.م`}
            </span>
            <span className={isRecovered ? 'text-emerald-400' : 'text-fomo-orange'}>
              {recovery.recoveryPct.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isRecovered
                  ? 'bg-gradient-to-l from-emerald-400 to-emerald-500'
                  : 'bg-gradient-to-l from-fomo-orange to-fomo-amber'
              }`}
              style={{ width: `${clampedPct}%` }}
            />
          </div>
        </div>

        {/* Cumulative Snapshot Pills */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1 tabular-nums">
          <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-3.5">
            <p className="text-[11px] font-bold text-zinc-400">إجمالي صافي المكسب التراكمي</p>
            <p
              className={`text-lg font-black mt-0.5 ${
                recovery.cumulativeNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {recovery.cumulativeNetProfit.toFixed(2)} ج.م
            </p>
          </div>

          <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-3.5">
            <p className="text-[11px] font-bold text-zinc-400">إجمالي الإيرادات منذ البداية</p>
            <p className="text-lg font-black text-white mt-0.5">
              {recovery.cumulativeNetRevenue.toFixed(2)} ج.م
            </p>
          </div>

          <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-3.5">
            <p className="text-[11px] font-bold text-zinc-400 flex items-center gap-1">
              <Package size={12} className="text-blue-400" /> خامات مستهلكة (لإعادة الشراء)
            </p>
            <p className="text-lg font-black text-blue-300 mt-0.5">
              {recovery.cumulativeIngredientsCost.toFixed(2)} ج.م
            </p>
          </div>

          <div className="bg-white/[0.05] border border-white/[0.07] rounded-2xl p-3.5">
            <p className="text-[11px] font-bold text-zinc-400 flex items-center gap-1">
              <Flame size={12} className="text-amber-400" /> مخصص هالك وزيت وتغليف
            </p>
            <p className="text-lg font-black text-amber-300 mt-0.5">
              {recovery.cumulativeOverheadCost.toFixed(2)} ج.م
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapitalRecoveryCard;
