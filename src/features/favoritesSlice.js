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
      const targetId = String(action.payload.medicineId || action.payload.id);
      const exists = state.find((med) => String(med.medicineId || med.id) === targetId);
      if (!exists) {
        state.push({ ...action.payload, medicineId: targetId });
        try {
          localStorage.setItem("favorites", JSON.stringify(state));
        } catch {}
      }
    },
    removeFavorite: (state, action) => {
      const targetId = String(action.payload);
      const updated = state.filter(
        (med) => String(med.medicineId || med.id) !== targetId && String(med.id) !== targetId
      );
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
