import { Printer } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const PrintConfirmModal = ({ isOpen, isPrinting, onRetryPrint, onSaveOrder, onClose }) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm" zIndex="z-[160]">
    <div className="p-7 text-center space-y-5">
      <div className="w-16 h-16 bg-fomo-orange/15 text-fomo-orange rounded-3xl flex items-center justify-center mx-auto">
        <Printer size={30} />
      </div>
      <div className="space-y-1.5">
        <h3 className="text-xl font-black text-zinc-900 dark:text-white">تأكيد طباعة الإيصال</h3>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm font-bold leading-relaxed">
          تعذّر الإرسال التلقائي للطابعة. يمكنك إعادة المحاولة أو حفظ الطلب في قاعدة البيانات مباشرة.
        </p>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onRetryPrint}
          disabled={isPrinting}
          className="w-full bg-fomo-orange hover:bg-fomo-orange-hover text-white font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-fomo-orange/25 cursor-pointer"
        >
          <Printer size={18} /> إعادة الطباعة الآن
        </button>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onSaveOrder}
            disabled={isPrinting}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-2xl text-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isPrinting ? 'جاري الحفظ...' : 'حفظ الطلب بدون طباعة'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 font-black py-3 rounded-2xl text-sm cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  </Modal>
);

export default PrintConfirmModal;
