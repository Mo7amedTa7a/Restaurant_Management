import { useState } from 'react';
import { Receipt, Plus } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { useAlert } from '../../context/AlertContext';

const BillFormModal = ({
  isOpen,
  editingBillId,
  repName,
  billItems,
  billNotes,
  onChangeItems,
  onChangeNotes,
  onSave,
  onClose,
}) => {
  const { showAlert } = useAlert();
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState('');

  const addItem = () => {
    const qtyNum = parseFloat(quantity);
    const priceNum = parseFloat(price);
    if (!productName.trim() || !(qtyNum > 0) || !(priceNum > 0)) {
      return showAlert('يرجى إدخال اسم المادة والكمية والسعر بشكل صحيح', 'error');
    }
    onChangeItems([...billItems, { product_name: productName.trim(), quantity: qtyNum, price: priceNum }]);
    setProductName('');
    setQuantity(1);
    setPrice('');
  };

  const updateItemQty = (index, nextQty) => {
    const updated = [...billItems];
    if (nextQty <= 0) updated.splice(index, 1);
    else updated[index] = { ...updated[index], quantity: nextQty };
    onChangeItems(updated);
  };

  const total = billItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBillId ? 'تعديل فاتورة المندوب' : `عمل عهدة للمندوب: ${repName || ''}`}
      icon={<Receipt size={20} />}
      size="2xl"
      zIndex="z-[160]"
    >
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">المادة / الصنف</label>
            <input
              type="text"
              placeholder="مثال: دقيق، زيت..."
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-xl py-2.5 px-3 text-sm font-bold outline-none focus:border-fomo-orange"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">الكمية / الوزن</label>
            <input
              type="number"
              step="0.01"
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-xl py-2.5 px-3 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">سعر الوحدة</label>
            <input
              type="number"
              step="0.01"
              placeholder="0"
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-xl py-2.5 px-3 text-sm font-black outline-none focus:border-fomo-orange tabular-nums"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={addItem}
            className="bg-fomo-orange hover:bg-fomo-orange-hover text-white py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-fomo-orange/20 cursor-pointer"
          >
            <Plus size={16} /> إضافة
          </button>
        </div>

        <div className="border border-zinc-200/70 dark:border-white/[0.06] rounded-2xl overflow-x-auto">
          <table className="w-full text-right text-xs md:text-sm min-w-[400px]">
            <thead className="bg-zinc-50 dark:bg-white/[0.03] text-zinc-400 font-black">
              <tr>
                <th className="px-4 py-3">الصنف</th>
                <th className="px-4 py-3 text-center">الكمية</th>
                <th className="px-4 py-3">السعر</th>
                <th className="px-4 py-3">الإجمالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
              {billItems.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">{item.product_name}</td>
                  <td className="px-4 py-3 text-center tabular-nums">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateItemQty(idx, item.quantity - 1)}
                        className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-rose-500 font-black cursor-pointer"
                      >
                        -
                      </button>
                      <span className="font-black">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateItemQty(idx, item.quantity + 1)}
                        className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-emerald-500 font-black cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 tabular-nums">{item.price.toFixed(2)}</td>
                  <td className="px-4 py-3 font-black tabular-nums">
                    {(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
              {billItems.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-4 py-8 text-center text-zinc-400 font-bold">
                    أضف أصناف الفاتورة من الأعلى
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center bg-fomo-orange/10 p-4 rounded-2xl border border-fomo-orange/20 tabular-nums">
          <span className="font-black text-zinc-700 dark:text-zinc-200 text-sm">إجمالي العهدة</span>
          <span className="text-xl font-black text-fomo-orange">{total.toFixed(2)} ج.م</span>
        </div>

        <div>
          <label className="block text-xs font-black text-zinc-500 mb-1.5">ملاحظات (اختياري)</label>
          <textarea
            rows="2"
            placeholder="أضف أي ملاحظات هنا..."
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-2.5 px-4 text-sm font-bold outline-none focus:border-fomo-orange resize-none"
            value={billNotes}
            onChange={(e) => onChangeNotes(e.target.value)}
          />
        </div>

        <button
          type="button"
          onClick={onSave}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-emerald-600/20 cursor-pointer"
        >
          {editingBillId ? 'حفظ التعديلات' : 'تأكيد وحفظ عهدة المندوب'}
        </button>
      </div>
    </Modal>
  );
};

export default BillFormModal;
