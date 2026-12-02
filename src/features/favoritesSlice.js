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
    setFavorites: (state, action) => {
      const next = Array.isArray(action.payload) ? action.payload : [];
      try {
        localStorage.setItem("favorites", JSON.stringify(next));
      } catch {}
      return next;
    },
    addFavorite: (state, action) => {
      const exists = state.find((med) => String(med.id) === String(action.payload.id));
      if (!exists) {
        state.push(action.payload);
        try {
          localStorage.setItem("favorites", JSON.stringify(state));
        } catch {}
      }
    },
    removeFavorite: (state, action) => {
      const updated = state.filter((med) => String(med.id) !== String(action.payload));
      try {
        localStorage.setItem("favorites", JSON.stringify(updated));
      } catch {}
      return updated;
    }
  }
});

export const { setFavorites, addFavorite, removeFavorite } = favoritesSlice.actions;
export const addFavorites = addFavorite;
export const removeFavorites = removeFavorite;

export default favoritesSlice.reducer;
