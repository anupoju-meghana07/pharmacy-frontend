import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      {/* 4 Top Health & Delivery Guarantees */}
      <div className="footer-top-banner">
        <div className="footer-perk-item">
          <span className="perk-icon">🚚</span>
          <div>
            <h4>Free Express Shipping</h4>
            <p>On all medicine orders above ₹499 across India</p>
          </div>
        </div>

        <div className="footer-perk-item">
          <span className="perk-icon">🛡️</span>
          <div>
            <h4>100% Genuine Medicines</h4>
            <p>Directly sourced from licensed pharma brands</p>
          </div>
        </div>

        <div className="footer-perk-item">
          <span className="perk-icon">🔒</span>
          <div>
            <h4>Safe & Secure Checkout</h4>
            <p>UPI, Cards, Net Banking & Cash on Delivery</p>
          </div>
        </div>

        <div className="footer-perk-item">
          <span className="perk-icon">👨‍⚕️</span>
          <div>
            <h4>Expert Pharmacist Care</h4>
            <p>Dosage guidance & prescription support 24/7</p>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="footer-main">
        <div className="footer-col brand-col">
          <h2 className="footer-logo">💊 PharmaCare</h2>
          <p className="footer-desc">
            Your trusted digital pharmacy portal providing authentic medications, cold-chain storage delivery, and intelligent healthcare inventory management for modern clinics and families.
          </p>
          <div className="social-links-row">
            <span className="social-circle">🏥</span>
            <span className="social-circle">📘</span>
            <span className="social-circle">🐦</span>
            <span className="social-circle">💬</span>
          </div>
        </div>

        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/medicines">All Medicines</Link></li>
            <li><Link to="/favorites">My Wishlist</Link></li>
            <li><Link to="/add-medicine">Add Medicine</Link></li>
            <li><Link to="/login">Staff Portal</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Top Categories</h3>
          <ul>
            <li><Link to="/medicines">Pain & Fever Relief</Link></li>
            <li><Link to="/medicines">Vitamins & Immunity</Link></li>
            <li><Link to="/medicines">Cough & Cold Syrups</Link></li>
            <li><Link to="/medicines">Digestive & Antacids</Link></li>
            <li><Link to="/medicines">Allergy & Antihistamines</Link></li>
          </ul>
        </div>

        <div className="footer-col newsletter-col">
          <h3>Join The Health Club</h3>
          <p>Get exclusive early alerts on essential medicine stock, monthly discounts, and flat 20% off your prescription.</p>
          <form
            className="footer-newsletter-form"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thank you for subscribing! Your 20% health coupon code is: PHARMA20");
            }}
          >
            <input
              type="email"
              placeholder="Enter your email address"
              required
            />
            <button type="submit">Subscribe</button>
          </form>
          <p className="security-tagline">🔒 Your medical privacy is strictly respected. No spam ever.</p>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} PharmaCare Management System. All Rights Reserved. Verified Clinical Standards.</p>
        <div className="payment-badges-row">
          <span className="pay-badge">💳 VISA</span>
          <span className="pay-badge">💳 MasterCard</span>
          <span className="pay-badge">📱 UPI / GPay</span>
          <span className="pay-badge">💵 Cash on Delivery</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
