import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Loader2, Eye, EyeOff, Sparkles, ShieldCheck } from 'lucide-react';
import { login, clearAuthError } from '../store/slices/authSlice';
import logoImg from '../assets/logo/logo.png';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login({ username, password }));
    if (login.fulfilled.match(result)) {
      navigate('/');
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0b0b0f] text-white flex items-center justify-center p-4 relative overflow-hidden"
      dir="rtl"
    >
      {/* Subtle Ambient Ember Glow */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-[460px] h-[460px] rounded-full bg-fomo-orange/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-44 -left-40 w-[420px] h-[420px] rounded-full bg-amber-500/10 blur-[140px]" />

      <div className="w-full max-w-md relative z-10 animate-fomo-up">
        <div className="bg-[#14141a]/90 backdrop-blur-2xl rounded-[32px] p-8 md:p-10 border border-white/[0.08] shadow-2xl">
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 mx-auto mb-5 rounded-3xl bg-gradient-to-br from-fomo-orange/20 to-amber-500/5 border border-fomo-orange/25 flex items-center justify-center p-4 shadow-lg shadow-fomo-orange/15">
              <img src={logoImg} alt="FOMO Logo" className="max-w-full max-h-full object-contain" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fomo-orange/10 border border-fomo-orange/25 text-fomo-orange text-[11px] font-black mb-3">
              <Sparkles size={12} />
              <span>نظام إدارة نقاط البيع</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white">FOMO POS</h1>
            <p className="text-zinc-400 font-bold text-sm mt-1">دخول الكاشير للبدء في الشفت</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-2xl text-center font-bold text-sm">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-black text-zinc-400 mr-1">اسم المستخدم</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-fomo-orange" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pr-11 pl-4 py-3.5 bg-white/[0.04] border border-white/[0.08] rounded-2xl text-white placeholder-zinc-500 font-bold text-sm focus:border-fomo-orange focus:bg-white/[0.06] outline-none transition-all"
                  placeholder="أدخل اسم المستخدم"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-black text-zinc-400 mr-1">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-fomo-orange" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-11 pl-11 py-3.5 bg-white/[0.04] border border-white/[0.08] rounded-2xl text-white placeholder-zinc-500 font-bold text-sm focus:border-fomo-orange focus:bg-white/[0.06] outline-none transition-all"
                  placeholder="أدخل كلمة المرور"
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
              className="w-full py-4 mt-2 rounded-2xl font-black text-base text-white bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 shadow-xl shadow-fomo-orange/25 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'تسجيل الدخول'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
            <Link
              to="/admin/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/25 text-amber-400 font-black text-xs transition-all"
            >
              <ShieldCheck size={16} />
              <span>دخول الإدارة (الأدمن) للتحكم في الصلاحيات والأرباح</span>
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] font-bold text-zinc-600 mt-5">
          FOMO Fast Food • فرع أسيوط الجديدة
        </p>
      </div>
    </div>
  );
};

export default Login;
