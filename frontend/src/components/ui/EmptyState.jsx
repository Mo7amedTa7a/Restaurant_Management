const EmptyState = ({ icon, title, subtitle }) => (
  <div className="py-16 px-6 text-center flex flex-col items-center justify-center text-zinc-400">
    {icon && (
      <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-white/[0.04] flex items-center justify-center mb-3 text-zinc-400">
        {icon}
      </div>
    )}
    <p className="font-black text-zinc-600 dark:text-zinc-300 text-base">{title}</p>
    {subtitle && <p className="text-xs font-bold text-zinc-400 mt-1 max-w-sm">{subtitle}</p>}
  </div>
);

export default EmptyState;
