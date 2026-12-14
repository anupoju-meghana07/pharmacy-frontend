import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchMedicineById, initMedicines } from "../services/medicineService";
import { addFavorite, removeFavorite, setFavorites } from "../features/favoritesSlice";
import { addWishlist, removeWishlist, setWishlist } from "../features/wishlistSlice";
import { addToCart, setCart } from "../features/cartSlice";
import { isAuthorizedAdmin } from "../services/authService";
import {
  hasBackendConnection,
  addFavoriteApi,
  removeFavoriteApi,
  addWishlistApi,
  removeWishlistApi,
  addToCartApi,
} from "../services/api";

function MedicineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [medicine, setMedicine] = useState(() => {
    if (hasBackendConnection()) return null;
    const all = initMedicines();
    return all.find((m) => String(m.id) === String(id)) || null;
  });
  const [loading, setLoading] = useState(() => {
    if (hasBackendConnection()) return true;
    const all = initMedicines();
    return !all.some((m) => String(m.id) === String(id));
  });

  const favorites = useSelector((state) => state.favorites || []);
  const wishlist = useSelector((state) => state.wishlist || []);

  const isFavorite = medicine
    ? favorites.some((item) => String(item.medicineId || item.id) === String(medicine.id))
    : false;
  const isWishlisted = medicine
    ? wishlist.some((item) => String(item.medicineId || item.id) === String(medicine.id))
    : false;

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isLoggedIn = !!localStorage.getItem("pharma_access_token") && localStorage.getItem("isLoggedIn") === "true";
  const isAdmin = isLoggedIn && isAuthorizedAdmin(user?.email, user);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      try {
        const data = await fetchMedicineById(id);
        if (data && typeof data === "object" && !Array.isArray(data)) {
          setMedicine(data);
        } else {
          setMedicine(null);
        }
      } catch (error) {
        console.error(error);
        setMedicine(null);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  const outOfStock = (medicine?.stock ?? 0) <= 0;

  const handleAddToCart = async () => {
    if (!medicine || outOfStock) return;
    if (hasBackendConnection()) {
      try {
        const updated = await addToCartApi(medicine, 1);
        dispatch(setCart(updated));
        toast.success(`"${medicine.name}" added to your Cart! 🛒`);
        return;
      } catch (err) {
        toast.error(err.message || "Failed to save cart item to db.json.");
        return;
      }
    }
    dispatch(addToCart({ ...medicine, quantity: 1 }));
    toast.success(`"${medicine.name}" added to your Cart! 🛒`);
  };

  const handleBuyNow = () => {
    if (!medicine || outOfStock) return;
    if (!isLoggedIn) {
      toast.warning("Please log in to proceed to checkout.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout", { state: { directItem: { ...medicine, quantity: 1 } } });
  };

  const handleWishlistToggle = async () => {
    if (!medicine) return;
    if (hasBackendConnection()) {
      try {
        const updated = isWishlisted
          ? await removeWishlistApi(medicine.id)
          : await addWishlistApi(medicine);
        dispatch(setWishlist(updated));
        toast[isWishlisted ? "info" : "success"](
          isWishlisted ? `"${medicine.name}" removed from Wishlist` : `"${medicine.name}" saved to Wishlist! ❤️`
        );
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update wishlist in db.json.");
        return;
      }
    }
    if (isWishlisted) {
      dispatch(removeWishlist(medicine.id));
      toast.info(`"${medicine.name}" removed from Wishlist`);
    } else {
      dispatch(addWishlist(medicine));
      toast.success(`"${medicine.name}" saved to your Wishlist! ❤️`);
    }
  };

  const handleFavoriteToggle = async () => {
    if (!medicine) return;
    if (hasBackendConnection()) {
      try {
        const updated = isFavorite
          ? await removeFavoriteApi(medicine.id)
          : await addFavoriteApi(medicine);
        dispatch(setFavorites(updated));
        toast[isFavorite ? "info" : "success"](
          isFavorite ? `"${medicine.name}" removed from Favorites` : `"${medicine.name}" saved to Favorites! ⭐`
        );
        return;
      } catch (err) {
        toast.error(err.message || "Failed to update favorites in db.json.");
        return;
      }
    }
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info(`"${medicine.name}" removed from Favorites`);
    } else {
      dispatch(addFavorite(medicine));
      toast.success(`"${medicine.name}" saved to your Favorites! ⭐`);
    }
  };

  if (loading) {
    return <h2 style={{ textAlign: "center", padding: "50px" }}>Loading medicine details...</h2>;
  }

  if (!medicine) {
    return (
      <div className="empty-state-card" style={{ margin: "50px auto" }}>
        <h2>Medicine Not Found</h2>
        <p>The requested medicine formulation is unavailable.</p>
        <Link to="/medicines" className="primary-action-btn">Back to Catalog</Link>
      </div>
    );
  }

  return (
    <div className="details">
      <img
        src={medicine.image}
        alt={medicine.name}
        onError={(e) => {
          e.target.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600";
        }}
      />
      <h1>{medicine.name}</h1>
      <p>{medicine.description}</p>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", margin: "20px 0" }}>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          className="fav-add-cart-btn"
          style={{ padding: "12px 26px", fontSize: "15px", borderRadius: "8px", opacity: outOfStock ? 0.5 : 1 }}
        >
          🛒 {outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock}
          className="med-buy-now-btn"
          style={{ padding: "12px 26px", fontSize: "15px", borderRadius: "8px", border: "none", opacity: outOfStock ? 0.5 : 1 }}
        >
          ⚡ Buy Now
        </button>

        <button
          type="button"
          onClick={handleWishlistToggle}
          className="wishlist-buy-btn"
          style={{ padding: "12px 20px", fontSize: "14px", width: "auto", borderRadius: "8px" }}
        >
          {isWishlisted ? "❤️ In Wishlist" : "🤍 Save to Wishlist"}
        </button>

        <button
          type="button"
          onClick={handleFavoriteToggle}
          className="wishlist-buy-btn"
          style={{ padding: "12px 20px", fontSize: "14px", width: "auto", borderRadius: "8px" }}
        >
          {isFavorite ? "⭐ In Favorites" : "☆ Add to Favorites"}
        </button>

        {isAdmin && (
          <Link
            to="/admin/medicines"
            style={{
              padding: "12px 20px",
              background: "#eff6ff",
              color: "#1d4ed8",
              border: "1px solid #bfdbfe",
              borderRadius: "8px",
              fontWeight: "700",
              fontSize: "14px",
              display: "inline-flex",
              alignItems: "center"
            }}
          >
            ⚙️ Manage in Admin Panel
          </Link>
        )}
      </div>

      <h3>Brand</h3>
      <p>{medicine.brand}</p>

      <h3>Category</h3>
      <p>{medicine.category}</p>

      <h3>Dosage Form</h3>
      <p>{medicine.dosageForm}</p>

      <h3>Manufacturer</h3>
      <p>{medicine.manufacturer}</p>

      <h3>Nearest FEFO Expiry Date</h3>
      <p>{medicine.expiryDate || "Restocking soon"}</p>

      <h3>Strength</h3>
      <p>{medicine.strength}</p>

      <h3>Available Non-Expired Stock</h3>
      <p>{medicine.stock} Units Available</p>

      <h3>Price</h3>
      <p style={{ fontSize: "22px", fontWeight: "800", color: "#064e3b" }}>₹ {medicine.price}</p>

      <h3>Rating</h3>
      <p>⭐ {medicine.rating || 4.5} / 5.0</p>

      {medicine.highlight && (
        <>
          <h3>Highlight</h3>
          <p>{medicine.highlight}</p>
        </>
      )}

      <h3>Key Information & Clinical Instructions</h3>
      <ul>
        {medicine.features && medicine.features.length > 0 ? (
          medicine.features.map((feature, index) => <li key={index}>{feature}</li>)
        ) : (
          <li>Standard clinical pharmacy formulation item</li>
        )}
      </ul>
    </div>
  );
}

export default MedicineDetails;
