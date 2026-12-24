import { useState, useEffect, useCallback } from 'react';
import { Wallet, TrendingUp, Edit2, Calendar, Save, History, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';
import { getLocalDateString, formatArabicFullDate, formatArabicMonth } from '../../utils/formatters';
import LoadingState from '../../components/ui/LoadingState';

const PersonalHassalaTab = () => {
  const { showAlert } = useAlert();
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [todayRecord, setTodayRecord] = useState({
    date: getLocalDateString(),
    amount: 0,
    notes: '',
  });

  const fetchAll = useCallback(async () => {
    try {
      const [histRes, balRes, sumRes] = await Promise.all([
        api.get('/personal-hassala'),
        api.get('/personal-hassala/balance'),
        api.get('/personal-hassala/summary'),
      ]);
      setHistory(histRes.data || []);
      setTotalBalance(balRes.data.balance || 0);
      setSummary(sumRes.data || []);
    } catch (err) {
      console.error('Failed to fetch personal hassala:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecordForDate = useCallback(async (date) => {
    try {
      const res = await api.get(`/personal-hassala/today?date=${date}`);
      setTodayRecord(res.data);
    } catch {
      setTodayRecord({ date, amount: 0, notes: '' });
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchAll();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchAll]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchRecordForDate(todayRecord.date);
    })();
    return () => {
      mounted = false;
    };
  }, [todayRecord.date, fetchRecordForDate]);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.post('/personal-hassala', todayRecord);
      showAlert('تم حفظ مدخرات اليوم بنجاح', 'success');
      fetchAll();
    } catch {
      showAlert('فشل في الحفظ', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    showAlert('هل تريد مسح البيانات من النموذج الحالي؟', 'confirm', () => {
      setTodayRecord({ date: getLocalDateString(), amount: 0, notes: '' });
    });
  };

  const handleDelete = (date) => {
    showAlert('هل أنت متأكد من حذف السجل لهذا اليوم؟', 'confirm', async () => {
      try {
        await api.delete(`/personal-hassala?date=${date}`);
        showAlert('تم الحذف بنجاح', 'success');
        fetchAll();
      } catch {
        showAlert('فشل في الحذف', 'error');
      }
    });
  };

  if (loading && history.length === 0) return <LoadingState label="جاري تحميل حصالة التوفير..." />;

  return (
    <div className="space-y-6">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-7 rounded-[28px] text-white shadow-xl shadow-emerald-600/25 relative overflow-hidden">
          <div className="absolute -left-6 -bottom-6 opacity-10 rotate-12 pointer-events-none">
            <Wallet size={150} />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold opacity-85 mb-1">إجمالي مدخرات حصالة التوفير</p>
            <h2 className="text-4xl font-black tabular-nums">{Number(totalBalance).toFixed(2)} ج.م</h2>
            <div className="mt-5 inline-flex items-center gap-2 bg-white/20 px-3.5 py-1.5 rounded-xl backdrop-blur-md text-xs font-black">
              <TrendingUp size={15} /> رصيد تراكمي
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-fomo-card-bg p-7 rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1">توفير التاريخ المختار</p>
            <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {Number(todayRecord.amount || 0).toFixed(2)} ج.م
            </h3>
          </div>
          <div className="mt-5 bg-zinc-50 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
            <p className="text-[11px] font-bold text-zinc-400 mb-0.5">ملاحظات اليوم</p>
            <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
              {todayRecord.notes || 'لا توجد ملاحظات'}
            </p>
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden shadow-xs">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400">
              <Edit2 size={20} />
            </div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white">إضافة توفير</h3>
          </div>
          <div className="flex items-center gap-2 bg-zinc-50 dark:bg-white/[0.04] px-3.5 py-2 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <Calendar className="text-emerald-500" size={18} />
            <input
              type="date"
              className="bg-transparent font-black text-sm text-emerald-600 dark:text-emerald-400 outline-none cursor-pointer"
              value={todayRecord.date}
              onChange={(e) => setTodayRecord({ ...todayRecord, date: e.target.value })}
            />
          </div>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="bg-emerald-500/[0.07] p-5 rounded-2xl border border-emerald-500/20">
            <label className="block text-xs font-black text-emerald-700 dark:text-emerald-400 mb-2">
              المبلغ الذي تم توفيره اليوم (ج.م)
            </label>
            <input
              type="number"
              step="0.01"
              className="w-full bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-2xl py-3.5 px-5 font-black text-2xl text-emerald-600 outline-none focus:border-emerald-500 tabular-nums"
              placeholder="0.00"
              value={todayRecord.amount || ''}
              onChange={(e) => setTodayRecord({ ...todayRecord, amount: parseFloat(e.target.value) || 0 })}
            />
          </div>

          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">ملاحظات (اختياري)</label>
            <textarea
              rows="2"
              placeholder="مثال: توفير إضافي..."
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-emerald-500 resize-none"
              value={todayRecord.notes || ''}
              onChange={(e) => setTodayRecord({ ...todayRecord, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-2xl font-black text-sm md:text-base shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save size={18} /> {isSaving ? 'جاري الحفظ...' : 'حفظ التوفير'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-6 bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-300 rounded-2xl font-black text-xs cursor-pointer"
            >
              إعادة ضبط
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monthly Summary */}
        <div className="lg:col-span-1 bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden shadow-xs self-start">
          <div className="p-5 border-b border-zinc-100 dark:border-white/[0.06] flex items-center gap-2.5 bg-zinc-50/70 dark:bg-white/[0.02]">
            <Calendar size={18} className="text-emerald-500" />
            <h3 className="text-base font-black text-zinc-900 dark:text-white">ملخص الشهور</h3>
          </div>
          <div className="p-4 space-y-2.5 max-h-[420px] overflow-y-auto">
            {summary.map((s) => (
              <div
                key={s.month}
                className="bg-zinc-50 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05] flex justify-between items-center tabular-nums"
              >
                <span className="font-bold text-xs text-zinc-600 dark:text-zinc-300">
                  {formatArabicMonth(s.month)}
                </span>
                <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                  {Number(s.total).toFixed(2)} ج.م
                </span>
              </div>
            ))}
            {summary.length === 0 && (
              <p className="text-center text-zinc-400 font-bold text-xs py-10">لا توجد مدخرات سابقة</p>
            )}
          </div>
        </div>

        {/* Daily History */}
        <div className="lg:col-span-2 bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden shadow-xs">
          <div className="p-5 border-b border-zinc-100 dark:border-white/[0.06] flex items-center gap-2.5">
            <History size={18} className="text-zinc-400" />
            <h3 className="text-base font-black text-zinc-900 dark:text-white">سجل التوفير اليومي</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[480px]">
              <thead className="bg-zinc-50/70 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
                <tr>
                  <th className="px-5 py-3.5">التاريخ</th>
                  <th className="px-5 py-3.5">المبلغ</th>
                  <th className="px-5 py-3.5">ملاحظات</th>
                  <th className="px-5 py-3.5 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05] text-sm">
                {history.map((row) => (
                  <tr key={row.date} className="hover:bg-emerald-500/[0.03] transition-colors">
                    <td className="px-5 py-3.5 font-bold text-zinc-900 dark:text-white text-xs">
                      {formatArabicFullDate(row.date)}
                    </td>
                    <td className="px-5 py-3.5 font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                      +{Number(row.amount).toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-500 font-bold text-xs">{row.notes || '---'}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTodayRecord(row);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            showAlert('تم تحميل البيانات للتعديل', 'info');
                          }}
                          className="p-2 bg-blue-500/10 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all cursor-pointer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.date)}
                          className="p-2 bg-rose-500/10 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center text-zinc-400 font-bold">
                      لا توجد سجلات للتوفير
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalHassalaTab;
