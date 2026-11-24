import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

function MedicineDetails() {
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);

  useEffect(() => {
    getMedicine();
  }, []);

  async function getMedicine() {
    try {
      const response = await api.get(`/medicines/${id}`);
      setMedicine(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  if (!medicine) {
    return <h2>Loading...</h2>;
  }

  return (
    <div className="details">
      <img src={medicine.image} alt={medicine.name} />
      <h1>{medicine.name}</h1>
      <p>{medicine.description}</p>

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

      <h3>Currency</h3>
      <p>{medicine.currency}</p>

      <h3>Price</h3>
      <p>₹ {medicine.price}</p>

      <h3>Rating</h3>
      <p>{medicine.rating}</p>

      <h3>Highlight</h3>
      <p>{medicine.highlight}</p>

      <h3>Key Information</h3>
      <ul>
        {medicine.features && medicine.features.length > 0 ? (
          medicine.features.map((feature, index) => (
            <li key={index}>{feature}</li>
          ))
        ) : (
          <li>Standard pharmacy inventory item</li>
        )}
      </ul>
    </div>
  );
}

export default MedicineDetails;
