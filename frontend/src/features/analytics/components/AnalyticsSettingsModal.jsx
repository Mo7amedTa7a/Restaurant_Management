import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const AnalyticsSettingsForm = ({ settings, onSave, onClose }) => {
  const [form, setForm] = useState({
    startDate: settings?.startDate || '2026-12-19',
    initialCapital: settings?.initialCapital ?? 15000,
    profitPerItem: settings?.profitPerItem ?? 20,
    overheadPerItem: settings?.overheadPerItem ?? 10,
    smallItemMarginPct: settings?.smallItemMarginPct ?? 30,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        startDate: form.startDate,
        initialCapital: Number(form.initialCapital),
        profitPerItem: Number(form.profitPerItem),
        overheadPerItem: Number(form.overheadPerItem),
        smallItemMarginPct: Number(form.smallItemMarginPct),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">
          تاريخ بداية التشغيل الجديد (يُستبعد ما قبله من التحليلات)
        </label>
        <input
          type="date"
          required
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">
          رأس مال الخامات التشغيلية في البداية (ج.م)
        </label>
        <input
          type="number"
          min="0"
          step="100"
          required
          value={form.initialCapital}
          onChange={(e) => setForm({ ...form, initialCapital: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">
            المكسب الثابت للوجبة (ج.م)
          </label>
          <input
            type="number"
            min="0"
            step="0.5"
            required
            value={form.profitPerItem}
            onChange={(e) => setForm({ ...form, profitPerItem: e.target.value })}
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">
            الهالك والزيت والتغليف (ج.م)
          </label>
          <input
            type="number"
            min="0"
            step="0.5"
            required
            value={form.overheadPerItem}
            onChange={(e) => setForm({ ...form, overheadPerItem: e.target.value })}
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">
          هامش ربح المشروبات والصوصات والإضافات الصغيرة (%)
        </label>
        <input
          type="number"
          min="0"
          max="95"
          required
          value={form.smallItemMarginPct}
          onChange={(e) => setForm({ ...form, smallItemMarginPct: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
        />
        <p className="text-[11px] font-bold text-zinc-400 mt-1">
          تُطبق تلقائياً على المشروبات والصوصات والإضافات (التي سعرها أقل من {Number(form.profitPerItem) + Number(form.overheadPerItem)} ج.م).
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 cursor-pointer"
      >
        {saving ? 'جاري الحفظ...' : 'حفظ وإعادة الحساب'}
      </button>
    </form>
  );
};

const AnalyticsSettingsModal = ({ isOpen, settings, onSave, onClose }) => {
  const settingsKey = settings
    ? `${settings.startDate}-${settings.initialCapital}-${settings.profitPerItem}-${settings.overheadPerItem}-${settings.smallItemMarginPct}`
    : 'default';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إعدادات معادلة الأرباح والتكاليف"
      subtitle="يمكنك تعديل أي رقم في أي وقت لإعادة احتساب التقارير فوراً"
      icon={<SlidersHorizontal size={20} />}
      size="md"
    >
      {isOpen && (
        <AnalyticsSettingsForm
          key={settingsKey}
          settings={settings}
          onSave={onSave}
          onClose={onClose}
        />
      )}
    </Modal>
  );
};

export default AnalyticsSettingsModal;
