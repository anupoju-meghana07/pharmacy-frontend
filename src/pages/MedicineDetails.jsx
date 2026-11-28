import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchMedicineById, initMedicines } from "../services/medicineService";
import { addFavorite, removeFavorite } from "../features/favoritesSlice";
import { addWishlist, removeWishlist } from "../features/wishlistSlice";
import { addToCart } from "../features/cartSlice";
import { isAuthorizedAdmin } from "../services/authService";

function MedicineDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [medicine, setMedicine] = useState(() => {
    const all = initMedicines();
    return all.find((m) => String(m.id) === String(id)) || null;
  });

  const favorites = useSelector((state) => state.favorites || []);
  const wishlist = useSelector((state) => state.wishlist || []);

  const isFavorite = medicine ? favorites.some((item) => String(item.id) === String(medicine.id)) : false;
  const isWishlisted = medicine ? wishlist.some((item) => String(item.id) === String(medicine.id)) : false;

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = isAuthorizedAdmin(user?.email);

  useEffect(() => {
    getMedicine();
  }, [id]);

  async function getMedicine() {
    try {
      const data = await fetchMedicineById(id);
      setMedicine(data);
    } catch (error) {
      console.log(error);
    }
  }

  const handleAddToCart = () => {
    if (!medicine) return;
    dispatch(addToCart({ ...medicine, quantity: 1 }));
    toast.success(`"${medicine.name}" added to your Cart! 🛒`);
  };

  const handleBuyNow = () => {
    if (!medicine) return;
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      toast.warning("Please log in to proceed to checkout.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    navigate("/checkout", {
      state: { directItem: { ...medicine, quantity: 1 } }
    });
  };

  const handleWishlistToggle = () => {
    if (!medicine) return;
    if (isWishlisted) {
      dispatch(removeWishlist(medicine.id));
      toast.info(`"${medicine.name}" removed from Wishlist`);
    } else {
      dispatch(addWishlist(medicine));
      toast.success(`"${medicine.name}" saved to your Wishlist! ❤️`);
    }
  };

  const handleFavoriteToggle = () => {
    if (!medicine) return;
    if (isFavorite) {
      dispatch(removeFavorite(medicine.id));
      toast.info(`"${medicine.name}" removed from Favorites`);
    } else {
      dispatch(addFavorite(medicine));
      toast.success(`"${medicine.name}" saved to your Favorites! ⭐`);
    }
  };

  if (!medicine) {
    return <h2 style={{ textAlign: "center", padding: "50px" }}>Loading medicine details...</h2>;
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

      {/* Action Buttons: Cart, Buy Now, Wishlist, Favorites */}
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", margin: "20px 0" }}>
        <button
          type="button"
          onClick={handleAddToCart}
          className="fav-add-cart-btn"
          style={{ padding: "12px 26px", fontSize: "15px", borderRadius: "8px" }}
        >
          🛒 Add to Cart
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="med-buy-now-btn"
          style={{ padding: "12px 26px", fontSize: "15px", borderRadius: "8px", border: "none" }}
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
            to={`/edit-medicine/${medicine.id}`}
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
            ✏️ Edit Medicine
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

      <h3>Expiry Date</h3>
      <p>{medicine.expiryDate}</p>

      <h3>Strength</h3>
      <p>{medicine.strength}</p>

      <h3>Stock</h3>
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
          medicine.features.map((feature, index) => (
            <li key={index}>{feature}</li>
          ))
        ) : (
          <li>Standard clinical pharmacy formulation item</li>
        )}
      </ul>
    </div>
  );
}

export default MedicineDetails;
