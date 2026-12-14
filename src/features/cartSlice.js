import { createSlice } from "@reduxjs/toolkit";

// Load the saved cart when the app starts
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("cart"));

    if (saved && Array.isArray(saved.items)) {
      return { items: saved.items, coupon: saved.coupon || "" };
    }
  } catch {
    // ignore broken data
  }

  return { items: [], coupon: "" };
}

const cartSlice = createSlice({
  name: "cart",
  initialState: loadCart(),
  reducers: {
    addToCart: (state, action) => {
      const medicine = action.payload;
      const qtyToAdd = Number(medicine.quantity || 1);

      const existing = state.items.find(
        (item) => String(item.id) === String(medicine.id)
      );

      if (existing) {
        existing.quantity = Math.min(existing.stock || 99, existing.quantity + qtyToAdd);
        return;
      }

      state.items.push({
        id: medicine.id,
        name: medicine.name,
        brand: medicine.brand,
        category: medicine.category,
        dosageForm: medicine.dosageForm,
        strength: medicine.strength,
        image: medicine.image,
        price: Number(medicine.price || 0),
        stock: Number(medicine.stock ?? 50),
        quantity: qtyToAdd > 0 ? qtyToAdd : 1
      });
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((med) => String(med.id) === String(id));

      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter((med) => String(med.id) !== String(id));
        } else {
          item.quantity = Math.min(item.stock || 99, quantity);
        }
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    applyCoupon: (state, action) => {
      state.coupon = action.payload;
    },

    clearCart: (state) => {
      state.items = [];
      state.coupon = "";
    }
  }
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyCoupon,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
