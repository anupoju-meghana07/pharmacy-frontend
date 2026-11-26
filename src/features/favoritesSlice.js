import { createSlice } from "@reduxjs/toolkit";

const loadFavorites = () => {
  try {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: loadFavorites(),
  reducers: {
    addFavorite: (state, action) => {
      const exists = state.find(
        (med) => String(med.id) === String(action.payload.id)
      );
      if (!exists) {
        state.push(action.payload);
        try {
          localStorage.setItem("favorites", JSON.stringify(state));
        } catch (e) {
          console.error(e);
        }
      }
    },
    removeFavorite: (state, action) => {
      const updated = state.filter(
        (med) => String(med.id) !== String(action.payload)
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

export const { addFavorite, removeFavorite } = favoritesSlice.actions;

// Aliases for backward compatibility
export const addFavorites = addFavorite;
export const removeFavorites = removeFavorite;

export default favoritesSlice.reducer;
