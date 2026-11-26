import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import MedicineCard from "../components/MedicineCard.jsx";

function Home() {
  const navigate = useNavigate();
  const [featuredMedicines, setFeaturedMedicines] = useState([]);

  useEffect(() => {
    async function loadMedicines() {
      try {
        const response = await api.get("/medicines");
        if (response.data && response.data.length > 0) {
          setFeaturedMedicines(response.data.slice(0, 4));
        }
      } catch (error) {
        console.error("Could not load featured medicines for home page:", error);
      }
    }
    loadMedicines();
  }, []);

  const categories = [
    {
      name: "Pain & Fever Relief",
      tagline: "Paracetamol, Analgesics & Rapid Relief",
      image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600",
      query: "Pain Relief"
    },
    {
      name: "Vitamins & Supplements",
      tagline: "Vitamin C, Zinc & Daily Multi-Nutrients",
      image: "https://images.unsplash.com/photo-1577401239170-897942555fb3?w=600",
      query: "Vitamins"
    },
    {
      name: "Cough, Cold & Allergy",
      tagline: "Syrups, Inhalants & Antihistamines",
      image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=600",
      query: "Cough and Cold"
    },
    {
      name: "Digestive & Personal Care",
      tagline: "Antacids, ORS Hydration & Skin Wellness",
      image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=600",
      query: "Digestive Health"
    }
  ];

  return (
    <div className="home-page-container">
      {/* Announcement Bar */}
      <div className="home-top-announcement">
        <span>
          ✨ <strong>Special Healthcare Offer:</strong> Use code <code>PHARMA20</code> for 20% OFF | Free Express Delivery Over ₹499 | 24/7 Verified Pharmacist Care
        </span>
      </div>

      {/* Hero Banner Section */}
      <section className="hero-banner-section">
        <div className="hero-overlay-backdrop"></div>
        <div className="hero-content">
          <span className="hero-pill-tag">🌿 Verified Clinical Formulations & Supplies</span>
          <h1 className="hero-headline">
            Your Health, Our Priority — <br />
            <span>Medicine & Wellness Delivered</span>
          </h1>
          <p className="hero-subtext">
            Explore authentic pharmaceuticals, OTC remedies, essential vitamins, and clinical inventory supplies curated for your family's daily well-being.
          </p>

          <div className="hero-cta-group">
            <Link to="/medicines" className="hero-primary-cta">
              Explore Medicines 💊
            </Link>
            <button
              onClick={() => navigate("/medicines")}
              className="hero-secondary-cta"
            >
              Browse Departments →
            </button>
          </div>

          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <strong>500+</strong>
              <span>Verified Medicines</span>
            </div>
            <div className="hero-stat-item">
              <strong>100%</strong>
              <span>Batch & Expiry Checked</span>
            </div>
            <div className="hero-stat-item">
              <strong>99.8%</strong>
              <span>On-Time Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Shop By Category Section */}
      <section className="categories-showcase-section">
        <div className="section-header-centered">
          <span className="section-subtitle">Curated Healthcare</span>
          <h2 className="section-title">Shop By Department</h2>
          <p className="section-desc">Handpicked clinical formulations organized for fast, accurate health care</p>
        </div>

        <div className="category-grid">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="category-card"
              onClick={() => navigate("/medicines")}
            >
              <img src={cat.image} alt={cat.name} className="category-card-image" />
              <div className="category-card-overlay">
                <h3>{cat.name}</h3>
                <p>{cat.tagline}</p>
                <span className="cat-explore-btn">Browse Products →</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending / Featured Medicines Section */}
      {featuredMedicines.length > 0 && (
        <section className="trending-products-section">
          <div className="trending-header-bar">
            <div>
              <span className="section-subtitle">Must-Haves</span>
              <h2 className="section-title">Trending Medicines This Week</h2>
              <p className="section-desc">Top prescribed and frequently refilled medical essentials</p>
            </div>
            <Link to="/medicines" className="view-all-link">
              View All Medicines (10+) →
            </Link>
          </div>

          <div className="products">
            {featuredMedicines.map((medicine) => (
              <MedicineCard key={medicine.id} medicine={medicine} />
            ))}
          </div>
        </section>
      )}

      {/* Promo Banner / Flash Deal */}
      <section className="promo-banner-section">
        <div className="promo-banner-content">
          <span className="promo-badge">EXCLUSIVE FLASH DISCOUNT</span>
          <h2>Save Flat 20% on Monthly Medicines & Prescriptions</h2>
          <p>
            From everyday pain relief to chronic prescription refills and immunity boosters. Use coupon code during checkout:
          </p>
          <div className="promo-coupon-box">
            <span className="coupon-code">PHARMA20</span>
            <span className="coupon-desc">Applies to all medicines & healthcare products</span>
          </div>
          <div>
            <Link to="/medicines" className="promo-cta-btn">
              Claim Your Discount Now
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-us-section">
        <div className="section-header-centered">
          <span className="section-subtitle">Our Promise</span>
          <h2 className="section-title">Why Choose PharmaCare?</h2>
        </div>

        <div className="perks-four-grid">
          <div className="perk-box">
            <div className="perk-circle-icon">💊</div>
            <h3>100% Authentic Medicines</h3>
            <p>Directly sourced from licensed pharmaceutical manufacturers like Cipla, Abbott, GSK & Micro Labs.</p>
          </div>

          <div className="perk-box">
            <div className="perk-circle-icon">⚡</div>
            <h3>Express 2-Hour Delivery</h3>
            <p>Fast doorstep delivery with temperature-safe cold-chain packaging for sensitive medicines.</p>
          </div>

          <div className="perk-box">
            <div className="perk-circle-icon">💳</div>
            <h3>Safe & Flexible Payments</h3>
            <p>Pay effortlessly with UPI, credit/debit cards, Net Banking, or Cash on Delivery at your door.</p>
          </div>

          <div className="perk-box">
            <div className="perk-circle-icon">🛡️</div>
            <h3>Batch & Expiry Traceability</h3>
            <p>100% batch traceability with automated expiry warnings to ensure patient safety always.</p>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="testimonials-section">
        <div className="section-header-centered">
          <span className="section-subtitle">Real Experiences</span>
          <h2 className="section-title">Trusted by 25,000+ Happy Families</h2>
        </div>

        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testi-rating">⭐⭐⭐⭐⭐</div>
            <p className="testi-text">
              "PharmaCare made getting my mother's monthly prescription so seamless. Dolo 650 and Digene arrived within 2 hours, perfectly packaged with fresh expiry dates!"
            </p>
            <div className="testi-author">
              <div className="author-avatar">AM</div>
              <div>
                <h4>Aanya Malhotra</h4>
                <span>Verified Patient • Mumbai</span>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testi-rating">⭐⭐⭐⭐⭐</div>
            <p className="testi-text">
              "Super fast search and filter options! I found my specific multivitamin instantly and paid with UPI. Genuine medicine and prompt support."
            </p>
            <div className="testi-author">
              <div className="author-avatar">RS</div>
              <div>
                <h4>Rahul Sharma</h4>
                <span>Verified Patient • Bengaluru</span>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testi-rating">⭐⭐⭐⭐⭐</div>
            <p className="testi-text">
              "The coupon code PHARMA20 saved me a significant amount on our family first-aid refill. Outstanding platform and very courteous pharmacists!"
            </p>
            <div className="testi-author">
              <div className="author-avatar">PK</div>
              <div>
                <h4>Pooja Kulkarni</h4>
                <span>Verified Patient • Hyderabad</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
