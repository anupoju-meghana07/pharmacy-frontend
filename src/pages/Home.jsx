import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import useAutoRefresh from "../hooks/useAutoRefresh";
import MedicineCard from "../components/MedicineCard";
import "../styles/home.css";

const categories = [
  {
    name: "Pain Relief",
    tagline: "Paracetamol, Analgesics & Rapid Relief",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Vitamins",
    tagline: "Vitamin C, Zinc & Daily Immunity",
    image: "https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Cough and Cold",
    tagline: "Syrups, Inhalants & Antihistamines",
    image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Digestive Health",
    tagline: "Antacids, ORS Hydration & Stomach Care",
    image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=600&q=80"
  }
];

function Home() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);

  const getTrending = useCallback(async () => {
    try {
      const response = await api.get("/medicines");

      // Top 4 medicines by rating
      const top = [...response.data]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 4);

      setTrending(top);
    } catch (error) {
      console.log("Error fetching medicines:", error);
    }
  }, []);

  useAutoRefresh(getTrending, 15000);

  return (
    <div className="home-page">
      <section className="hero-section-full">
        <div className="announcement-bar">
          ✨ <strong>Limited Offer:</strong> Use code <code>PHARMA20</code> in
          your cart for 20% OFF your order | Free Express Delivery Over ₹499
        </div>

        <div className="hero-banner">
          <span className="hero-tag">🌿 Verified Clinical Formulations &amp; Supplies</span>

          <h1>
            Your Health, Our Priority — <br />
            <span>Medicine &amp; Wellness Delivered</span>
          </h1>

          <p>
            Explore authentic pharmaceuticals, OTC remedies, essential vitamins,
            and daily healthcare supplies curated for your family&apos;s well-being.
          </p>

          <div className="hero-buttons">
            <Link to="/medicines" className="hero-primary">
              Explore Medicines 💊
            </Link>

            <button
              type="button"
              className="hero-secondary"
              onClick={() => navigate("/medicines?category=Vitamins")}
            >
              View Immunity Care →
            </button>
          </div>

          <div className="hero-stats">
            <div><strong>500+</strong><span>Medicines</span></div>
            <div><strong>100%</strong><span>Genuine Stock</span></div>
            <div><strong>4.8 ⭐</strong><span>Patient Rating</span></div>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <span className="subtag">Departments</span>
          <h2>Shop By Category</h2>
        </div>

        <div className="category-grid">
          {categories.map((item) => (
            <div
              key={item.name}
              className="category-card"
              onClick={() => navigate(`/medicines?category=${encodeURIComponent(item.name)}`)}
            >
              <img src={item.image} alt={item.name} />

              <div className="category-overlay">
                <h3>{item.name}</h3>
                <p>{item.tagline}</p>
                <span>Explore →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-head row">
          <div>
            <span className="subtag">Patient Favourites</span>
            <h2>Top Rated Medicines</h2>
          </div>

          <Link to="/medicines" className="view-all">
            View All Medicines →
          </Link>
        </div>

        <div className="rooms-grid">
          {trending.map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} />
          ))}
        </div>
      </section>

      <section className="promo-banner">
        <span className="promo-tag">EXCLUSIVE OFFER</span>
        <h2>Flat 20% OFF On Your Medicine Order</h2>
        <p>Add medicines to your cart and apply this code before checkout:</p>
        <div className="coupon-box">PHARMA20</div>
        <Link to="/medicines" className="promo-btn">
          Claim Your Discount
        </Link>
      </section>

      <section className="home-section">
        <div className="section-head">
          <span className="subtag">Our Promise</span>
          <h2>Why Order With Us?</h2>
        </div>

        <div className="perks-grid">
          <div className="perk-box">
            <div>💊</div>
            <h3>Verified Medicines</h3>
            <p>Every formulation is sourced from licensed pharmaceutical brands.</p>
          </div>

          <div className="perk-box">
            <div>💰</div>
            <h3>Best Prices</h3>
            <p>Transparent pricing with clear savings shown before you pay.</p>
          </div>

          <div className="perk-box">
            <div>⚡</div>
            <h3>Fast Dispatch</h3>
            <p>Your order is confirmed immediately for cold-chain delivery.</p>
          </div>

          <div className="perk-box">
            <div>🔄</div>
            <h3>Easy Cancellation</h3>
            <p>Change of plans? Cancel from My Orders in one click.</p>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <span className="subtag">Sample Reviews</span>
          <h2>Trusted By Families</h2>
        </div>

        <div className="testimonials">
          <div className="testimonial">
            <div>⭐⭐⭐⭐⭐</div>
            <p>&quot;Genuine packaging, fast delivery and super easy checkout.&quot;</p>
            <h4>Aanya • Mumbai</h4>
          </div>

          <div className="testimonial">
            <div>⭐⭐⭐⭐⭐</div>
            <p>&quot;Paid with UPI in seconds and received my prescription invoice right away.&quot;</p>
            <h4>Rahul • Bengaluru</h4>
          </div>

          <div className="testimonial">
            <div>⭐⭐⭐⭐⭐</div>
            <p>&quot;Saved my parents&apos; monthly vitamins in Favorites for instant refills!&quot;</p>
            <h4>Pooja • Hyderabad</h4>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
