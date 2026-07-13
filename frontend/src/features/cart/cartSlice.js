import { createSlice } from "@reduxjs/toolkit";

const storedCart = (() => {
  try {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  } catch {
    return [];
  }
})();

const persist = (items) => {
  localStorage.setItem("cart", JSON.stringify(items));
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: storedCart,
  },
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const existing = state.items.find((item) => item.productId === product.productId);

      if (existing) {
        existing.quantity += product.quantity || 1;
      } else {
        state.items.push({
          productId: product.productId,
          name: product.name,
          price: product.price,
          storeId: product.storeId,
          stock: product.stock,
          image: product.image || null,
          quantity: product.quantity || 1,
        });
      }

      persist(state.items);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.productId === productId);
      if (item) {
        item.quantity = Math.max(1, quantity);
      }
      persist(state.items);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);
      persist(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persist(state.items);
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
