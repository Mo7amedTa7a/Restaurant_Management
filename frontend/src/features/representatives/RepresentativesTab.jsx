import { useState, useEffect, useCallback } from 'react';
import { Users, Plus, Trash2, Phone } from 'lucide-react';
import api from '../../services/api';
import { useAlert } from '../../context/AlertContext';
import Modal from '../../components/ui/Modal';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import RepBillsModal from './RepBillsModal';
import BillFormModal from './BillFormModal';

const RepresentativesTab = ({ searchTerm }) => {
  const { showAlert } = useAlert();
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAddRepOpen, setIsAddRepOpen] = useState(false);
  const [newRep, setNewRep] = useState({ name: '', phone: '' });

  const [selectedRep, setSelectedRep] = useState(null);
  const [repBills, setRepBills] = useState([]);

  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [editingBillId, setEditingBillId] = useState(null);
  const [billItems, setBillItems] = useState([]);
  const [billNotes, setBillNotes] = useState('');

  const fetchReps = useCallback(async () => {
    try {
      const res = await api.get('/representatives');
      setReps(res.data || []);
    } catch (err) {
      console.error('Failed to load reps:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchReps();
    })();
    return () => {
      mounted = false;
    };
  }, [fetchReps]);

  const fetchRepBills = async (repId) => {
    try {
      const res = await api.get(`/representatives/${repId}/bills`);
      setRepBills(res.data || []);
    } catch (err) {
      console.error('Failed to load rep bills:', err);
    }
  };

  const handleAddRep = async (e) => {
    e.preventDefault();
    try {
      await api.post('/representatives', newRep);
      showAlert('تم إضافة المندوب بنجاح', 'success');
      setNewRep({ name: '', phone: '' });
      setIsAddRepOpen(false);
      fetchReps();
    } catch {
      showAlert('فشل في إضافة المندوب', 'error');
    }
  };

  const handleDeleteRep = (e, rep) => {
    e.stopPropagation();
    showAlert(`حذف المندوب "${rep.name}" وجميع فواتيره بالكامل؟`, 'confirm', async () => {
      try {
        await api.delete(`/representatives/${rep.id}`);
        showAlert('تم حذف المندوب بنجاح', 'success');
        if (selectedRep?.id === rep.id) setSelectedRep(null);
        fetchReps();
      } catch {
        showAlert('فشل في حذف المندوب', 'error');
      }
    });
  };

  const handleSaveBill = async () => {
    if (billItems.length === 0) return showAlert('السلة فارغة', 'error');
    const total = billItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    try {
      if (editingBillId) {
        await api.put(`/representatives/bills/${editingBillId}`, {
          items: billItems,
          total_amount: total,
          notes: billNotes,
        });
        showAlert('تم تعديل الفاتورة بنجاح', 'success');
      } else {
        await api.post('/representatives/bills', {
          representative_id: selectedRep.id,
          items: billItems,
          total_amount: total,
          notes: billNotes,
        });
        showAlert('تم حفظ فاتورة المندوب بنجاح', 'success');
      }
      setBillItems([]);
      setBillNotes('');
      setEditingBillId(null);
      setIsBillModalOpen(false);
      fetchRepBills(selectedRep.id);
    } catch {
      showAlert(editingBillId ? 'فشل في تعديل الفاتورة' : 'فشل في حفظ الفاتورة', 'error');
    }
  };

  const handleDeleteBill = (billId) => {
    showAlert('هل أنت متأكد من حذف هذه الفاتورة بالكامل؟', 'confirm', async () => {
      try {
        await api.delete(`/representatives/bills/${billId}`);
        showAlert('تم حذف الفاتورة', 'success');
        fetchRepBills(selectedRep.id);
      } catch {
        showAlert('فشل في حذف الفاتورة', 'error');
      }
    });
  };

  const handleMarkPaid = async (billId) => {
    try {
      await api.put(`/representatives/bills/${billId}/status`, { status: 'paid' });
      showAlert('تم تأكيد التحصيل بنجاح', 'success');
      fetchRepBills(selectedRep.id);
    } catch {
      showAlert('فشل في التحديث', 'error');
    }
  };

  if (loading) return <LoadingState label="جاري تحميل المناديب..." />;

  const filteredReps = reps.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.phone || '').includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-fomo-card-bg p-6 rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06] shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="bg-fomo-orange/10 p-3 rounded-2xl text-fomo-orange">
            <Users size={22} />
          </div>
          <div>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white">إدارة المناديب والفواتير</h3>
            <p className="text-xs font-bold text-zinc-400 mt-0.5 tabular-nums">
              إجمالي المناديب المسجلين: {reps.length}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsAddRepOpen(true)}
          className="flex items-center justify-center gap-2 bg-gradient-to-l from-fomo-orange to-fomo-amber hover:brightness-105 text-white px-5 py-2.5 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 cursor-pointer"
        >
          <Plus size={18} /> إضافة مندوب جديد
        </button>
      </div>

      {filteredReps.length === 0 ? (
        <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] border border-zinc-200/70 dark:border-white/[0.06]">
          <EmptyState icon={<Users size={26} />} title="لا يوجد مناديب مطابقون" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReps.map((rep) => (
            <div
              key={rep.id}
              onClick={() => {
                setSelectedRep(rep);
                fetchRepBills(rep.id);
              }}
              className="bg-white dark:bg-fomo-card-bg p-5 rounded-[26px] border border-zinc-200/70 dark:border-white/[0.06] hover:border-fomo-orange/50 hover:shadow-md transition-all cursor-pointer group relative"
            >
              <button
                type="button"
                onClick={(e) => handleDeleteRep(e, rep)}
                className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 p-2 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                title="حذف المندوب"
              >
                <Trash2 size={17} />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-fomo-orange/10 rounded-2xl flex items-center justify-center text-fomo-orange text-xl font-black shrink-0">
                  {rep.name[0]}
                </div>
                <div className="min-w-0">
                  <h4 className="text-lg font-black text-zinc-900 dark:text-white truncate">{rep.name}</h4>
                  <p className="text-zinc-500 font-bold text-xs flex items-center gap-1.5 mt-0.5 tabular-nums">
                    <Phone size={12} /> {rep.phone || 'بدون رقم'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Rep Modal */}
      <Modal
        isOpen={isAddRepOpen}
        onClose={() => setIsAddRepOpen(false)}
        title="إضافة مندوب جديد"
        icon={<Users size={20} />}
        size="sm"
      >
        <form onSubmit={handleAddRep} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">اسم المندوب</label>
            <input
              required
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange"
              value={newRep.name}
              onChange={(e) => setNewRep({ ...newRep, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-black text-zinc-500 mb-1.5">رقم الهاتف</label>
            <input
              className="w-full bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] rounded-2xl py-3 px-4 text-sm font-bold outline-none focus:border-fomo-orange tabular-nums"
              value={newRep.phone}
              onChange={(e) => setNewRep({ ...newRep, phone: e.target.value })}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-l from-fomo-orange to-fomo-amber text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-fomo-orange/25 cursor-pointer"
          >
            إضافة المندوب
          </button>
        </form>
      </Modal>

      <RepBillsModal
        rep={selectedRep}
        bills={repBills}
        onClose={() => setSelectedRep(null)}
        onOpenNewBill={() => {
          setEditingBillId(null);
          setBillItems([]);
          setBillNotes('');
          setIsBillModalOpen(true);
        }}
        onEditBill={(bill) => {
          setEditingBillId(bill.id);
          setBillItems(
            (bill.items || []).map((i) => ({
              ...i,
              price: parseFloat(i.price),
              quantity: parseFloat(i.quantity),
            }))
          );
          setBillNotes(bill.notes || '');
          setIsBillModalOpen(true);
        }}
        onDeleteBill={handleDeleteBill}
        onMarkPaid={handleMarkPaid}
      />

      <BillFormModal
        isOpen={isBillModalOpen}
        editingBillId={editingBillId}
        repName={selectedRep?.name}
        billItems={billItems}
        billNotes={billNotes}
        onChangeItems={setBillItems}
        onChangeNotes={setBillNotes}
        onSave={handleSaveBill}
        onClose={() => setIsBillModalOpen(false)}
      />
    </div>
  );
};

export default RepresentativesTab;
