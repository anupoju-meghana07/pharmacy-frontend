import { createSlice } from "@reduxjs/toolkit";

const loadWishlist = () => {
  try {
    const saved = localStorage.getItem("wishlist");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: loadWishlist(),
  reducers: {
    setWishlist: (state, action) => {
      const next = Array.isArray(action.payload) ? action.payload : [];
      try {
        localStorage.setItem("wishlist", JSON.stringify(next));
      } catch {}
      return next;
    },
    addWishlist: (state, action) => {
      const targetId = String(action.payload.medicineId || action.payload.id);
      const exists = state.find((med) => String(med.medicineId || med.id) === targetId);
      if (!exists) {
        state.push({ ...action.payload, medicineId: targetId });
        try {
          localStorage.setItem("wishlist", JSON.stringify(state));
        } catch {}
      }
    },
    removeWishlist: (state, action) => {
      const targetId = String(action.payload);
      const updated = state.filter(
        (med) => String(med.medicineId || med.id) !== targetId && String(med.id) !== targetId
      );
      try {
        localStorage.setItem("wishlist", JSON.stringify(updated));
      } catch {}
      return updated;
    }
  }
});

export const { setWishlist, addWishlist, removeWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
