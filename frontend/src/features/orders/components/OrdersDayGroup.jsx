import { Calendar, Package } from 'lucide-react';
import { formatOrderTime } from '../../../utils/formatters';

const OrdersDayGroup = ({ day, onSelectOrder, canEditOrder = false }) => (
  <div className="bg-white dark:bg-fomo-card-bg rounded-[28px] shadow-xs border border-zinc-200/70 dark:border-white/[0.06] overflow-hidden">
    <div className="bg-zinc-50/90 dark:bg-white/[0.03] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-white/[0.06]">
      <div className="flex items-center gap-3.5">
        <div className="bg-fomo-orange/15 text-fomo-orange p-2.5 rounded-2xl shrink-0">
          <Calendar size={20} />
        </div>
        <div>
          <h3 className="text-base md:text-lg font-black text-zinc-900 dark:text-white">
            {day.dateStr}
          </h3>
          <p className="text-zinc-500 font-bold text-xs">
            {canEditOrder
              ? 'اضغط على أي طلب لعرض التفاصيل أو التعديل أو إعادة الطباعة'
              : 'اضغط على أي طلب لعرض التفاصيل أو إعادة الطباعة'}
          </p>
        </div>
      </div>

      <div className="bg-fomo-orange/10 px-4 py-2 rounded-2xl border border-fomo-orange/20 inline-flex items-center gap-2 self-start sm:self-auto tabular-nums">
        <Package size={15} className="text-fomo-orange" />
        <span className="text-sm font-black text-fomo-orange">{day.orders.length} طلبات</span>
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-right min-w-[540px]">
        <thead className="bg-zinc-50/40 dark:bg-white/[0.01] text-zinc-400 text-xs font-black">
          <tr>
            <th className="px-6 py-3.5">رقم الطلب</th>
            <th className="px-6 py-3.5">العميل</th>
            <th className="px-6 py-3.5">الوقت</th>
            <th className="px-6 py-3.5">الكاشير</th>
            <th className="px-6 py-3.5">الأصناف / العروض</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.05]">
          {day.orders.map((order) => {
            const totalItems = (order.items || []).reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
            const hasGift = (order.items || []).some((i) => Boolean(i.is_gift) || Number(i.price) === 0);
            return (
              <tr
                key={order.id}
                onClick={() => onSelectOrder(order)}
                className="hover:bg-fomo-orange/[0.04] dark:hover:bg-fomo-orange/[0.08] transition-colors cursor-pointer"
              >
                <td className="px-6 py-3.5 font-black text-zinc-900 dark:text-white tabular-nums text-sm">
                  #ORD-{order.id}
                </td>
                <td className="px-6 py-3.5 text-zinc-600 dark:text-zinc-300 font-bold text-sm">
                  {order.customer_name || (
                    <span className="text-zinc-400 dark:text-zinc-600">عميل عام</span>
                  )}
                </td>
                <td className="px-6 py-3.5 text-zinc-500 dark:text-zinc-400 font-bold text-xs tabular-nums">
                  {formatOrderTime(order.created_at)}
                </td>
                <td className="px-6 py-3.5 text-zinc-500 dark:text-zinc-400 font-bold text-xs">
                  {order.cashier_name || 'admin'}
                </td>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 px-2.5 py-0.5 rounded-full tabular-nums">
                      {totalItems} صنف
                    </span>
                    {(order.discount_percent > 0 || order.discount_amount > 0) && (
                      <span className="text-[11px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                        {order.discount_label || 'خصم'}
                      </span>
                    )}
                    {hasGift && (
                      <span className="text-[11px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-full">
                        هدية
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

export default OrdersDayGroup;
