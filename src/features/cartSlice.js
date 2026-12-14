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
    setCart: (state, action) => {
      const next = Array.isArray(action.payload) ? action.payload : [];
      try {
        localStorage.setItem("cart", JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    },

    addToCart: (state, action) => {
      const { id, medicineId, quantity = 1 } = action.payload;
      const targetId = String(medicineId || id);
      const existingItem = state.find(
        (item) => String(item.medicineId || item.id) === targetId
      );

      if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + quantity;
      } else {
        state.push({
          ...action.payload,
          medicineId: targetId,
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
      const targetId = String(action.payload);
      const updated = state.filter(
        (item) => String(item.medicineId || item.id) !== targetId && String(item.id) !== targetId
      );
      try {
        localStorage.setItem("cart", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const targetId = String(id);
      const existingItem = state.find(
        (item) => String(item.medicineId || item.id) === targetId || String(item.id) === targetId
      );

      if (existingItem) {
        if (quantity <= 0) {
          const updated = state.filter(
            (item) => String(item.medicineId || item.id) !== targetId && String(item.id) !== targetId
          );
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

export const { setCart, addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
