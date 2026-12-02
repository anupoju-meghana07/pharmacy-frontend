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
      const exists = state.find((med) => String(med.id) === String(action.payload.id));
      if (!exists) {
        state.push(action.payload);
        try {
          localStorage.setItem("wishlist", JSON.stringify(state));
        } catch {}
      }
    },
    removeWishlist: (state, action) => {
      const updated = state.filter((med) => String(med.id) !== String(action.payload));
      try {
        localStorage.setItem("wishlist", JSON.stringify(updated));
      } catch {}
      return updated;
    }
  }
});

export const { setWishlist, addWishlist, removeWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
