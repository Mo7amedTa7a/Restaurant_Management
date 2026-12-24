import { useState, useMemo } from 'react';
import { Contact, CheckCircle2, Layers, Download, FileSpreadsheet } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { useAlert } from '../../context/AlertContext';
import { getLocalDateString } from '../../utils/formatters';
import {
  buildVcfContent,
  buildGoogleCsvContent,
  splitIntoBatches,
  formatContactDisplayName,
  triggerFileDownload,
} from '../../utils/exportContacts';

const ExportContactsModal = ({
  isOpen,
  onClose,
  allContactsData,
  filteredContactsData,
  totalCustomersCount,
  filteredCustomersCount,
  searchTerm,
}) => {
  const { showAlert } = useAlert();
  const [contactPrefix, setContactPrefix] = useState('عميل فومو');
  const [batchSize, setBatchSize] = useState(0);
  const [exportOnlyFiltered, setExportOnlyFiltered] = useState(false);
  const [downloadedBatches, setDownloadedBatches] = useState({});

  const activeData =
    searchTerm.trim() && exportOnlyFiltered ? filteredContactsData : allContactsData;
  const { contacts: preparedContacts, stats: contactStats } = activeData;

  const exportBatches = useMemo(
    () => splitIntoBatches(preparedContacts, batchSize),
    [preparedContacts, batchSize]
  );

  const handleDownloadBatch = (batch, format = 'vcf') => {
    if (!batch || batch.items.length === 0) {
      showAlert('لا توجد أرقام هواتف صالحة للتصدير', 'error');
      return;
    }

    const isMulti = exportBatches.length > 1;
    const dateTag = getLocalDateString();
    const partSuffix = isMulti
      ? `-part${batch.index}-(${batch.start}-${batch.end})`
      : `-${batch.items.length}`;

    if (format === 'vcf') {
      const vcf = buildVcfContent(batch.items, {
        prefix: contactPrefix,
        startIndex: batch.start,
        org: 'FOMO',
      });
      triggerFileDownload(vcf, `fomo-customers${partSuffix}-${dateTag}.vcf`, 'text/vcard;charset=utf-8');
    } else {
      const csv = buildGoogleCsvContent(batch.items, {
        prefix: contactPrefix,
        startIndex: batch.start,
        groupName: contactPrefix.trim() || 'عملاء فومو',
      });
      triggerFileDownload(csv, `fomo-customers${partSuffix}-${dateTag}.csv`, 'text/csv;charset=utf-8');
    }

    setDownloadedBatches((prev) => ({ ...prev, [`${format}-${batch.index}`]: true }));

    if (!isMulti) {
      showAlert(
        format === 'vcf'
          ? `تم تحميل ملف جهات الاتصال (.vcf) بنجاح بعدد ${batch.items.length} عميل.`
          : `تم تحميل ملف Excel / Google CSV بنجاح بعدد ${batch.items.length} عميل.`,
        'success'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="تصدير جهات اتصال العملاء"
      subtitle="للاستيراد على الموبايل أو Google Contacts وعمل جروب واتساب"
      icon={<Contact size={20} />}
      size="xl"
    >
      <div className="p-6 space-y-5">
        {/* Stats summary */}
        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                جهات اتصال جاهزة للتصدير (بكود +2 بدون تكرار)
              </p>
              <p className="text-3xl font-black text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
                {contactStats.validCount} <span className="text-sm font-bold">رقم صالح</span>
              </p>
            </div>
            <CheckCircle2 size={34} className="text-emerald-500/60 shrink-0" />
          </div>

          {(contactStats.duplicateCount > 0 ||
            contactStats.noPhoneCount > 0 ||
            contactStats.invalidCount > 0) && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-emerald-500/20 text-xs font-bold">
              {contactStats.duplicateCount > 0 && (
                <span className="bg-white/80 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 px-2.5 py-1 rounded-lg">
                  تم إزالة {contactStats.duplicateCount} مكرر
                </span>
              )}
              {contactStats.noPhoneCount > 0 && (
                <span className="bg-white/80 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 px-2.5 py-1 rounded-lg">
                  {contactStats.noPhoneCount} بدون رقم
                </span>
              )}
              {contactStats.invalidCount > 0 && (
                <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg">
                  تم تخطي {contactStats.invalidCount} رقم غير مكتمل
                </span>
              )}
            </div>
          )}
        </div>

        {/* Search scope toggle */}
        {searchTerm.trim() !== '' && (
          <div className="flex items-center justify-between gap-3 bg-zinc-50 dark:bg-white/[0.03] p-3 rounded-2xl border border-zinc-200/70 dark:border-white/[0.06]">
            <span className="text-xs font-black text-zinc-600 dark:text-zinc-300">نطاق التصدير:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setExportOnlyFiltered(false);
                  setDownloadedBatches({});
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                  !exportOnlyFiltered ? 'bg-fomo-orange text-white' : 'bg-white dark:bg-zinc-900 text-zinc-500'
                }`}
              >
                كل العملاء ({totalCustomersCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOnlyFiltered(true);
                  setDownloadedBatches({});
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                  exportOnlyFiltered ? 'bg-fomo-orange text-white' : 'bg-white dark:bg-zinc-900 text-zinc-500'
                }`}
              >
                نتائج البحث ({filteredCustomersCount})
              </button>
            </div>
          </div>
        )}

        {/* Prefix input */}
        <div className="space-y-2">
          <label className="block text-xs font-black text-zinc-600 dark:text-zinc-300">
            الاسم الموحد (بادئة البحث في واتساب)
          </label>
          <input
            type="text"
            value={contactPrefix}
            onChange={(e) => setContactPrefix(e.target.value)}
            placeholder="مثال: عميل فومو"
            className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] font-bold text-sm text-zinc-900 dark:text-white outline-none focus:border-emerald-500"
          />
          {preparedContacts.length > 0 && (
            <p className="text-xs font-bold text-zinc-400">
              معاينة:{' '}
              <span className="text-zinc-700 dark:text-zinc-200">
                {formatContactDisplayName(preparedContacts[0], contactPrefix, 1)}
              </span>
              {' • '}
              <span dir="ltr" className="inline-block text-emerald-600 dark:text-emerald-400 tabular-nums">
                {preparedContacts[0].phone}
              </span>
            </p>
          )}
        </div>

        {/* Batch size selector */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-black text-zinc-600 dark:text-zinc-300">
            <Layers size={15} className="text-fomo-orange" />
            تقسيم الملفات (اختياري)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 0, label: 'ملف واحد للكل' },
              { value: 50, label: 'دفعات (50 عميل)' },
              { value: 100, label: 'دفعات (100 عميل)' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setBatchSize(opt.value);
                  setDownloadedBatches({});
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  batchSize === opt.value
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent'
                    : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-300 border-zinc-200/80 dark:border-white/[0.08]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Download Actions */}
        {preparedContacts.length === 0 ? (
          <div className="text-center py-6 text-zinc-400 font-bold bg-zinc-50 dark:bg-white/[0.03] rounded-2xl">
            لا توجد أرقام صالحة للتصدير
          </div>
        ) : exportBatches.length === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleDownloadBatch(exportBatches[0], 'vcf')}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-5 rounded-2xl font-black text-sm shadow-lg shadow-emerald-600/20 cursor-pointer"
            >
              <Download size={18} /> تحميل ملف VCF (للموبايل)
            </button>
            <button
              type="button"
              onClick={() => handleDownloadBatch(exportBatches[0], 'csv')}
              className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-zinc-800 dark:text-white py-3.5 px-5 rounded-2xl font-black text-sm cursor-pointer"
            >
              <FileSpreadsheet size={18} /> تصدير Excel / CSV
            </button>
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {exportBatches.map((batch) => {
              const vcfDone = downloadedBatches[`vcf-${batch.index}`];
              const csvDone = downloadedBatches[`csv-${batch.index}`];
              return (
                <div
                  key={batch.index}
                  className="flex items-center justify-between gap-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.06] rounded-2xl p-3"
                >
                  <div>
                    <p className="text-sm font-black text-zinc-900 dark:text-white">الدفعة {batch.index}</p>
                    <p className="text-xs font-bold text-zinc-400 tabular-nums">
                      من {batch.start} إلى {batch.end} ({batch.items.length} رقم)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadBatch(batch, 'vcf')}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
                        vcfDone ? 'bg-emerald-500/20 text-emerald-600' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {vcfDone ? <CheckCircle2 size={14} /> : <Download size={14} />} VCF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadBatch(batch, 'csv')}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black cursor-pointer ${
                        csvDone ? 'bg-blue-500/20 text-blue-600' : 'bg-zinc-200 dark:bg-white/[0.08] text-zinc-800 dark:text-white'
                      }`}
                    >
                      {csvDone ? <CheckCircle2 size={14} /> : <FileSpreadsheet size={14} />} CSV
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick 3-step guide */}
        <div className="bg-zinc-50 dark:bg-white/[0.03] rounded-2xl p-4 border border-zinc-100 dark:border-white/[0.05] space-y-1.5">
          <p className="text-xs font-black text-zinc-700 dark:text-zinc-200">
            طريقة عمل جروب الواتساب في 3 خطوات:
          </p>
          <ol className="text-xs font-bold text-zinc-500 dark:text-zinc-400 space-y-1 list-decimal list-inside">
            <li>حمّل ملف .vcf وابعته لموبايلك أو ارفعه على Google Contacts.</li>
            <li>افتح الملف واضغط استيراد / حفظ جهات الاتصال.</li>
            <li>
              افتح واتساب ← مجموعة جديدة ← ابحث بكلمة{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                «{contactPrefix.trim() || 'عميل فومو'}»
              </strong>{' '}
              وحددهم بسهولة.
            </li>
          </ol>
        </div>
      </div>
    </Modal>
  );
};

export default ExportContactsModal;
