import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState({
    isOpen: false,
    message: '',
    type: 'success', // 'success' | 'error' | 'info' | 'confirm'
    onConfirm: null,
  });

  const showAlert = useCallback((message, type = 'success', onConfirm = null) => {
    setAlert({ isOpen: true, message, type, onConfirm });
  }, []);

  const closeAlert = useCallback(() => {
    setAlert((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const titleByType = {
    success: 'تمت العملية بنجاح',
    error: 'تنبيه خطأ',
    info: 'ملاحظة',
    confirm: 'تأكيد الإجراء',
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {alert.isOpen && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          dir="rtl"
          onClick={closeAlert}
        >
          <div
            className="bg-white dark:bg-fomo-card-bg w-full max-w-sm rounded-[28px] shadow-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden animate-fomo-scale"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-7 text-center">
              <div className="flex justify-center mb-5">
                {alert.type === 'success' && (
                  <div className="bg-emerald-500/15 p-4 rounded-2xl text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={42} />
                  </div>
                )}
                {alert.type === 'error' && (
                  <div className="bg-rose-500/15 p-4 rounded-2xl text-rose-600 dark:text-rose-400">
                    <AlertCircle size={42} />
                  </div>
                )}
                {(alert.type === 'confirm' || alert.type === 'info') && (
                  <div className="bg-fomo-orange/15 p-4 rounded-2xl text-fomo-orange">
                    <Info size={42} />
                  </div>
                )}
              </div>

              <h3 className="text-xl font-black text-zinc-900 dark:text-white mb-2">
                {titleByType[alert.type] || 'إشعار'}
              </h3>
              <p className="text-zinc-500 dark:text-zinc-400 font-bold text-sm leading-relaxed mb-7">
                {alert.message}
              </p>

              <div className="flex gap-3">
                {alert.type === 'confirm' ? (
                  <>
                    <button
                      type="button"
                      onClick={closeAlert}
                      className="flex-1 bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 py-3 rounded-2xl font-black text-sm transition-all active:scale-95 cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cb = alert.onConfirm;
                        closeAlert();
                        if (cb) cb();
                      }}
                      className="flex-1 bg-fomo-orange hover:bg-fomo-orange-hover text-white py-3 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 transition-all active:scale-95 cursor-pointer"
                    >
                      تأكيد
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={closeAlert}
                    className="w-full bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white py-3.5 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-lg cursor-pointer"
                  >
                    موافق
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAlert = () => useContext(AlertContext);
