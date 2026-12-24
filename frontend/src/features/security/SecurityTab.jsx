import { useState } from 'react';
import { Lock, ShieldCheck, User as UserIcon } from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';

const SecurityTab = ({ user }) => {
  const { showAlert } = useAlert();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPin, setNewPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return showAlert('كلمات المرور غير متطابقة', 'error');
    if (newPassword.length < 6) return showAlert('كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');

    setIsLoading(true);
    try {
      await api.put('/auth/change-password', { userId: user.id, newPassword });
      showAlert('تم تغيير كلمة المرور بنجاح', 'success');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showAlert('فشل في تغيير كلمة المرور: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePinChange = async (e) => {
    e.preventDefault();
    if (newPin.length !== 4) return showAlert('كود الحماية يجب أن يتكون من 4 أرقام', 'error');

    setIsLoading(true);
    try {
      await api.put('/auth/change-pin', { userId: user.id, newPin });
      showAlert('تم تغيير كود الحماية بنجاح', 'success');
      setNewPin('');
    } catch {
      showAlert('فشل في تغيير كود الحماية', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
      {/* Password Card */}
      <div className="bg-white dark:bg-fomo-card-bg p-7 md:p-8 rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
        <div className="flex items-center gap-4 mb-7">
          <div className="bg-gradient-to-br from-fomo-orange to-fomo-amber text-white p-3.5 rounded-2xl shadow-lg shadow-fomo-orange/25">
            <Lock size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white">تغيير كلمة المرور</h3>
            <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs mt-0.5">
              تحديث كلمة مرور الدخول للنظام
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="bg-zinc-50 dark:bg-white/[0.03] p-4 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <p className="text-[11px] font-bold text-zinc-400 mb-1">اسم المستخدم</p>
            <p className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
              <UserIcon size={16} className="text-fomo-orange" />
              {user?.username}
            </p>
          </div>

          <input
            type="password"
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3.5 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
            placeholder="كلمة المرور الجديدة"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type="password"
            className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3.5 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
            placeholder="تأكيد كلمة المرور"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 transition-all active:scale-[0.98] cursor-pointer"
          >
            حفظ كلمة المرور
          </button>
        </form>
      </div>

      {/* PIN Card */}
      <div className="bg-white dark:bg-fomo-card-bg p-7 md:p-8 rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-4 mb-7">
            <div className="bg-zinc-900 dark:bg-fomo-orange/15 text-white dark:text-fomo-orange p-3.5 rounded-2xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-zinc-900 dark:text-white">كود حماية الداشبورد</h3>
              <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs mt-0.5">
                كود PIN المكوّن من 4 أرقام لحماية لوحة التحكم وحذف الطلبات
              </p>
            </div>
          </div>

          <form onSubmit={handlePinChange} className="space-y-5">
            <div>
              <label className="block text-xs font-black text-zinc-500 mb-2">كود PIN جديد (4 أرقام)</label>
              <input
                type="text"
                maxLength={4}
                dir="ltr"
                className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-4 text-center text-3xl font-black tracking-[0.8em] text-fomo-orange outline-none focus:border-fomo-orange tabular-nums"
                placeholder="0000"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-3.5 rounded-2xl font-black text-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              تحديث كود الـ PIN
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SecurityTab;
