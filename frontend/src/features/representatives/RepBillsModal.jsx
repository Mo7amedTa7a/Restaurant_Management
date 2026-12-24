import { Edit2, Trash2, Plus, Receipt, CheckCircle2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';

const RepBillsModal = ({
  rep,
  bills,
  onClose,
  onOpenNewBill,
  onEditBill,
  onDeleteBill,
  onMarkPaid,
}) => (
  <Modal
    isOpen={Boolean(rep)}
    onClose={onClose}
    title={rep ? `فواتير المندوب: ${rep.name}` : ''}
    subtitle={rep?.phone || ''}
    icon={<Receipt size={20} />}
    size="4xl"
    headerActions={
      <button
        type="button"
        onClick={onOpenNewBill}
        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-black text-xs shadow-md cursor-pointer"
      >
        <Plus size={15} /> فاتورة جديدة
      </button>
    }
  >
    <div className="p-6 space-y-5">
      {bills.length === 0 ? (
        <EmptyState
          icon={<Receipt size={26} />}
          title="لا توجد فواتير مسجلة لهذا المندوب"
          subtitle="اضغط «فاتورة جديدة» لتسجيل أول عهدة أو فاتورة."
        />
      ) : (
        bills.map((bill) => {
          const isPaid = bill.status === 'paid';
          return (
            <div
              key={bill.id}
              className="bg-zinc-50/90 dark:bg-white/[0.03] p-5 rounded-3xl border border-zinc-200/70 dark:border-white/[0.06] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <p className="text-[11px] font-bold text-zinc-400">تاريخ الفاتورة</p>
                  <p className="font-black text-sm text-zinc-900 dark:text-white">
                    {new Date(bill.created_at).toLocaleString('ar-EG')}
                  </p>
                  {bill.notes && (
                    <div className="bg-fomo-orange/[0.06] border border-fomo-orange/20 p-3 rounded-2xl text-xs font-bold text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
                      <span className="text-fomo-orange font-black block mb-0.5">ملاحظات:</span>
                      {bill.notes}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditBill(bill)}
                      className="p-2 text-zinc-400 hover:text-blue-600 bg-white dark:bg-white/[0.05] rounded-xl border border-zinc-200/70 dark:border-white/[0.08] cursor-pointer"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBill(bill.id)}
                      className="p-2 text-zinc-400 hover:text-rose-600 bg-white dark:bg-white/[0.05] rounded-xl border border-zinc-200/70 dark:border-white/[0.08] cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <p className="text-xl font-black text-fomo-orange tabular-nums">
                    {Number(bill.total_amount).toFixed(2)} ج.م
                  </p>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black ${
                        isPaid
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {isPaid ? 'تم التحصيل' : 'معلق'}
                    </span>
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(bill.id)}
                        className="inline-flex items-center gap-1 text-xs font-black text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        <CheckCircle2 size={13} /> تأكيد التحصيل
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="border border-zinc-200/70 dark:border-white/[0.06] rounded-2xl overflow-hidden bg-white dark:bg-fomo-card-bg">
                <table className="w-full text-right text-xs md:text-sm">
                  <thead className="bg-zinc-50 dark:bg-white/[0.03] text-zinc-400 font-black">
                    <tr>
                      <th className="px-4 py-2.5">الصنف</th>
                      <th className="px-4 py-2.5 text-center">الكمية</th>
                      <th className="px-4 py-2.5 text-center">سعر الوحدة</th>
                      <th className="px-4 py-2.5 text-left">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
                    {(bill.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-bold text-zinc-900 dark:text-white">
                          {item.product_name}
                        </td>
                        <td className="px-4 py-2.5 text-center text-zinc-500 tabular-nums">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-center text-zinc-500 tabular-nums">
                          {Number(item.price).toFixed(2)}
                        </td>
                        <td className="px-4 py-2.5 text-left font-black text-zinc-900 dark:text-white tabular-nums">
                          {(Number(item.price) * Number(item.quantity)).toFixed(2)} ج.م
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}
    </div>
  </Modal>
);

export default RepBillsModal;
