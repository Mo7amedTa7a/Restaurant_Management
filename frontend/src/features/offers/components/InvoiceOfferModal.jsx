import { Percent } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const InvoiceOfferModal = ({ isOpen, editingOffer, form, onChangeForm, onSubmit, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={editingOffer ? 'تعديل عرض الخصم' : 'إضافة خصم / عرض فاتورة'}
    subtitle="يظهر كزر سريع للكاشير بمجرد تفعيله"
    icon={<Percent size={20} />}
    size="md"
  >
    <form onSubmit={onSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">
          اسم العرض (يظهر للكاشير وعلى الريسيت)
        </label>
        <input
          type="text"
          required
          placeholder="مثال: خصم ساندوتشين أو عرض الويك إند"
          value={form.title}
          onChange={(e) => onChangeForm({ ...form, title: e.target.value })}
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">نوع الخصم</label>
          <div className="grid grid-cols-2 gap-1 bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => onChangeForm({ ...form, discount_type: 'fixed' })}
              className={`py-2 rounded-xl text-xs font-black cursor-pointer ${
                form.discount_type === 'fixed' ? 'bg-fomo-orange text-white shadow-xs' : 'text-zinc-500'
              }`}
            >
              مبلغ (ج.م)
            </button>
            <button
              type="button"
              onClick={() => onChangeForm({ ...form, discount_type: 'percent' })}
              className={`py-2 rounded-xl text-xs font-black cursor-pointer ${
                form.discount_type === 'percent' ? 'bg-fomo-orange text-white shadow-xs' : 'text-zinc-500'
              }`}
            >
              نسبة (%)
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">
            {form.discount_type === 'fixed' ? 'قيمة الخصم (ج.م)' : 'نسبة الخصم (%)'}
          </label>
          <input
            type="number"
            required
            min="1"
            max={form.discount_type === 'percent' ? '100' : undefined}
            step="0.5"
            placeholder={form.discount_type === 'fixed' ? '20' : '25'}
            value={form.discount_value}
            onChange={(e) => onChangeForm({ ...form, discount_value: e.target.value })}
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">أقل عدد أصناف (اختياري)</label>
          <input
            type="number"
            min="0"
            placeholder="0 = بدون شرط"
            value={form.min_items}
            onChange={(e) => onChangeForm({ ...form, min_items: e.target.value })}
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">أقل قيمة فاتورة ج.م</label>
          <input
            type="number"
            min="0"
            placeholder="0 = بدون شرط"
            value={form.min_subtotal}
            onChange={(e) => onChangeForm({ ...form, min_subtotal: e.target.value })}
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 mb-1.5">وصف مختصر (اختياري)</label>
        <input
          type="text"
          placeholder="مثال: خصم 20 جنيه عند طلب ساندوتشين أو أكثر"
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
          تفعيل العرض وإظهاره للكاشير فوراً
        </span>
      </label>

      <button
        type="submit"
        className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-fomo-orange/25 transition-all active:scale-[0.98] cursor-pointer"
      >
        {editingOffer ? 'حفظ التعديلات' : 'إضافة الخصم'}
      </button>
    </form>
  </Modal>
);

export default InvoiceOfferModal;
