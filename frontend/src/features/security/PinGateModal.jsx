import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Delete } from 'lucide-react';
import api from '../../services/api';

/**
 * 4-digit PIN gate supporting both touch/mouse keypad and physical keyboard input.
 */
const PinGateModal = ({
  userId,
  onSuccess,
  onCancel,
  cancelLabel = 'إلغاء',
  persistSession = true,
  title = 'منطقة محمية',
  subtitle = 'أدخل كود الحماية المكوّن من 4 أرقام للمتابعة',
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verifyPin = useCallback(
    async (code) => {
      if (code.length !== 4 || loading) return;
      setLoading(true);
      setError('');
      try {
        await api.post('/auth/verify-pin', { userId, pin: code });
        if (persistSession) {
          localStorage.setItem('fomo_pin_session', JSON.stringify({ timestamp: Date.now() }));
        }
        onSuccess();
      } catch {
        setError('كود الحماية غير صحيح');
        setPin('');
      } finally {
        setLoading(false);
      }
    },
    [userId, loading, persistSession, onSuccess]
  );

  const pushDigit = useCallback(
    (digit) => {
      if (loading) return;
      setError('');
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          setTimeout(() => verifyPin(next), 60);
        }
        return next;
      });
    },
    [loading, verifyPin]
  );

  const popDigit = useCallback(() => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        popDigit();
      } else if (e.key === 'Escape' && onCancel) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pushDigit, popDigit, onCancel]);

  return createPortal(
    <div
      className="fixed inset-0 bg-black/85 backdrop-blur-xl z-[220] flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="bg-white dark:bg-fomo-card-bg w-full max-w-sm rounded-[32px] p-8 text-center border border-zinc-200/80 dark:border-white/[0.08] shadow-2xl animate-fomo-scale">
        <div className="w-16 h-16 bg-fomo-orange/15 text-fomo-orange rounded-3xl flex items-center justify-center mx-auto mb-5">
          <Lock size={30} />
        </div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-1">{title}</h2>
        <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-6">{subtitle}</p>

        {/* PIN Dots */}
        <div className="flex justify-center gap-3.5 mb-6" dir="ltr">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                pin.length >= i
                  ? 'bg-fomo-orange border-fomo-orange scale-115 shadow-md shadow-fomo-orange/40'
                  : 'border-zinc-300 dark:border-zinc-700'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-rose-500 font-black text-xs mb-4 animate-pulse">{error}</p>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5" dir="ltr">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button
              key={n}
              type="button"
              disabled={loading}
              onClick={() => pushDigit(n)}
              className="h-15 bg-zinc-100/80 dark:bg-white/[0.05] hover:bg-fomo-orange hover:text-white text-zinc-900 dark:text-white rounded-2xl text-xl font-black transition-all active:scale-90 cursor-pointer tabular-nums"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin('')}
            className="h-15 text-rose-500 text-xs font-black hover:bg-rose-500/10 rounded-2xl transition-colors cursor-pointer"
          >
            مسح
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => pushDigit('0')}
            className="h-15 bg-zinc-100/80 dark:bg-white/[0.05] hover:bg-fomo-orange hover:text-white text-zinc-900 dark:text-white rounded-2xl text-xl font-black transition-all active:scale-90 cursor-pointer tabular-nums"
          >
            0
          </button>
          <button
            type="button"
            onClick={popDigit}
            className="h-15 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-2xl transition-colors cursor-pointer"
            aria-label="حذف رقم"
          >
            <Delete size={20} />
          </button>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-5 w-full py-2.5 rounded-xl text-xs font-black text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
        )}
      </div>
    </div>,
    document.body
  );
};

export default PinGateModal;
