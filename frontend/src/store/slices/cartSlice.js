import { createSlice } from '@reduxjs/toolkit';

const recalcTotals = (state) => {
  const subtotal = Number(
    state.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const pct = Math.min(100, Math.max(0, Number(state.discountPercent) || 0));
  const discountAmount = Number(((subtotal * pct) / 100).toFixed(2));
  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  state.subtotal = subtotal;
  state.discountPercent = pct;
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
    discountPercent: 0,
    discountAmount: 0,
    discountLabel: '',
  },
  reducers: {
    addToCart: (state, action) => {
      const { id, breadType } = action.payload;
      const cartId = breadType ? `${id}-${breadType}` : id;

      const existingItem = state.items.find(item => item.cartId === cartId);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...action.payload, cartId, quantity: 1 });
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
      state.discountPercent = 0;
      state.discountAmount = 0;
      state.discountLabel = '';
    },
    setDiscount: (state, action) => {
      const payload = action.payload;
      if (typeof payload === 'object' && payload !== null) {
        const pct = Math.min(100, Math.max(0, Number(payload.percent) || 0));
        state.discountPercent = pct;
        state.discountLabel = pct > 0 ? (payload.label || '') : '';
      } else {
        const pct = Math.min(100, Math.max(0, Number(payload) || 0));
        state.discountPercent = pct;
        state.discountLabel = pct > 0 ? state.discountLabel : '';
      }
      recalcTotals(state);
    }
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, setDiscount } = cartSlice.actions;
export default cartSlice.reducer;
