import { configureStore } from "@reduxjs/toolkit";
import favoritesReducer from "../features/wishlistSlice";

export const store = configureStore({
  reducer: {
    favorites: favoritesReducer
  }
});
