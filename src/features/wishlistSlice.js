import { createSlice } from "@reduxjs/toolkit";

const initialFavorites = (() => {
  try {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
})();

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: initialFavorites,
  reducers: {
    addFavorites: (state, action) => {
      const exists = state.find(
        (medicine) => String(medicine.id) === String(action.payload.id)
      );
      if (!exists) {
        state.push(action.payload);
        try {
          localStorage.setItem("favorites", JSON.stringify(state));
        } catch (e) {
          console.error(e);
        }
        alert("Added to favorites");
      } else {
        alert("Medicine already in favorites");
      }
    },
    removeFavorites: (state, action) => {
      const updated = state.filter(
        (medicine) => String(medicine.id) !== String(action.payload)
      );
      try {
        localStorage.setItem("favorites", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    }
  }
});

export const { addFavorites, removeFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
