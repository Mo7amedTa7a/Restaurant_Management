import { Eye, EyeOff } from 'lucide-react';

const VisibilityToggleCard = ({
  title,
  subtitle,
  icon,
  items,
  permissions,
  disabled = false,
  disabledNote = '',
  savingKey,
  onToggle,
}) => (
  <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-5 md:p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-fomo-orange/12 text-fomo-orange flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white">{title}</h3>
          <p className="text-xs font-bold text-zinc-400">{subtitle}</p>
        </div>
      </div>
      <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-300 tabular-nums shrink-0">
        {items.filter((i) => permissions[i.key]).length} / {items.length} ظاهر
      </span>
    </div>

    {disabled && disabledNote && (
      <div className="bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 px-4 py-2.5 rounded-2xl text-xs font-bold">
        {disabledNote}
      </div>
    )}

    <div className={`space-y-2.5 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      {items.map((item) => {
        const isOn = Boolean(permissions[item.key]);
        const isSaving = savingKey === item.key;
        const ItemIcon = item.icon;

        return (
          <div
            key={item.key}
            className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
              isOn
                ? 'bg-emerald-500/[0.06] border-emerald-500/25'
                : 'bg-zinc-50/70 dark:bg-white/[0.02] border-zinc-200/60 dark:border-white/[0.05]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isOn
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-zinc-200/70 dark:bg-white/[0.06] text-zinc-400'
                }`}
              >
                <ItemIcon size={17} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-black text-sm text-zinc-900 dark:text-white">{item.label}</p>
                  {item.sensitive && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
                      حساس / مالي
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-bold text-zinc-400 truncate">{item.description}</p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isOn}
              disabled={isSaving}
              onClick={() => onToggle(item.key, !isOn)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-black text-xs transition-all shrink-0 cursor-pointer border ${
                isOn
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-sm shadow-emerald-600/25'
                  : 'bg-zinc-200/80 dark:bg-white/[0.06] hover:bg-zinc-300 dark:hover:bg-white/[0.12] text-zinc-600 dark:text-zinc-300 border-transparent'
              }`}
            >
              {isOn ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{isOn ? 'ظاهر' : 'مخفي'}</span>
            </button>
          </div>
        );
      })}
    </div>
  </div>
);

export default VisibilityToggleCard;
