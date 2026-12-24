const express = require('express');
const router = express.Router();
const db = require('../db');
const { getLocalDateString } = require('../utils/date');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
const { loadCashierPermissions } = require('./permissions');

function requireAnalyticsAccess(req, res, next) {
  if (String(req.user?.role || '').toLowerCase() === 'admin') return next();
  const perms = loadCashierPermissions();
  if (perms.showAnalytics) return next();
  return res.status(403).json({ error: 'غير مصرح لك بعرض الأرباح والتحليلات' });
}

const SETTING_DEFAULTS = {
  analytics_start_date: '2026-12-19',
  analytics_initial_capital: 15000,
  analytics_profit_per_item: 20,
  analytics_overhead_per_item: 10,
  analytics_small_item_margin_pct: 30,
};

const SMALL_ITEM_CATEGORIES = new Set(['المشروبات', 'الإضافات', 'اضافات']);

// Egypt business week order: Saturday -> Friday (JS getDay(): 6, 0, 1, 2, 3, 4, 5)
const EGYPT_WEEKDAYS = [
  { jsDay: 6, label: 'السبت' },
  { jsDay: 0, label: 'الأحد' },
  { jsDay: 1, label: 'الإثنين' },
  { jsDay: 2, label: 'الثلاثاء' },
  { jsDay: 3, label: 'الأربعاء' },
  { jsDay: 4, label: 'الخميس' },
  { jsDay: 5, label: 'الجمعة' },
];

const round2 = (num) => Number((Number(num) || 0).toFixed(2));

function formatHourAr(hour24) {
  const h = ((hour24 % 24) + 24) % 24;
  if (h === 0) return '12 ص';
  if (h < 12) return `${h} ص`;
  if (h === 12) return '12 م';
  return `${h - 12} م`;
}

function loadAnalyticsSettings() {
  const rows = db.prepare("SELECT key, value FROM settings WHERE key LIKE 'analytics_%'").all();
  const map = {};
  rows.forEach((r) => {
    map[r.key] = r.value;
  });

  return {
    startDate: map.analytics_start_date || SETTING_DEFAULTS.analytics_start_date,
    initialCapital: Math.max(0, Number(map.analytics_initial_capital ?? SETTING_DEFAULTS.analytics_initial_capital) || 0),
    profitPerItem: Math.max(0, Number(map.analytics_profit_per_item ?? SETTING_DEFAULTS.analytics_profit_per_item) || 0),
    overheadPerItem: Math.max(0, Number(map.analytics_overhead_per_item ?? SETTING_DEFAULTS.analytics_overhead_per_item) || 0),
    smallItemMarginPct: Math.min(95, Math.max(0, Number(map.analytics_small_item_margin_pct ?? SETTING_DEFAULTS.analytics_small_item_margin_pct) || 0)),
  };
}

function calculateUnitEconomics(item, settings) {
  const menuPrice = Number(item.product_price ?? item.price ?? 0);
  const categoryName = item.category_name || '';
  const description = item.product_description || '';
  const isSauceOrSmallAddon =
    SMALL_ITEM_CATEGORIES.has(categoryName) ||
    description === 'صوصات فرايز بوكس' ||
    description === 'إضافات فرايز بوكس';

  const fullRuleThreshold = settings.profitPerItem + settings.overheadPerItem;

  if (item.cost_price !== null && item.cost_price !== undefined && !Number.isNaN(Number(item.cost_price))) {
    const customTotalCost = Math.max(0, Number(item.cost_price));
    const overhead = isSauceOrSmallAddon ? 0 : Math.min(customTotalCost, settings.overheadPerItem);
    const ingredients = Math.max(0, customTotalCost - overhead);
    return {
      menuPrice,
      unitIngredientsCost: round2(ingredients),
      unitOverheadCost: round2(overhead),
      unitTotalCost: round2(ingredients + overhead),
      isMainMeal: !isSauceOrSmallAddon && menuPrice >= fullRuleThreshold,
    };
  }

  if (!isSauceOrSmallAddon && menuPrice >= fullRuleThreshold) {
    const unitOverheadCost = settings.overheadPerItem;
    const unitIngredientsCost = Math.max(0, menuPrice - settings.profitPerItem - settings.overheadPerItem);
    return {
      menuPrice,
      unitIngredientsCost: round2(unitIngredientsCost),
      unitOverheadCost: round2(unitOverheadCost),
      unitTotalCost: round2(unitIngredientsCost + unitOverheadCost),
      isMainMeal: true,
    };
  }

  const costRatio = 1 - settings.smallItemMarginPct / 100;
  const unitIngredientsCost = round2(menuPrice * costRatio);
  return {
    menuPrice,
    unitIngredientsCost,
    unitOverheadCost: 0,
    unitTotalCost: unitIngredientsCost,
    isMainMeal: false,
  };
}

