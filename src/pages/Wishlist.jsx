import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { removeFavorites } from "../features/wishlistSlice";

function Wishlist() {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.favorites);

  return (
    <div className="favorites-container">
      <h1 className="page-title">My Favorites</h1>
      {favorites.length === 0 ? (
        <div className="empty-favorites">
          <h2>No Favorites Medicines</h2>
          <p>Add medicines from the Medicines page.</p>
          <Link
            to="/medicines"
            style={{
              display: "inline-block",
              marginTop: "15px",
              padding: "10px 20px",
              background: "#2563eb",
              color: "white",
              borderRadius: "8px",
              fontWeight: "bold"
            }}
          >
            Browse Medicines
          </Link>
        </div>
      ) : (
        <div className="favorites-grid">
          {favorites.map((medicine) => (
            <div key={medicine.id} className="favorites-card">
              <img src={medicine.image} alt={medicine.name} />
              <div className="favorites-content">
                <h2>{medicine.name}</h2>
                <p>🏷 {medicine.brand}</p>
                <p>⭐ {medicine.rating || 4.5}</p>
                <p>💰 ₹{medicine.price}</p>
                <button
                  className="remove-btn"
                  onClick={() => dispatch(removeFavorites(medicine.id))}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
