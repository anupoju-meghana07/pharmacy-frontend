import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addFavorites } from "../features/wishlistSlice";

function MedicineCard({ medicine, onDelete }) {
  const dispatch = useDispatch();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = localStorage.getItem("userRole") || (user && user.role) || "user";
  const isAdmin = userRole === "admin" || localStorage.getItem("isAdmin") === "true";

  function handleFavorites() {
    dispatch(addFavorites(medicine));
  }

  return (
    <div className="card">
      <img src={medicine.image} alt={medicine.name} />

      <h3>{medicine.name}</h3>
      <p>{medicine.brand}</p>
      <p>{medicine.category}</p>
      <p>⭐ {medicine.rating || 4.5}</p>
      <p>₹ {medicine.price}</p>

      <div className="card-actions">
        <Link className="view-btn" to={`/medicines/${medicine.id}`}>
          View Details
        </Link>

        {/* Admin only actions */}
        {isAdmin && (
          <>
            <Link className="edit-btn" to={`/edit-medicine/${medicine.id}`} title="Admin: Edit medicine">
              Edit
            </Link>
            {onDelete && (
              <button
                className="delete-btn"
                onClick={() => onDelete(medicine.id)}
                title="Admin: Delete medicine"
              >
                Delete
              </button>
            )}
          </>
        )}
      </div>

      <button className="favorites-btn" onClick={handleFavorites}>
        ❤ Add To Wishlist
      </button>
    </div>
  );
}

export default MedicineCard;
