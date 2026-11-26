import { createSlice } from "@reduxjs/toolkit";

const loadCart = () => {
  try {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const { id, quantity = 1 } = action.payload;
      const existingItem = state.find((item) => String(item.id) === String(id));

      if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + quantity;
      } else {
        state.push({
          ...action.payload,
          quantity: quantity > 0 ? quantity : 1
        });
      }
      try {
        localStorage.setItem("cart", JSON.stringify(state));
      } catch (e) {
        console.error(e);
      }
    },

    removeFromCart: (state, action) => {
      const updated = state.filter((item) => String(item.id) !== String(action.payload));
      try {
        localStorage.setItem("cart", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const existingItem = state.find((item) => String(item.id) === String(id));

      if (existingItem) {
        if (quantity <= 0) {
          const updated = state.filter((item) => String(item.id) !== String(id));
          try {
            localStorage.setItem("cart", JSON.stringify(updated));
          } catch (e) {
            console.error(e);
          }
          return updated;
        }
        existingItem.quantity = quantity;
        try {
          localStorage.setItem("cart", JSON.stringify(state));
        } catch (e) {
          console.error(e);
        }
      }
    },

    clearCart: () => {
      try {
        localStorage.removeItem("cart");
      } catch (e) {
        console.error(e);
      }
      return [];
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