function parseLocalDateObj(createdAt) {
  if (!createdAt) return null;
  const iso = createdAt.includes('T') ? createdAt : `${createdAt.replace(' ', 'T')}Z`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toLocalYmd(createdAt) {
  const d = parseLocalDateObj(createdAt);
  if (!d) return String(createdAt || '').slice(0, 10);
  return getLocalDateString(d);
}

function resolvePeriodRange(period, refDateStr, startDate) {
  const ref = refDateStr && /^\d{4}-\d{2}-\d{2}$/.test(refDateStr) ? refDateStr : getLocalDateString();
  const [y, m, d] = ref.split('-').map(Number);
  const refDate = new Date(y, m - 1, d);

  if (period === 'day') {
    return {
      key: 'day',
      fromDate: ref,
      toDate: ref,
      label: refDate.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    };
  }

  if (period === 'week') {
    const daysSinceSaturday = (refDate.getDay() + 1) % 7;
    const sat = new Date(refDate);
    sat.setDate(refDate.getDate() - daysSinceSaturday);
    const fri = new Date(sat);
    fri.setDate(sat.getDate() + 6);
    const fromDate = getLocalDateString(sat);
    const toDate = getLocalDateString(fri);
    return {
      key: 'week',
      fromDate,
      toDate,
      label: `الأسبوع (${sat.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })} — ${fri.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })})`,
    };
  }

  if (period === 'month') {
    const first = new Date(y, m - 1, 1);
    const last = new Date(y, m, 0);
    return {
      key: 'month',
      fromDate: getLocalDateString(first),
      toDate: getLocalDateString(last),
      label: first.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }),
    };
  }

  if (period === 'year') {
    return {
      key: 'year',
      fromDate: `${y}-01-01`,
      toDate: `${y}-12-31`,
      label: `سنة ${y}`,
    };
  }

  const today = getLocalDateString();
  return {
    key: 'all',
    fromDate: startDate,
    toDate: today >= startDate ? today : startDate,
    label: `منذ بداية التشغيل (${startDate})`,
  };
}

function loadOrdersSinceStart(startDate) {
  const orders = db.prepare(`
    SELECT
      id, subtotal, discount_type, discount_percent, discount_amount, discount_label,
      total_amount, created_at, working_shift,
      customer_name, customer_phone
    FROM orders
    WHERE date(created_at) >= date(?, '-1 day')
    ORDER BY created_at ASC
  `).all(startDate);

  if (orders.length === 0) return [];

  const itemsStmt = db.prepare(`
    SELECT
      oi.id, oi.order_id, oi.product_id, oi.quantity, oi.price, oi.bread_type,
      COALESCE(oi.is_gift, 0) as is_gift,
      p.name as product_name,
      p.price as product_price,
      p.cost_price as cost_price,
      p.description as product_description,
      c.name as category_name
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE oi.order_id = ?
  `);

  const result = [];
  for (const order of orders) {
    const localDateObj = parseLocalDateObj(order.created_at);
    const localDate = localDateObj ? getLocalDateString(localDateObj) : toLocalYmd(order.created_at);
    if (localDate < startDate) continue;
    result.push({
      ...order,
      localDate,
      localHour: localDateObj ? localDateObj.getHours() : 12,
      localWeekday: localDateObj ? localDateObj.getDay() : 6,
      items: itemsStmt.all(order.id),
    });
  }
  return result;
}

