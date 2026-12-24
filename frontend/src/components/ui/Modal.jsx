import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
};

/**
 * Unified RTL Modal with backdrop blur, sticky header, and Escape-to-close.
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  headerActions,
  size = 'lg',
  zIndex = 'z-[120]',
  children,
}) => {
  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndex} flex items-center justify-center p-3 md:p-4 bg-black/60 backdrop-blur-sm`}
      dir="rtl"
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-fomo-card-bg w-full ${SIZE_CLASSES[size] || SIZE_CLASSES.lg} rounded-[28px] shadow-2xl border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden max-h-[92vh] flex flex-col animate-fomo-scale`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || onClose) && (
          <div className="px-5 md:px-7 py-4 md:py-5 border-b border-zinc-100 dark:border-white/[0.06] flex items-center justify-between gap-3 shrink-0 bg-white/80 dark:bg-fomo-card-bg/90 backdrop-blur-md">
            <div className="flex items-center gap-3 min-w-0">
              {icon && (
                <div className="bg-fomo-orange/10 text-fomo-orange p-2.5 rounded-2xl shrink-0">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                {title && (
                  <h2 className="text-lg md:text-xl font-black text-zinc-900 dark:text-white truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-xs font-bold text-zinc-400 truncate mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {headerActions}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  aria-label="إغلاق"
                >
                  <X size={20} />
                </button>
              )}
            </div>
          </div>
        )}
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
