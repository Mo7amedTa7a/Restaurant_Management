import { Sparkles } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const ComboOfferModal = ({ isOpen, editingCombo, form, onChangeForm, onSubmit, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={editingCombo ? 'تعديل عرض الوجبة' : 'إضافة عرض وجبة / باقة'}
    subtitle="يظهر في تبويب «العروض» في شاشة الكاشير"
    icon={<Sparkles size={20} />}
    size="md"
  >
    <form onSubmit={onSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">اسم العرض</label>
        <input
          type="text"
          required
          placeholder="مثال: عرض ساندوتشين + واحد هدية"
          value={form.name}
          onChange={(e) => onChangeForm({ ...form, name: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">سعر العرض (ج.م)</label>
        <input
          type="number"
          required
          min="0"
          step="0.5"
          placeholder="110"
          value={form.price}
          onChange={(e) => onChangeForm({ ...form, price: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">مكونات / تفاصيل العرض (اختياري)</label>
        <input
          type="text"
          placeholder="مثال: 2 استربس + 1 بطاطس هدية"
          value={form.description}
          onChange={(e) => onChangeForm({ ...form, description: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
        />
      </div>

      <label className="flex items-center gap-3 bg-zinc-50 dark:bg-white/[0.04] p-3.5 rounded-2xl cursor-pointer">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => onChangeForm({ ...form, is_active: e.target.checked })}
          className="w-4 h-4 accent-fomo-orange"
        />
        <span className="text-sm font-black text-zinc-700 dark:text-zinc-200">
          إظهار العرض في تبويب «العروض» بالكاشير
        </span>
      </label>

      <button
        type="submit"
        className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-fomo-orange/25 transition-all active:scale-[0.98] cursor-pointer"
      >
        {editingCombo ? 'حفظ التعديلات' : 'إضافة عرض الوجبة'}
      </button>
    </form>
  </Modal>
);

export default ComboOfferModal;
