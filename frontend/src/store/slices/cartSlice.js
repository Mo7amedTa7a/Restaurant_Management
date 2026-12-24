import { createSlice } from '@reduxjs/toolkit';

const getBaseCartId = (id, breadType) => (breadType ? `${id}-${breadType}` : String(id));
const buildCartId = (id, breadType, isGift) =>
  isGift ? `${getBaseCartId(id, breadType)}-gift` : getBaseCartId(id, breadType);

const recalcTotals = (state) => {
  const subtotal = Number(
    state.items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0).toFixed(2)
  );
  const type = state.discountType === 'fixed' ? 'fixed' : 'percent';
  let rawVal = Math.max(0, Number(state.discountValue) || 0);
  if (type === 'percent') {
    rawVal = Math.min(100, rawVal);
  }

  const discountAmount =
    type === 'fixed'
      ? Number(Math.min(subtotal, rawVal).toFixed(2))
      : Number(((subtotal * rawVal) / 100).toFixed(2));
  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  state.subtotal = subtotal;
  state.discountType = type;
  state.discountValue = rawVal;
  state.discountPercent = type === 'percent' ? rawVal : 0;
  state.discountAmount = discountAmount;
  state.discount = discountAmount;
  state.total = total;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotal: 0,
    total: 0,
    discount: 0,
    discountType: 'percent', // 'percent' | 'fixed'
    discountValue: 0,
    discountPercent: 0,
    discountAmount: 0,
    discountLabel: '',
  },
  reducers: {
    addToCart: (state, action) => {
      const { id, breadType, isGift = false } = action.payload;
      const originalPrice = Number(action.payload.originalPrice ?? action.payload.price ?? 0);
      const price = isGift ? 0 : originalPrice;
      const cartId = buildCartId(id, breadType, isGift);

      const existingItem = state.items.find(item => item.cartId === cartId);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          ...action.payload,
          originalPrice,
          price,
          isGift: Boolean(isGift),
          cartId,
          quantity: 1,
        });
      }
      recalcTotals(state);
    },
    toggleItemGift: (state, action) => {
      const cartId = action.payload;
      const idx = state.items.findIndex(item => item.cartId === cartId);
      if (idx === -1) return;

      const item = state.items[idx];
      const nextIsGift = !item.isGift;
      const originalPrice = Number(item.originalPrice ?? item.price ?? 0);
      const targetCartId = buildCartId(item.id, item.breadType, nextIsGift);
      const targetExisting = state.items.find(i => i.cartId === targetCartId);

      if (item.quantity > 1) {
        // Split 1 unit off into gift (or back to paid)
        item.quantity -= 1;
        if (targetExisting) {
          targetExisting.quantity += 1;
        } else {
          state.items.splice(idx + 1, 0, {
            ...item,
            originalPrice,
            price: nextIsGift ? 0 : originalPrice,
            isGift: nextIsGift,
            cartId: targetCartId,
            quantity: 1,
          });
        }
      } else {
        // Convert single unit
        if (targetExisting) {
          targetExisting.quantity += 1;
          state.items.splice(idx, 1);
        } else {
          item.isGift = nextIsGift;
          item.originalPrice = originalPrice;
          item.price = nextIsGift ? 0 : originalPrice;
          item.cartId = targetCartId;
        }
      }
      recalcTotals(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.cartId !== action.payload);
      recalcTotals(state);
    },
    updateQuantity: (state, action) => {
      const { cartId, quantity } = action.payload;
      const item = state.items.find(item => item.cartId === cartId);
      if (item && quantity > 0) {
        item.quantity = quantity;
      } else if (item && quantity === 0) {
        state.items = state.items.filter(item => item.cartId !== cartId);
      }
      recalcTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.total = 0;
      state.discount = 0;
      state.discountType = 'percent';
      state.discountValue = 0;
      state.discountPercent = 0;
      state.discountAmount = 0;
      state.discountLabel = '';
    },
    setDiscount: (state, action) => {
      const payload = action.payload;
      if (typeof payload === 'object' && payload !== null) {
        const type = payload.type === 'fixed' ? 'fixed' : 'percent';
        const rawVal = payload.value !== undefined ? payload.value : payload.percent;
        const numVal = Math.max(0, Number(rawVal) || 0);
        state.discountType = type;
        state.discountValue = type === 'percent' ? Math.min(100, numVal) : numVal;
        state.discountLabel = state.discountValue > 0 ? (payload.label || '') : '';
      } else {
        const numVal = Math.min(100, Math.max(0, Number(payload) || 0));
        state.discountType = 'percent';
        state.discountValue = numVal;
        state.discountLabel = numVal > 0 ? state.discountLabel : '';
      }
      recalcTotals(state);
    }
  },
});

export const {
  addToCart,
  toggleItemGift,
  removeFromCart,
  updateQuantity,
  clearCart,
  setDiscount
} = cartSlice.actions;
export default cartSlice.reducer;
