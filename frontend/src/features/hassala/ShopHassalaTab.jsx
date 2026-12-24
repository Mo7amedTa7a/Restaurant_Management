import { useState, useEffect, useCallback } from 'react';
import { Wallet, TrendingUp, Edit2, Calendar, Search, Plus, X, Save, History, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';
import { getLocalDateString, formatArabicFullDate } from '../../utils/formatters';
import LoadingState from '../../components/ui/LoadingState';

const ShopHassalaTab = () => {
  const { showAlert } = useAlert();
  const [history, setHistory] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [todayRecord, setTodayRecord] = useState({
    date: getLocalDateString(),
    amount_in: 0,
    amount_out: 0,
    notes: '',
    items_out: [],
  });
  const [newItemOut, setNewItemOut] = useState({ item_name: '', amount: '' });

  const fetchSummary = useCallback(async () => {
    try {
      const [histRes, balRes] = await Promise.all([api.get('/hassala'), api.get('/hassala/balance')]);
      setHistory(histRes.data || []);
      setTotalBalance(balRes.data.balance || 0);
    } catch (err) {
      console.error('Failed to fetch hassala:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecordForDate = useCallback(async (date) => {
    try {
      const res = await api.get(`/hassala/today?date=${date}`);
      setTodayRecord(res.data);
    } catch {
      setTodayRecord({ date, amount_in: 0, amount_out: 0, notes: '', items_out: [] });
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchSummary();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchSummary]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchRecordForDate(todayRecord.date);
    })();
    return () => {
      mounted = false;
    };
  }, [todayRecord.date, fetchRecordForDate]);

  const addItemOut = () => {
    const amount = parseFloat(newItemOut.amount);
    if (!newItemOut.item_name.trim() || !(amount > 0)) {
      return showAlert('يرجى إدخال اسم البند والمبلغ بشكل صحيح', 'error');
    }
    const updatedItems = [...(todayRecord.items_out || []), { item_name: newItemOut.item_name.trim(), amount }];
    const totalOut = updatedItems.reduce((sum, i) => sum + i.amount, 0);
    setTodayRecord({ ...todayRecord, items_out: updatedItems, amount_out: totalOut });
    setNewItemOut({ item_name: '', amount: '' });
  };

  const removeItemOut = (index) => {
    const updatedItems = [...(todayRecord.items_out || [])];
    updatedItems.splice(index, 1);
    const totalOut = updatedItems.reduce((sum, i) => sum + i.amount, 0);
    setTodayRecord({ ...todayRecord, items_out: updatedItems, amount_out: totalOut });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.post('/hassala', todayRecord);
      showAlert('تم حفظ سجل الحصالة بنجاح', 'success');
      fetchSummary();
    } catch {
      showAlert('فشل في حفظ السجل', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    showAlert('هل تريد مسح كافة البيانات من النموذج الحالي؟', 'confirm', () => {
      setTodayRecord({
        date: getLocalDateString(),
        amount_in: 0,
        amount_out: 0,
        notes: '',
        items_out: [],
      });
    });
  };

  const handleDelete = (date) => {
    showAlert('هل أنت متأكد من حذف هذا السجل؟', 'confirm', async () => {
      try {
        await api.delete(`/hassala?date=${date}`);
        showAlert('تم حذف السجل بنجاح', 'success');
        fetchSummary();
      } catch {
        showAlert('فشل في حذف السجل', 'error');
      }
    });
  };

  if (loading) return <LoadingState label="جاري تحميل بيانات حصالة المحل..." />;

  return (
    <div className="space-y-6">
      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-fomo-orange to-orange-600 p-7 rounded-[28px] text-white shadow-xl shadow-fomo-orange/25 relative overflow-hidden">
          <div className="absolute -left-6 -bottom-6 opacity-10 rotate-12 pointer-events-none">
            <Wallet size={150} />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold opacity-85 mb-1">إجمالي رصيد حصالة المحل</p>
            <h2 className="text-4xl font-black tabular-nums">{Number(totalBalance).toFixed(2)} ج.م</h2>
            <div className="mt-5 inline-flex items-center gap-2 bg-white/20 px-3.5 py-1.5 rounded-xl backdrop-blur-md text-xs font-black">
              <TrendingUp size={15} /> صافي الرصيد التراكمي
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-fomo-card-bg p-7 rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs mb-1">صافي حركة التاريخ المختار</p>
            <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {Number(todayRecord.amount_in || 0).toFixed(2)} ج.م
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-5 tabular-nums">
            <div className="bg-zinc-50 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
              <p className="text-[11px] font-bold text-zinc-400 mb-0.5">إجمالي الوارد</p>
              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                +{(Number(todayRecord.amount_in || 0) + Number(todayRecord.amount_out || 0)).toFixed(2)}
              </p>
            </div>
            <div className="bg-zinc-50 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-zinc-200/60 dark:border-white/[0.05]">
              <p className="text-[11px] font-bold text-zinc-400 mb-0.5">منصرف الحصالة</p>
              <p className="text-base font-black text-rose-500">
                -{Number(todayRecord.amount_out || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Entry Form */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden shadow-xs">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-fomo-orange/10 p-3 rounded-2xl text-fomo-orange">
              <Edit2 size={20} />
            </div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white">تسجيل حركة الحصالة</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 bg-zinc-50 dark:bg-white/[0.04] px-3.5 py-2 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <Calendar className="text-fomo-orange" size={18} />
            <input
              type="date"
              className="bg-transparent font-black text-sm text-fomo-orange outline-none cursor-pointer"
              value={todayRecord.date}
              onChange={(e) => setTodayRecord({ ...todayRecord, date: e.target.value })}
            />
            <button
              type="button"
              onClick={() => fetchRecordForDate(todayRecord.date)}
              className="px-3 py-1.5 bg-fomo-orange/10 text-fomo-orange rounded-xl hover:bg-fomo-orange hover:text-white transition-all flex items-center gap-1.5 text-xs font-black cursor-pointer"
            >
              <Search size={14} /> عرض
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          {/* Amount In */}
          <div className="bg-emerald-500/[0.07] p-5 rounded-2xl border border-emerald-500/20">
            <label className="block text-xs font-black text-emerald-700 dark:text-emerald-400 mb-2">
              صافي المبلغ الذي دخل الحصالة (ج.م)
            </label>
            <input
              type="number"
              step="0.01"
              className="w-full bg-white dark:bg-zinc-900 border border-emerald-500/30 rounded-2xl py-3.5 px-5 font-black text-2xl text-emerald-600 outline-none focus:border-emerald-500 tabular-nums"
              placeholder="0.00"
              value={todayRecord.amount_in || ''}
              onChange={(e) => setTodayRecord({ ...todayRecord, amount_in: parseFloat(e.target.value) || 0 })}
            />
          </div>

          {/* Money Out Items */}
          <div className="bg-rose-500/[0.06] p-5 rounded-2xl border border-rose-500/20 space-y-4">
            <label className="block text-xs font-black text-rose-600 dark:text-rose-400">
              المصروفات الخارجة من الحصالة
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                placeholder="اسم البند (مثال: كهرباء، مشتريات...)"
                className="sm:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2.5 px-4 text-sm font-bold outline-none focus:border-rose-400"
                value={newItemOut.item_name}
                onChange={(e) => setNewItemOut({ ...newItemOut, item_name: e.target.value })}
              />
              <input
                type="number"
                step="0.01"
                placeholder="المبلغ"
                className="sm:col-span-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] rounded-xl py-2.5 px-4 text-sm font-black text-rose-600 outline-none focus:border-rose-400 tabular-nums"
                value={newItemOut.amount}
                onChange={(e) => setNewItemOut({ ...newItemOut, amount: e.target.value })}
              />
              <button
                type="button"
                onClick={addItemOut}
                className="sm:col-span-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 py-2.5 cursor-pointer"
              >
                <Plus size={16} /> إضافة
              </button>
            </div>

            {(todayRecord.items_out || []).length > 0 && (
              <div className="space-y-2">
                {todayRecord.items_out.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-white/[0.06]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 bg-rose-500/10 rounded-lg flex items-center justify-center text-rose-500 text-xs font-black tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-sm text-zinc-800 dark:text-zinc-200">
                        {item.item_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-sm text-rose-500 tabular-nums">
                        {Number(item.amount).toFixed(2)} ج.م
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItemOut(idx)}
                        className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center px-4 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-black tabular-nums">
                  <span>إجمالي المنصرف</span>
                  <span>{Number(todayRecord.amount_out || 0).toFixed(2)} ج.م</span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">ملاحظات (اختياري)</label>
            <textarea
              rows="2"
              placeholder="اكتب أي تفاصيل هنا..."
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange resize-none"
              value={todayRecord.notes || ''}
              onChange={(e) => setTodayRecord({ ...todayRecord, notes: e.target.value })}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm md:text-base shadow-lg shadow-fomo-orange/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save size={18} /> {isSaving ? 'جاري الحفظ...' : 'حفظ بيانات اليوم'}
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

      {/* History Table */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden shadow-xs">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex items-center gap-3">
          <div className="bg-fomo-orange/10 p-2.5 rounded-xl text-fomo-orange">
            <History size={20} />
          </div>
          <h3 className="text-lg font-black text-zinc-900 dark:text-white">سجل الحصالة</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[760px]">
            <thead className="bg-zinc-50/70 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
              <tr>
                <th className="px-5 py-3.5">التاريخ</th>
                <th className="px-5 py-3.5">إجمالي الوارد</th>
                <th className="px-5 py-3.5">المنصرف (-)</th>
                <th className="px-5 py-3.5">تفاصيل المنصرف</th>
                <th className="px-5 py-3.5">صافي الحركة</th>
                <th className="px-5 py-3.5">ملاحظات</th>
                <th className="px-5 py-3.5 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05] text-sm">
              {history.map((row) => (
                <tr key={row.date} className="hover:bg-fomo-orange/[0.03] transition-colors">
                  <td className="px-5 py-3.5 font-black text-zinc-900 dark:text-white text-xs">
                    {formatArabicFullDate(row.date)}
                  </td>
                  <td className="px-5 py-3.5 font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +{(Number(row.amount_in) + Number(row.amount_out)).toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5 font-black text-rose-500 tabular-nums">
                    -{Number(row.amount_out).toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(row.items_out || []).length > 0 ? (
                        row.items_out.map((item, i) => (
                          <span
                            key={i}
                            className="bg-rose-500/10 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-lg text-[11px] font-bold"
                          >
                            {item.item_name}: {item.amount}
                          </span>
                        ))
                      ) : (
                        <span className="text-zinc-400">---</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {Number(row.amount_in).toFixed(2)} ج.م
                  </td>
                  <td className="px-5 py-3.5 text-zinc-500 font-bold text-xs">{row.notes || '---'}</td>
                  <td className="px-5 py-3.5 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTodayRecord(row);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          showAlert('تم تحميل السجل للتعديل', 'info');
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
                  <td colSpan="7" className="px-6 py-16 text-center text-zinc-400 font-bold">
                    لا توجد سجلات سابقة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShopHassalaTab;
