import { Utensils } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const BREAD_OPTIONS = ['شامي', 'فينو', 'سوري'];

const BreadModal = ({ isOpen, product, onSelectBread, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={product?.name || 'اختر نوع الخبز'}
    subtitle="اختر نوع العيش المطلوب للساندوتش"
    icon={<Utensils size={20} />}
    size="sm"
    zIndex="z-[150]"
  >
    <div className="p-6 space-y-5 text-center">
      <div className="grid grid-cols-3 gap-3">
        {BREAD_OPTIONS.map((bread) => (
          <button
            key={bread}
            type="button"
            onClick={() => onSelectBread(bread)}
            className="bg-zinc-50 dark:bg-white/[0.04] border-2 border-zinc-200/70 dark:border-white/[0.06] hover:border-fomo-orange hover:bg-fomo-orange/5 p-5 rounded-2xl transition-all group flex flex-col items-center gap-3 cursor-pointer active:scale-95"
          >
            <div className="w-11 h-11 bg-fomo-orange/10 rounded-2xl flex items-center justify-center text-fomo-orange group-hover:scale-110 transition-transform">
              <Utensils size={20} />
            </div>
            <span className="font-black text-sm text-zinc-900 dark:text-white">{bread}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 rounded-xl text-xs font-black text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
      >
        إلغاء
      </button>
    </div>
  </Modal>
);

export default BreadModal;
