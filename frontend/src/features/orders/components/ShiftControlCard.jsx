import { Activity, Play, Square, CheckCircle2 } from 'lucide-react';
import Modal from '../../../components/ui/Modal';

const formatShiftDateLabel = (workingShift) => {
  if (!workingShift) return '---';
  if (workingShift.includes('T') || workingShift.includes('Z')) {
    return new Date(workingShift).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  const parts = workingShift.split('-');
  if (parts.length === 3) {
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  return workingShift;
};

const ShiftControlCard = ({
  workingShift,
  status,
  startTime,
  endTime,
  isStarting,
  isEnding,
  onStartShift,
  onRequestEndShift,
  isConfirmEndOpen,
  onCloseConfirmEnd,
  onConfirmEndShift,
  shiftSummary,
  isSummaryOpen,
  onCloseSummary,
  showAnalyticsHint = false,
}) => {
  const isActive = status === 'active';

  return (
    <>
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-5 md:p-7 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              className={`p-3.5 rounded-2xl shrink-0 ${
                isActive ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'
              }`}
            >
              <Activity size={26} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-lg md:text-xl font-black text-zinc-900 dark:text-white">
                  إدارة شفت العمل
                </h3>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-black border ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                  }`}
                >
                  {isActive ? 'شفت نشط حالياً' : 'الشفت مغلق'}
                </span>
              </div>

              <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs md:text-sm mt-1">
                {isActive ? 'بدأ الشفت الحالي: ' : 'أُغلق آخر شفت: '}
                <span className={`font-black ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                  {(isActive ? startTime : endTime)
                    ? new Date(isActive ? startTime : endTime).toLocaleString('ar-EG', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '---'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onStartShift}
              disabled={isActive || isStarting}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all cursor-pointer ${
                isActive
                  ? 'bg-zinc-100 dark:bg-white/[0.04] text-zinc-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 active:scale-95'
              }`}
            >
              <Play size={16} />
              {isStarting ? 'جاري البدء...' : 'بدء شفت جديد'}
            </button>

            <button
              type="button"
              onClick={onRequestEndShift}
              disabled={!isActive || isEnding}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all cursor-pointer ${
                !isActive
                  ? 'bg-zinc-100 dark:bg-white/[0.04] text-zinc-400 cursor-not-allowed'
                  : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20 active:scale-95'
              }`}
            >
              <Square size={16} />
              {isEnding ? 'جاري الإنهاء...' : 'إنهاء الشفت الحالي'}
            </button>
          </div>
        </div>
      </div>

      {/* Confirm End Shift Modal */}
      <Modal isOpen={isConfirmEndOpen} onClose={onCloseConfirmEnd} size="sm">
        <div className="p-7 text-center space-y-5">
          <div className="w-16 h-16 bg-rose-500/15 text-rose-500 rounded-3xl flex items-center justify-center mx-auto">
            <Square size={28} />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-zinc-900 dark:text-white">تأكيد إنهاء الشفت</h3>
            <p className="text-zinc-500 dark:text-zinc-400 font-bold text-sm">
              هل أنت متأكد من إغلاق شفت العمل الحالي؟
            </p>
            <p className="text-rose-500 font-bold text-xs">
              أي طلب جديد بعد الإغلاق سيفتح شفت عمل جديد تلقائياً.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCloseConfirmEnd}
              className="flex-1 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 py-3.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={onConfirmEndShift}
              disabled={isEnding}
              className="flex-[2] bg-rose-600 hover:bg-rose-700 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-rose-600/20 cursor-pointer"
            >
              {isEnding ? 'جاري الإغلاق...' : 'نعم، إغلاق الشفت'}
            </button>
          </div>
        </div>
      </Modal>

      {/* End Shift Summary Modal */}
      <Modal
        isOpen={Boolean(isSummaryOpen && shiftSummary)}
        onClose={onCloseSummary}
        title="ملخص الشفت المنتهي"
        icon={<CheckCircle2 size={20} />}
        size="sm"
      >
        {shiftSummary && (
          <div className="p-6 space-y-5">
            <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-2xl space-y-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-300">
              <p className="text-emerald-600 dark:text-emerald-400 font-black text-sm text-center mb-2">
                تم إغلاق الشفت بنجاح
              </p>
              <p>
                التاريخ:{' '}
                <span className="text-zinc-900 dark:text-white font-black">
                  {formatShiftDateLabel(workingShift)}
                </span>
              </p>
              <p>
                وقت البدء:{' '}
                <span className="text-emerald-600 dark:text-emerald-400 font-black">
                  {startTime
                    ? new Date(startTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
                    : '---'}
                </span>
              </p>
              <p>
                وقت الإغلاق:{' '}
                <span className="text-rose-500 font-black">
                  {endTime
                    ? new Date(endTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
                    : '---'}
                </span>
              </p>
            </div>

            <div className="bg-zinc-50 dark:bg-white/[0.04] p-4 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06] text-center tabular-nums">
              <p className="text-zinc-400 font-bold text-xs mb-1">إجمالي عدد طلبات الشفت</p>
              <p className="text-2xl font-black text-fomo-orange">{shiftSummary.totalOrders} طلب</p>
              {showAnalyticsHint && (
                <p className="text-[11px] font-bold text-zinc-400 mt-1">
                  لمراجعة الأرباح والمبيعات التفصيلية افتح صفحة «الأرباح والتحليلات»
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onCloseSummary}
              className="w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-3.5 rounded-2xl font-black text-sm cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ShiftControlCard;
