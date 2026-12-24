import { useState, useEffect, useMemo } from 'react';
import { Users, Cake, Phone, Gift, Contact } from 'lucide-react';
import api from '../../services/api';
import { calculateAge, buildWhatsAppUrl } from '../../utils/formatters';
import { prepareCustomerContacts } from '../../utils/exportContacts';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import ExportContactsModal from './ExportContactsModal';

const CustomersTab = ({ birthdays, searchTerm }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await api.get('/customers');
        if (mounted) setCustomers(res.data || []);
      } catch (err) {
        console.error('Failed to fetch customers:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.customer_name || '').toLowerCase().includes(q) ||
        (c.customer_phone || '').includes(q)
    );
  }, [customers, searchTerm]);

  const allContactsData = useMemo(() => prepareCustomerContacts(customers), [customers]);
  const filteredContactsData = useMemo(
    () => (searchTerm.trim() ? prepareCustomerContacts(filteredCustomers) : allContactsData),
    [filteredCustomers, searchTerm, allContactsData]
  );

  if (loading) return <LoadingState label="جاري تحميل قائمة العملاء..." />;

  return (
    <div className="space-y-6">
      {/* Birthdays Celebration Grid */}
      {birthdays.length > 0 && searchTerm === '' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {birthdays.map((b, idx) => {
            const age = calculateAge(b.customer_birthday);
            return (
              <div
                key={idx}
                className="bg-gradient-to-br from-fomo-orange to-orange-600 p-6 rounded-[28px] text-white shadow-xl shadow-fomo-orange/25 flex items-center gap-4 relative overflow-hidden"
              >
                <div className="absolute -left-4 -top-4 opacity-10 rotate-12 pointer-events-none">
                  <Cake size={110} />
                </div>
                <div className="bg-white/20 p-3.5 rounded-2xl backdrop-blur-md shrink-0">
                  <Cake size={28} />
                </div>
                <div className="relative z-10 flex-1 min-w-0">
                  <p className="text-[11px] font-bold opacity-85">عيد ميلاد اليوم!</p>
                  <h4 className="text-lg font-black truncate">{b.customer_name}</h4>
                  {b.customer_phone && (
                    <a
                      href={buildWhatsAppUrl(b.customer_phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold inline-flex items-center gap-1.5 hover:underline mt-1 tabular-nums"
                    >
                      <Phone size={13} /> {b.customer_phone}
                    </a>
                  )}
                  {age && (
                    <div className="mt-2.5 bg-white/15 px-3 py-2 rounded-xl backdrop-blur-md border border-white/15 inline-flex items-center gap-2 text-xs font-black">
                      <Gift size={14} /> خصم مقترح {age}% (أتم {age} عاماً)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Customer Directory */}
      <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] shadow-xs border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden">
        <div className="p-6 border-b border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-fomo-orange/10 p-3 rounded-2xl text-fomo-orange">
              <Users size={22} />
            </div>
            <div>
              <h3 className="text-xl font-black text-zinc-900 dark:text-white">قائمة العملاء</h3>
              <p className="text-xs font-bold text-zinc-400 mt-0.5 tabular-nums">
                إجمالي المسجلين: {customers.length} • أرقام صالحة بدون تكرار:{' '}
                {allContactsData.stats.validCount}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            disabled={customers.length === 0}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-2xl font-black text-xs md:text-sm shadow-lg shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
          >
            <Contact size={17} />
            <span>تصدير جهات الاتصال (VCF)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          {filteredCustomers.length === 0 ? (
            <EmptyState icon={<Users size={24} />} title="لا توجد نتائج للبحث" />
          ) : (
            <table className="w-full text-right min-w-[500px]">
              <thead className="bg-zinc-50/70 dark:bg-white/[0.03] text-zinc-400 text-xs font-black">
                <tr>
                  <th className="px-6 py-4">الاسم</th>
                  <th className="px-6 py-4">رقم الهاتف (واتساب)</th>
                  <th className="px-6 py-4">تاريخ الميلاد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
                {filteredCustomers.map((c, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-fomo-orange/[0.04] dark:hover:bg-fomo-orange/[0.07] transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-zinc-100 dark:bg-white/[0.06] rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-300 font-black text-sm">
                          {c.customer_name ? c.customer_name[0] : '?'}
                        </div>
                        <span className="font-black text-sm text-zinc-900 dark:text-white">
                          {c.customer_name || 'عميل غير مسجل'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-bold text-sm text-zinc-600 dark:text-zinc-300 tabular-nums">
                      {c.customer_phone ? (
                        <a
                          href={buildWhatsAppUrl(c.customer_phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors inline-flex items-center gap-2"
                        >
                          <Phone size={14} /> {c.customer_phone}
                        </a>
                      ) : (
                        '---'
                      )}
                    </td>
                    <td className="px-6 py-3.5 font-bold text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {c.customer_birthday || '---'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ExportContactsModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        allContactsData={allContactsData}
        filteredContactsData={filteredContactsData}
        totalCustomersCount={customers.length}
        filteredCustomersCount={filteredCustomers.length}
        searchTerm={searchTerm}
      />
    </div>
  );
};

export default CustomersTab;