function aggregateOrders(orders, settings, includeOperationalExtras = false) {
  let ordersCount = 0;
  let itemsSoldCount = 0;
  let giftsCount = 0;
  let discountedOrdersCount = 0;
  let maxOrderValue = 0;
  let grossSales = 0;
  let invoiceDiscounts = 0;
  let giftsValue = 0;
  let netRevenue = 0;
  let ingredientsCost = 0;
  let overheadCost = 0;

  const productMap = new Map();
  const categoryMap = new Map();
  const dayMap = new Map();
  const monthMap = new Map();
  const shiftSet = new Set();

  // Operational BI accumulators
  const hourMap = new Map();
  const weekdayMap = new Map(
    EGYPT_WEEKDAYS.map((w) => [
      w.jsDay,
      { jsDay: w.jsDay, label: w.label, ordersCount: 0, netRevenue: 0, netProfit: 0 },
    ])
  );
  const breadMap = new Map();
  const customerMap = new Map();

  for (const order of orders) {
    ordersCount += 1;
    if (order.working_shift) shiftSet.add(order.working_shift);
    else shiftSet.add(order.localDate);

    const orderNetRevenue = Number(order.total_amount) || 0;
    if (orderNetRevenue > maxOrderValue) maxOrderValue = orderNetRevenue;

    const itemsPaidSum = order.items.reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);
    const orderSubtotal =
      order.subtotal !== null && order.subtotal !== undefined && Number(order.subtotal) > 0
        ? Number(order.subtotal)
        : itemsPaidSum;
    const orderDiscount = Math.max(0, Number(order.discount_amount) || (orderSubtotal - orderNetRevenue));
    const discountRatio = orderSubtotal > 0 ? Math.min(1, orderNetRevenue / orderSubtotal) : 1;

    if (orderDiscount > 0 || Number(order.discount_percent) > 0) {
      discountedOrdersCount += 1;
    }

    netRevenue += orderNetRevenue;
    invoiceDiscounts += orderDiscount;

    let orderIngredients = 0;
    let orderOverhead = 0;

    for (const item of order.items) {
      const qty = Number(item.quantity) || 0;
      if (qty <= 0) continue;

      const isGift = Boolean(item.is_gift) || Number(item.price) === 0;
      const econ = calculateUnitEconomics(item, settings);

      const lineMenuValue = econ.menuPrice * qty;
      const linePaidBeforeOrderDiscount = isGift ? 0 : Number(item.price) * qty;
      const lineNetRevenue = isGift ? 0 : linePaidBeforeOrderDiscount * discountRatio;
      const lineIngredients = econ.unitIngredientsCost * qty;
      const lineOverhead = econ.unitOverheadCost * qty;
      const lineTotalCost = lineIngredients + lineOverhead;
      const lineNetProfit = lineNetRevenue - lineTotalCost;

      itemsSoldCount += qty;
      grossSales += lineMenuValue;
      if (isGift) {
        giftsCount += qty;
        giftsValue += lineMenuValue;
      }
      orderIngredients += lineIngredients;
      orderOverhead += lineOverhead;

      // Bread breakdown (سوري / فينو / شامي)
      if (includeOperationalExtras && item.bread_type) {
        const bKey = String(item.bread_type).trim();
        if (bKey) {
          breadMap.set(bKey, (breadMap.get(bKey) || 0) + qty);
        }
      }

      // Product breakdown
      const prodKey = item.product_id || item.product_name || 'unknown';
      const existingProd = productMap.get(prodKey) || {
        productId: item.product_id,
        name: item.product_name || 'صنف محذوف',
        categoryName: item.category_name || 'أخرى',
        unitPrice: econ.menuPrice,
        qtySold: 0,
        giftQty: 0,
        revenue: 0,
        ingredientsCost: 0,
        overheadCost: 0,
        totalCost: 0,
        netProfit: 0,
      };
      existingProd.qtySold += qty;
      if (isGift) existingProd.giftQty += qty;
      existingProd.revenue += lineNetRevenue;
      existingProd.ingredientsCost += lineIngredients;
      existingProd.overheadCost += lineOverhead;
      existingProd.totalCost += lineTotalCost;
      existingProd.netProfit += lineNetProfit;
      productMap.set(prodKey, existingProd);

      // Category breakdown
      const catKey = item.category_name || 'أخرى';
      const existingCat = categoryMap.get(catKey) || {
        name: catKey,
        qtySold: 0,
        revenue: 0,
        totalCost: 0,
        netProfit: 0,
      };
      existingCat.qtySold += qty;
      existingCat.revenue += lineNetRevenue;
      existingCat.totalCost += lineTotalCost;
      existingCat.netProfit += lineNetProfit;
      categoryMap.set(catKey, existingCat);
    }

    ingredientsCost += orderIngredients;
    overheadCost += orderOverhead;

    const orderCost = orderIngredients + orderOverhead;
    const orderProfit = orderNetRevenue - orderCost;

    // Daily timeline bucket
    const dayKey = order.localDate;
    const dayEntry = dayMap.get(dayKey) || {
      key: dayKey,
      ordersCount: 0,
      netRevenue: 0,
      ingredientsCost: 0,
      overheadCost: 0,
      totalCost: 0,
      netProfit: 0,
    };
    dayEntry.ordersCount += 1;
    dayEntry.netRevenue += orderNetRevenue;
    dayEntry.ingredientsCost += orderIngredients;
    dayEntry.overheadCost += orderOverhead;
    dayEntry.totalCost += orderCost;
    dayEntry.netProfit += orderProfit;
    dayMap.set(dayKey, dayEntry);

    // Monthly timeline bucket
    const monthKey = dayKey.slice(0, 7);
    const monthEntry = monthMap.get(monthKey) || {
      key: monthKey,
      ordersCount: 0,
      netRevenue: 0,
      totalCost: 0,
      netProfit: 0,
    };
    monthEntry.ordersCount += 1;
    monthEntry.netRevenue += orderNetRevenue;
    monthEntry.totalCost += orderCost;
    monthEntry.netProfit += orderProfit;
    monthMap.set(monthKey, monthEntry);

    if (includeOperationalExtras) {
      // Hourly breakdown
      const hKey = order.localHour;
      const hEntry = hourMap.get(hKey) || {
        hour: hKey,
        label: formatHourAr(hKey),
        ordersCount: 0,
        netRevenue: 0,
      };
      hEntry.ordersCount += 1;
      hEntry.netRevenue += orderNetRevenue;
      hourMap.set(hKey, hEntry);

      // Weekday breakdown
      const wEntry = weekdayMap.get(order.localWeekday);
      if (wEntry) {
        wEntry.ordersCount += 1;
        wEntry.netRevenue += orderNetRevenue;
        wEntry.netProfit += orderProfit;
      }

      // Named/phone customer tracking
      const cleanPhone = (order.customer_phone || '').trim();
      const cleanName = (order.customer_name || '').trim();
      if (cleanPhone || (cleanName && cleanName !== 'عميل عام')) {
        const cKey = cleanPhone || cleanName.toLowerCase();
        const cEntry = customerMap.get(cKey) || {
          name: cleanName || cleanPhone,
          phone: cleanPhone,
          ordersCount: 0,
          totalSpent: 0,
        };
        if (cleanName && (!cEntry.name || cEntry.name === cEntry.phone)) cEntry.name = cleanName;
        if (cleanPhone && !cEntry.phone) cEntry.phone = cleanPhone;
        cEntry.ordersCount += 1;
        cEntry.totalSpent += orderNetRevenue;
        customerMap.set(cKey, cEntry);
      }
    }
  }

  const totalCost = ingredientsCost + overheadCost;
  const netProfit = netRevenue - totalCost;
  const totalDiscounts = invoiceDiscounts + giftsValue;
  const profitMarginPct = netRevenue > 0 ? (netProfit / netRevenue) * 100 : 0;
  const avgOrderValue = ordersCount > 0 ? netRevenue / ordersCount : 0;
  const avgItemsPerOrder = ordersCount > 0 ? itemsSoldCount / ordersCount : 0;
  const activeDaysCount = dayMap.size;
  const shiftsCount = shiftSet.size;
  const avgOrdersPerDay = activeDaysCount > 0 ? ordersCount / activeDaysCount : 0;
  const discountedOrdersPct = ordersCount > 0 ? (discountedOrdersCount / ordersCount) * 100 : 0;

  const products = Array.from(productMap.values())
    .map((p) => ({
      ...p,
      revenue: round2(p.revenue),
      ingredientsCost: round2(p.ingredientsCost),
      overheadCost: round2(p.overheadCost),
      totalCost: round2(p.totalCost),
      netProfit: round2(p.netProfit),
      revenueSharePct: netRevenue > 0 ? round2((p.revenue / netRevenue) * 100) : 0,
      qtySharePct: itemsSoldCount > 0 ? round2((p.qtySold / itemsSoldCount) * 100) : 0,
    }))
    .sort((a, b) => b.qtySold - a.qtySold);

  const categories = Array.from(categoryMap.values())
    .map((c) => ({
      ...c,
      revenue: round2(c.revenue),
      totalCost: round2(c.totalCost),
      netProfit: round2(c.netProfit),
      sharePct: netRevenue > 0 ? round2((c.revenue / netRevenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const dailyBuckets = Array.from(dayMap.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((d) => ({
      ...d,
      netRevenue: round2(d.netRevenue),
      ingredientsCost: round2(d.ingredientsCost),
      overheadCost: round2(d.overheadCost),
      totalCost: round2(d.totalCost),
      netProfit: round2(d.netProfit),
    }));

  const monthlyBuckets = Array.from(monthMap.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((m) => ({
      ...m,
      netRevenue: round2(m.netRevenue),
      totalCost: round2(m.totalCost),
      netProfit: round2(m.netProfit),
    }));

  let insights = null;
  if (includeOperationalExtras) {
    // Best & quietest day
    let bestDay = null;
    let quietestDay = null;
    if (dailyBuckets.length > 0) {
      const byRev = [...dailyBuckets].sort((a, b) => b.netRevenue - a.netRevenue);
      const formatDayItem = (d) => {
        const [y, m, day] = d.key.split('-').map(Number);
        const dt = new Date(y, m - 1, day);
        return {
          date: d.key,
          label: dt.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'short' }),
          ordersCount: d.ordersCount,
          netRevenue: d.netRevenue,
          netProfit: d.netProfit,
        };
      };
      bestDay = formatDayItem(byRev[0]);
      if (byRev.length > 1) {
        quietestDay = formatDayItem(byRev[byRev.length - 1]);
      }
    }

    // Hourly performance sorted chronologically (only hours with orders, plus peak hour)
    const hourlyPerformance = Array.from(hourMap.values())
      .sort((a, b) => a.hour - b.hour)
      .map((h) => ({ ...h, netRevenue: round2(h.netRevenue) }));

    const peakHour =
      hourlyPerformance.length > 0
        ? [...hourlyPerformance].sort((a, b) => b.ordersCount - a.ordersCount || b.netRevenue - a.netRevenue)[0]
        : null;

    // Weekday performance in Egypt Sat -> Fri order
    const weekdayPerformance = EGYPT_WEEKDAYS.map((w) => {
      const entry = weekdayMap.get(w.jsDay);
      return {
        ...entry,
        netRevenue: round2(entry.netRevenue),
        netProfit: round2(entry.netProfit),
      };
    });
    const busiestWeekday =
      ordersCount > 0
        ? [...weekdayPerformance].sort((a, b) => b.ordersCount - a.ordersCount || b.netRevenue - a.netRevenue)[0]
        : null;

    // Bread breakdown
    const totalBreadItems = Array.from(breadMap.values()).reduce((s, n) => s + n, 0);
    const breadBreakdown = Array.from(breadMap.entries())
      .map(([type, count]) => ({
        type,
        count,
        sharePct: totalBreadItems > 0 ? round2((count / totalBreadItems) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    // Customer insights
    const allCustomers = Array.from(customerMap.values())
      .map((c) => ({ ...c, totalSpent: round2(c.totalSpent) }))
      .sort((a, b) => b.ordersCount - a.ordersCount || b.totalSpent - a.totalSpent);
    const repeatCustomersCount = allCustomers.filter((c) => c.ordersCount > 1).length;
    const customerInsights = {
      uniqueCustomersCount: allCustomers.length,
      repeatCustomersCount,
      repeatRatePct:
        allCustomers.length > 0 ? round2((repeatCustomersCount / allCustomers.length) * 100) : 0,
      topCustomers: allCustomers.slice(0, 6),
    };

    // Slow-moving active menu items (lowest sales or 0 sales in this period, excluding sauces/drinks small add-ons unless needed)
    const activeMenuProducts = db.prepare(`
      SELECT p.id, p.name, p.price, p.description, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
    `).all();

    const soldQtyById = new Map(products.map((p) => [p.productId, p.qtySold]));
    const slowProducts = activeMenuProducts
      .filter((p) => !SMALL_ITEM_CATEGORIES.has(p.category_name || '') && p.description !== 'صوصات فرايز بوكس' && p.description !== 'إضافات فرايز بوكس')
      .map((p) => ({
        productId: p.id,
        name: p.name,
        categoryName: p.category_name || 'أخرى',
        price: Number(p.price) || 0,
        qtySold: soldQtyById.get(p.id) || 0,
      }))
      .sort((a, b) => a.qtySold - b.qtySold || b.price - a.price)
      .slice(0, 8);

    insights = {
      bestDay,
      quietestDay,
      peakHour,
      busiestWeekday,
      hourlyPerformance,
      weekdayPerformance,
      breadBreakdown,
      customerInsights,
      slowProducts,
    };
  }

  return {
    kpis: {
      ordersCount,
      shiftsCount,
      activeDaysCount,
      avgOrdersPerDay: round2(avgOrdersPerDay),
      itemsSoldCount,
      avgItemsPerOrder: round2(avgItemsPerOrder),
      maxOrderValue: round2(maxOrderValue),
      discountedOrdersCount,
      discountedOrdersPct: round2(discountedOrdersPct),
      giftsCount,
      grossSales: round2(grossSales),
      invoiceDiscounts: round2(invoiceDiscounts),
      giftsValue: round2(giftsValue),
      totalDiscounts: round2(totalDiscounts),
      netRevenue: round2(netRevenue),
      ingredientsCost: round2(ingredientsCost),
      overheadCost: round2(overheadCost),
      totalCost: round2(totalCost),
      netProfit: round2(netProfit),
      profitMarginPct: round2(profitMarginPct),
      avgOrderValue: round2(avgOrderValue),
    },
    products,
    categories,
    dailyBuckets,
    monthlyBuckets,
    insights,
  };
}

function buildTimeline(periodRange, dailyBuckets, monthlyBuckets) {
  if (periodRange.key === 'year') {
    const year = periodRange.fromDate.slice(0, 4);
    const byMonth = new Map(monthlyBuckets.map((m) => [m.key, m]));
    return Array.from({ length: 12 }, (_, idx) => {
      const mStr = String(idx + 1).padStart(2, '0');
      const key = `${year}-${mStr}`;
      const found = byMonth.get(key);
      const label = new Date(Number(year), idx, 1).toLocaleDateString('ar-EG', { month: 'short' });
      return {
        key,
        label,
        ordersCount: found?.ordersCount || 0,
        netRevenue: found?.netRevenue || 0,
        totalCost: found?.totalCost || 0,
        netProfit: found?.netProfit || 0,
      };
    });
  }

  if (periodRange.key === 'week') {
    const [sy, sm, sd] = periodRange.fromDate.split('-').map(Number);
    const byDay = new Map(dailyBuckets.map((d) => [d.key, d]));
    return Array.from({ length: 7 }, (_, idx) => {
      const dt = new Date(sy, sm - 1, sd + idx);
      const key = getLocalDateString(dt);
      const found = byDay.get(key);
      return {
        key,
        label: dt.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric' }),
        ordersCount: found?.ordersCount || 0,
        netRevenue: found?.netRevenue || 0,
        totalCost: found?.totalCost || 0,
        netProfit: found?.netProfit || 0,
      };
    });
  }

  return dailyBuckets.map((d) => {
    const [y, m, day] = d.key.split('-').map(Number);
    const dt = new Date(y, m - 1, day);
    return {
      ...d,
      label: dt.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }),
    };
  });
}

// ==================== Routes ====================

router.get('/settings', authenticateToken, requireAnalyticsAccess, (req, res) => {
  try {
    res.json(loadAnalyticsSettings());
  } catch (err) {
    console.error('Get Analytics Settings Error:', err);
    res.status(500).json({ error: 'Failed to load analytics settings' });
  }
});

router.put('/settings', authenticateToken, requireAdmin, (req, res) => {
  try {
    const {
      startDate,
      initialCapital,
      profitPerItem,
      overheadPerItem,
      smallItemMarginPct,
    } = req.body;

    const upsert = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    const tx = db.transaction(() => {
      if (startDate && /^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
        upsert.run('analytics_start_date', startDate);
      }
      if (initialCapital !== undefined && !Number.isNaN(Number(initialCapital))) {
        upsert.run('analytics_initial_capital', String(Math.max(0, Number(initialCapital))));
      }
      if (profitPerItem !== undefined && !Number.isNaN(Number(profitPerItem))) {
        upsert.run('analytics_profit_per_item', String(Math.max(0, Number(profitPerItem))));
      }
      if (overheadPerItem !== undefined && !Number.isNaN(Number(overheadPerItem))) {
        upsert.run('analytics_overhead_per_item', String(Math.max(0, Number(overheadPerItem))));
      }
      if (smallItemMarginPct !== undefined && !Number.isNaN(Number(smallItemMarginPct))) {
        upsert.run(
          'analytics_small_item_margin_pct',
          String(Math.min(95, Math.max(0, Number(smallItemMarginPct))))
        );
      }
    });
    tx();
    res.json(loadAnalyticsSettings());
  } catch (err) {
    console.error('Update Analytics Settings Error:', err);
    res.status(500).json({ error: 'Failed to update analytics settings' });
  }
});

router.get('/summary', authenticateToken, requireAnalyticsAccess, (req, res) => {
  try {
    const settings = loadAnalyticsSettings();
    const period = ['day', 'week', 'month', 'year', 'all'].includes(req.query.period)
      ? req.query.period
      : 'all';
    const refDate = req.query.date || getLocalDateString();

    const allLaunchOrders = loadOrdersSinceStart(settings.startDate);

    const periodRange = resolvePeriodRange(period, refDate, settings.startDate);
    const periodOrders = allLaunchOrders.filter(
      (o) => o.localDate >= periodRange.fromDate && o.localDate <= periodRange.toDate
    );

    const periodAgg = aggregateOrders(periodOrders, settings, true);
    const cumulativeAgg = aggregateOrders(allLaunchOrders, settings, false);

    const todayStr = getLocalDateString();
    const buildQuick = (pKey) => {
      const r = resolvePeriodRange(pKey, todayStr, settings.startDate);
      const subset = allLaunchOrders.filter((o) => o.localDate >= r.fromDate && o.localDate <= r.toDate);
      const agg = aggregateOrders(subset, settings, false);
      return {
        label: r.label,
        ordersCount: agg.kpis.ordersCount,
        itemsSoldCount: agg.kpis.itemsSoldCount,
        netRevenue: agg.kpis.netRevenue,
        totalCost: agg.kpis.totalCost,
        netProfit: agg.kpis.netProfit,
      };
    };

    const cumProfit = cumulativeAgg.kpis.netProfit;
    const initialCapital = settings.initialCapital;
    const recoveryPct =
      initialCapital > 0 ? round2((Math.max(0, cumProfit) / initialCapital) * 100) : 100;
    const remainingToRecover = round2(Math.max(0, initialCapital - cumProfit));
    const surplusAfterRecovery = round2(Math.max(0, cumProfit - initialCapital));

    res.json({
      settings,
      period: periodRange,
      kpis: periodAgg.kpis,
      timeline: buildTimeline(periodRange, periodAgg.dailyBuckets, periodAgg.monthlyBuckets),
      products: periodAgg.products,
      categories: periodAgg.categories,
      insights: periodAgg.insights,
      capitalRecovery: {
        startDate: settings.startDate,
        initialCapital,
        cumulativeOrdersCount: cumulativeAgg.kpis.ordersCount,
        cumulativeNetRevenue: cumulativeAgg.kpis.netRevenue,
        cumulativeIngredientsCost: cumulativeAgg.kpis.ingredientsCost,
        cumulativeOverheadCost: cumulativeAgg.kpis.overheadCost,
        cumulativeNetProfit: cumProfit,
        recoveryPct,
        remainingToRecover,
        surplusAfterRecovery,
      },
      periodComparison: {
        today: buildQuick('day'),
        thisWeek: buildQuick('week'),
        thisMonth: buildQuick('month'),
        thisYear: buildQuick('year'),
      },
    });
  } catch (err) {
    console.error('Analytics Summary Error:', err);
    res.status(500).json({ error: 'Failed to compute analytics summary' });
  }
});

module.exports = router;
