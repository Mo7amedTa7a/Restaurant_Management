import { useState, useEffect, useCallback } from 'react';
import { Users, UserPlus, KeyRound, Trash2, ShieldCheck, User, Check, X } from 'lucide-react';
import api from '../../../services/api';
import { useAlert } from '../../../context/AlertContext';

const CashierAccountsSection = ({ currentUserId }) => {
  const { showAlert } = useAlert();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({ full_name: '', username: '', password: '' });
  const [creating, setCreating] = useState(false);

  const [resetTargetId, setResetTargetId] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [savingReset, setSavingReset] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchUsers();
    })();
    return () => {
      active = false;
    };
  }, [fetchUsers]);

  const handleCreateCashier = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/auth/users', {
        ...newUser,
        role: 'cashier',
      });
      showAlert(`تم إنشاء حساب الكاشير (${newUser.username}) بنجاح`, 'success');
      setNewUser({ full_name: '', username: '', password: '' });
      setShowAddForm(false);
      fetchUsers();
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في إنشاء الحساب', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (userId) => {
    if (!resetPasswordVal || resetPasswordVal.length < 4) {
      return showAlert('كلمة المرور يجب أن تكون 4 أحرف على الأقل', 'error');
    }
    setSavingReset(true);
    try {
      await api.put(`/auth/users/${userId}/password`, { newPassword: resetPasswordVal });
      showAlert('تم تغيير كلمة المرور بنجاح', 'success');
      setResetTargetId(null);
      setResetPasswordVal('');
    } catch (err) {
      showAlert(err.response?.data?.error || 'فشل في تغيير كلمة المرور', 'error');
    } finally {
      setSavingReset(false);
    }
  };

  const handleDeleteUser = (u) => {
    showAlert(`هل أنت متأكد من حذف حساب "${u.username}"؟`, 'confirm', async () => {
      try {
        await api.delete(`/auth/users/${u.id}`);
        showAlert('تم حذف الحساب بنجاح', 'success');
        fetchUsers();
      } catch (err) {
        showAlert(err.response?.data?.error || 'فشل في حذف الحساب', 'error');
      }
    });
  };

  const hasDefaultCashier = users.some((u) => u.username === 'cashier');

  return (
    <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] p-5 md:p-6 border border-zinc-200/70 dark:border-white/[0.06] shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-500/12 text-blue-500 flex items-center justify-center shrink-0">
            <Users size={22} />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white">
              حسابات الكاشير والإدارة
            </h3>
            <p className="text-xs font-bold text-zinc-400">
              اعمل حساب خاص لكل كاشير وغيّر كلمة مروره في أي وقت بدون ما تشاركه حساب الأدمن
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white font-black text-xs shadow-md shadow-fomo-orange/25 cursor-pointer shrink-0"
        >
          <UserPlus size={16} />
          <span>إضافة حساب كاشير</span>
        </button>
      </div>

      {hasDefaultCashier && (
        <div className="bg-blue-500/[0.08] border border-blue-500/20 px-4 py-3 rounded-2xl text-xs font-bold text-blue-700 dark:text-blue-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            حساب الكاشير الجاهز: اسم المستخدم <code className="px-1.5 py-0.5 rounded bg-blue-500/15 font-black">cashier</code> • كلمة المرور الافتراضية <code className="px-1.5 py-0.5 rounded bg-blue-500/15 font-black">123456</code> (تقدر تغيّرها من الزر بالأسفل).
          </span>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreateCashier}
          className="bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl p-4 space-y-3 animate-fomo-up"
        >
          <p className="text-xs font-black text-zinc-700 dark:text-zinc-200">بيانات حساب الكاشير الجديد</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="اسم الموظف (مثلاً: أحمد كاشير)"
              value={newUser.full_name}
              onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none focus:border-fomo-orange"
            />
            <input
              type="text"
              required
              minLength={3}
              placeholder="اسم المستخدم (إنجليزي بدون مسافات)"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value.replace(/\s/g, '') })}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none focus:border-fomo-orange"
              dir="ltr"
            />
            <input
              type="password"
              required
              minLength={4}
              placeholder="كلمة المرور (4 أحرف فأكثر)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2.5 px-3.5 text-sm font-bold outline-none focus:border-fomo-orange"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-xl bg-zinc-200/70 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 font-black text-xs cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
            >
              {creating ? 'جاري الحفظ...' : 'إنشاء الحساب'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-xs font-bold text-zinc-400 text-center py-6">جاري تحميل الحسابات...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {users.map((u) => {
            const isAccountAdmin = u.role === 'admin';
            const isResetting = resetTargetId === u.id;

            return (
              <div
                key={u.id}
                className="p-4 rounded-2xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.06] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isAccountAdmin
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-fomo-orange/15 text-fomo-orange'
                      }`}
                    >
                      {isAccountAdmin ? <ShieldCheck size={19} /> : <User size={19} />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-black text-sm text-zinc-900 dark:text-white truncate">
                          {u.full_name || u.username}
                        </p>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            isAccountAdmin
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          {isAccountAdmin ? 'أدمن' : 'كاشير'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-400" dir="ltr">
                        @{u.username}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetId(isResetting ? null : u.id);
                        setResetPasswordVal('');
                      }}
                      className="p-2 rounded-xl bg-white dark:bg-white/[0.06] border border-zinc-200/70 dark:border-white/[0.08] text-zinc-500 hover:text-fomo-orange transition-colors cursor-pointer"
                      title="تغيير كلمة المرور"
                    >
                      <KeyRound size={15} />
                    </button>
                    {u.id !== currentUserId && !isAccountAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        className="p-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors cursor-pointer"
                        title="حذف الحساب"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {isResetting && (
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/70 dark:border-white/[0.06]">
                    <input
                      type="password"
                      placeholder="كلمة المرور الجديدة..."
                      value={resetPasswordVal}
                      onChange={(e) => setResetPasswordVal(e.target.value)}
                      className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2 px-3 text-xs font-bold outline-none focus:border-fomo-orange"
                    />
                    <button
                      type="button"
                      disabled={savingReset}
                      onClick={() => handleResetPassword(u.id)}
                      className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      title="حفظ"
                    >
                      <Check size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetTargetId(null)}
                      className="p-2 rounded-xl bg-zinc-200 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300 cursor-pointer"
                      title="إلغاء"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CashierAccountsSection;
