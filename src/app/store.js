import { configureStore } from "@reduxjs/toolkit";
import favoritesReducer from "../features/favoritesSlice";
import wishlistReducer from "../features/wishlistSlice";
import cartReducer from "../features/cartSlice";

export const store = configureStore({
  reducer: {
    favorites: favoritesReducer,
    wishlist: wishlistReducer,
    cart: cartReducer
  }
});
