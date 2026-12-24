import { useState, useEffect, useCallback } from 'react';
import { BarChart3, SlidersHorizontal, Calendar, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import MainLayout from '../../layouts/MainLayout';
import { useAlert } from '../../context/AlertContext';
import { usePermissions } from '../../context/PermissionsContext';
import { getLocalDateString } from '../../utils/formatters';
import LoadingState from '../../components/ui/LoadingState';
import CapitalRecoveryCard from './components/CapitalRecoveryCard';
import FinancialBreakdownCards from './components/FinancialBreakdownCards';
import OrdersInsightsCards from './components/OrdersInsightsCards';
import ProfitTimelineChart from './components/ProfitTimelineChart';
import TopProductsPodium from './components/TopProductsPodium';
import PeakTimesSection from './components/PeakTimesSection';
import BusinessIntelligenceGrid from './components/BusinessIntelligenceGrid';
import ProductAnalyticsSection from './components/ProductAnalyticsSection';
import AnalyticsSettingsModal from './components/AnalyticsSettingsModal';

const PERIOD_OPTIONS = [
  { key: 'day', label: 'يومي' },
  { key: 'week', label: 'أسبوعي' },
  { key: 'month', label: 'شهري' },
  { key: 'year', label: 'سنوي' },
  { key: 'all', label: 'منذ الافتتاح' },
];

const AnalyticsPage = () => {
  const { showAlert } = useAlert();
  const { isAdmin } = usePermissions();

  const [period, setPeriod] = useState('all');
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateString());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fetchAnalytics = useCallback(
    async (targetPeriod = period, targetDate = selectedDate, silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await api.get(`/analytics/summary?period=${targetPeriod}&date=${targetDate}`);
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
        showAlert('تعذر تحميل بيانات الأرباح — تأكد من إعادة تشغيل سيرفر الباك إند', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [period, selectedDate, showAlert]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mounted) await fetchAnalytics(period, selectedDate, false);
    })();
    return () => {
      mounted = false;
    };
  }, [period, selectedDate, fetchAnalytics]);

  const handleSaveSettings = async (nextSettings) => {
    try {
      await api.put('/analytics/settings', nextSettings);
      showAlert('تم تحديث إعدادات الحسابات وإعادة الاحتساب بنجاح', 'success');
      fetchAnalytics(period, selectedDate, true);
    } catch {
      showAlert('فشل في حفظ الإعدادات', 'error');
    }
  };

  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-7 max-w-7xl mx-auto space-y-6 pb-12">
          {/* Page Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fomo-orange to-fomo-amber text-white flex items-center justify-center shadow-lg shadow-fomo-orange/25 shrink-0">
                <BarChart3 size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                  الأرباح وتحليلات المنتجات
                </h1>
                <p className="text-zinc-500 dark:text-zinc-400 font-bold text-xs md:text-sm mt-0.5">
                  {data?.period?.label || 'حساب دقيق للأرباح والتكاليف ورأس المال'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Period Switcher */}
              <div className="flex items-center gap-1 bg-white dark:bg-fomo-card-bg p-1 rounded-2xl border border-zinc-200/80 dark:border-white/[0.06] shadow-xs overflow-x-auto">
                {PERIOD_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPeriod(opt.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer ${
                      period === opt.key
                        ? 'bg-gradient-to-l from-fomo-orange to-fomo-amber text-white shadow-sm'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Reference Date Picker (for day/week/month/year) */}
              {period !== 'all' && (
                <div className="flex items-center gap-2 bg-white dark:bg-fomo-card-bg px-3 py-2 rounded-2xl border border-zinc-200/80 dark:border-white/[0.06] shadow-xs">
                  <Calendar size={15} className="text-fomo-orange" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent text-xs font-black text-zinc-800 dark:text-white outline-none cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => fetchAnalytics(period, selectedDate, true)}
                className="p-2.5 rounded-2xl bg-white dark:bg-fomo-card-bg border border-zinc-200/80 dark:border-white/[0.06] text-zinc-500 hover:text-fomo-orange transition-colors cursor-pointer"
                title="تحديث البيانات"
              >
                <RefreshCw size={17} className={refreshing ? 'animate-spin text-fomo-orange' : ''} />
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-black text-xs shadow-md cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <SlidersHorizontal size={15} />
                  <span>إعدادات المعادلة</span>
                </button>
              )}
            </div>
          </div>

          {loading || !data ? (
            <LoadingState label="جاري احتساب الأرباح وتحليل المنتجات..." />
          ) : (
            <div className="space-y-6 animate-fomo-up">
              <CapitalRecoveryCard recovery={data.capitalRecovery} settings={data.settings} />

              <FinancialBreakdownCards
                kpis={data.kpis}
                periodComparison={data.periodComparison}
                onQuickSelectPeriod={(pKey) => {
                  setSelectedDate(getLocalDateString());
                  setPeriod(pKey);
                }}
              />

              <OrdersInsightsCards kpis={data.kpis} insights={data.insights} />

              <ProfitTimelineChart timeline={data.timeline} periodLabel={data.period.label} />

              <TopProductsPodium products={data.products} />

              <PeakTimesSection insights={data.insights} />

              <BusinessIntelligenceGrid insights={data.insights} />

              <ProductAnalyticsSection products={data.products} categories={data.categories} />
            </div>
          )}
        </div>
      </div>

      <AnalyticsSettingsModal
        isOpen={isSettingsOpen}
        settings={data?.settings}
        onSave={handleSaveSettings}
        onClose={() => setIsSettingsOpen(false)}
      />
    </MainLayout>
  );
};

export default AnalyticsPage;
