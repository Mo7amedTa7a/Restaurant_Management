import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, User, Lock, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { adminLogin, clearAuthError } from '../../store/slices/authSlice';
import logoImg from '../../assets/logo/logo.png';

const AdminLoginPage = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(adminLogin({ username, password }));
    if (adminLogin.fulfilled.match(result)) {
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div
      className="min-h-screen bg-[#09090d] text-white flex items-center justify-center p-4 relative overflow-hidden"
      dir="rtl"
    >
      {/* Distinct Admin Ambient Glow */}
      <div className="pointer-events-none absolute -top-44 -right-44 w-[500px] h-[500px] rounded-full bg-amber-500/20 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-44 -left-44 w-[460px] h-[460px] rounded-full bg-purple-600/15 blur-[150px]" />

      <div className="w-full max-w-md relative z-10 animate-fomo-up">
        <div className="bg-[#14141c]/95 backdrop-blur-2xl rounded-[32px] p-8 md:p-10 border border-amber-500/20 shadow-2xl">
          {/* Admin Header */}
          <div className="text-center mb-8">
            <div className="relative w-24 h-24 mx-auto mb-5">
              <div className="w-full h-full rounded-3xl bg-gradient-to-br from-amber-500/25 via-fomo-orange/15 to-purple-600/15 border border-amber-500/35 flex items-center justify-center p-4 shadow-lg shadow-amber-500/15">
                <img src={logoImg} alt="FOMO" className="max-w-full max-h-full object-contain" />
              </div>
              <div className="absolute -bottom-2 -left-2 w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-500 to-fomo-orange text-white flex items-center justify-center shadow-lg border-2 border-[#14141c]">
                <ShieldCheck size={18} />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[11px] font-black mb-3">
              <ShieldCheck size={13} />
              <span>بوابة الإدارة العليا • الأدمن فقط</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              تسجيل دخول الأدمن
            </h1>
            <p className="text-zinc-400 font-bold text-xs md:text-sm mt-1">
              التحكم في الصلاحيات وإظهار/إخفاء الشاشات للكاشير ومراجعة الأرباح
            </p>
          </div>

          {user?.role === 'cashier' && (
            <div className="mb-5 bg-amber-500/10 border border-amber-500/25 text-amber-200 px-4 py-3 rounded-2xl text-xs font-bold text-center">
              أنت متصل حالياً بحساب الكاشير (<span className="font-black text-white">{user.username}</span>). سجّل بحساب الأدمن للتبديل فوراً.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-2xl text-center font-bold text-xs md:text-sm">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-black text-zinc-400 mr-1">اسم مستخدم الأدمن</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pr-11 pl-4 py-3.5 bg-white/[0.04] border border-white/[0.08] rounded-2xl text-white placeholder-zinc-500 font-bold text-sm focus:border-amber-500 focus:bg-white/[0.06] outline-none transition-all"
                  placeholder="admin"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-black text-zinc-400 mr-1">كلمة مرور الأدمن</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-11 pl-11 py-3.5 bg-white/[0.04] border border-white/[0.08] rounded-2xl text-white placeholder-zinc-500 font-bold text-sm focus:border-amber-500 focus:bg-white/[0.06] outline-none transition-all"
                  placeholder="أدخل كلمة مرور الأدمن"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 rounded-2xl font-black text-base text-white bg-gradient-to-l from-amber-500 to-fomo-orange hover:brightness-105 shadow-xl shadow-amber-500/25 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'دخول لوحة تحكم الأدمن'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-xs font-bold">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowRight size={15} />
              <span>صفحة دخول الكاشير</span>
            </Link>
            {user && (
              <Link
                to="/"
                className="text-fomo-orange hover:underline"
              >
                العودة لشاشة البيع
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
