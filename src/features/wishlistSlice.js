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
    addWishlist: (state, action) => {
      const exists = state.find(
        (med) => String(med.id) === String(action.payload.id)
      );
      if (!exists) {
        state.push(action.payload);
        try {
          localStorage.setItem("wishlist", JSON.stringify(state));
        } catch (e) {
          console.error(e);
        }
      }
    },
    removeWishlist: (state, action) => {
      const updated = state.filter(
        (med) => String(med.id) !== String(action.payload)
      );
      try {
        localStorage.setItem("wishlist", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    }
  }
});

export const { addWishlist, removeWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
