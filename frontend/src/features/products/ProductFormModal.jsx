import { Package } from 'lucide-react';
import Modal from '../../components/ui/Modal';

const ProductFormModal = ({
  isOpen,
  editingProduct,
  form,
  categories,
  onChangeForm,
  onSubmit,
  onClose,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={editingProduct ? 'تعديل منتج' : 'إضافة منتج جديد'}
    subtitle="أدخل اسم الصنف والسعر والقسم والمكونات"
    icon={<Package size={20} />}
    size="md"
  >
    <form onSubmit={onSubmit} className="p-6 space-y-4">
      <div>
        <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
          اسم المنتج
        </label>
        <input
          type="text"
          required
          placeholder="مثال: استربس موتزاريلا"
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all"
          value={form.name}
          onChange={(e) => onChangeForm({ ...form, name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
            السعر (ج.م)
          </label>
          <input
            type="number"
            step="0.5"
            required
            placeholder="0"
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-black outline-none focus:border-fomo-orange transition-all tabular-nums"
            value={form.price}
            onChange={(e) => onChangeForm({ ...form, price: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
            القسم
          </label>
          <select
            required
            className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all"
            value={form.category_id}
            onChange={(e) => onChangeForm({ ...form, category_id: e.target.value })}
          >
            <option value="">اختر القسم</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 mb-1.5">
          المكونات / الوصف (اختياري)
        </label>
        <input
          type="text"
          placeholder="مثال: فراخ، بطاطس، صوص رانش"
          className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange transition-all"
          value={form.description || ''}
          onChange={(e) => onChangeForm({ ...form, description: e.target.value })}
        />
      </div>

      <button
        type="submit"
        className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm md:text-base shadow-xl shadow-fomo-orange/25 transition-all active:scale-[0.98] cursor-pointer"
      >
        {editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج الآن'}
      </button>
    </form>
  </Modal>
);

export default ProductFormModal;
