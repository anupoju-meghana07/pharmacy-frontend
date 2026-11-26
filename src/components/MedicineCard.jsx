import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addFavorites } from "../features/wishlistSlice";

function MedicineCard({ medicine, onDelete }) {
  const dispatch = useDispatch();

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
        <Link className="edit-btn" to={`/edit-medicine/${medicine.id}`}>
          Edit
        </Link>
        {onDelete && (
          <button className="delete-btn" onClick={() => onDelete(medicine.id)}>
            Delete
          </button>
        )}
      </div>

      <button className="favorites-btn" onClick={handleFavorites}>
        ❤ Add To Wishlist
      </button>
    </div>
  );
}

export default MedicineCard;
