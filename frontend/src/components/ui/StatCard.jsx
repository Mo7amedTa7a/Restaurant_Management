/**
 * Refined KPI Stat Card with subtle hover elevation and tabular numbers.
 */
const StatCard = ({ icon, label, value, accent = 'orange', subtitle }) => {
  const accentStyles = {
    orange: 'bg-fomo-orange/10 text-fomo-orange ring-fomo-orange/15',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/15',
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/15',
    purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-purple-500/15',
  };

  return (
    <div className="bg-white dark:bg-fomo-card-bg p-5 md:p-6 rounded-3xl border border-zinc-200/70 dark:border-white/[0.06] shadow-xs hover:shadow-md transition-all flex items-center gap-4 group">
      <div className={`p-3.5 rounded-2xl ring-1 shrink-0 transition-transform group-hover:scale-105 ${accentStyles[accent] || accentStyles.orange}`}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 truncate">{label}</p>
        <p className="text-xl md:text-2xl font-black text-zinc-900 dark:text-white tabular-nums truncate mt-0.5">
          {value}
        </p>
        {subtitle && (
          <p className="text-[11px] font-bold text-zinc-400 truncate mt-0.5">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
