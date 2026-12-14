import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/layout.css";

function Footer() {
  function handleSubscribe(e) {
    e.preventDefault();

    toast.success("Thank you for subscribing! Use coupon PHARMA20 for 20% off.");
    e.target.reset();
  }

  return (
    <footer className="site-footer">
      <div className="footer-perks">
        <div className="perk-item">
          <span>💊</span>
          <div>
            <h4>100% Authentic Medicines</h4>
            <p>Sourced directly from licensed manufacturers</p>
          </div>
        </div>

        <div className="perk-item">
          <span>🔄</span>
          <div>
            <h4>Easy Order Cancellation</h4>
            <p>Cancel any pending order from My Orders</p>
          </div>
        </div>

        <div className="perk-item">
          <span>🔒</span>
          <div>
            <h4>Secure Payments</h4>
            <p>Cards, UPI, Net Banking or Cash on Delivery</p>
          </div>
        </div>

        <div className="perk-item">
          <span>🩺</span>
          <div>
            <h4>24/7 Pharmacist Support</h4>
            <p>Trusted clinical guidance whenever you need</p>
          </div>
        </div>
      </div>

      <div className="footer-main">
        <div className="footer-col">
          <h2>PharmaCare</h2>
          <p>
            Explore authentic formulations, daily vitamins, and healthcare
            essentials. Order in seconds and track doorstep delivery with
            peace of mind.
          </p>
        </div>

        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/medicines">All Medicines</Link></li>
            <li><Link to="/favorites">My Favorites</Link></li>
            <li><Link to="/cart">Medicine Cart</Link></li>
            <li><Link to="/orders">My Orders</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Categories</h3>
          <ul>
            <li><Link to="/medicines?category=Pain%20Relief">Pain Relief</Link></li>
            <li><Link to="/medicines?category=Vitamins">Vitamins &amp; Supplements</Link></li>
            <li><Link to="/medicines?category=Cough%20and%20Cold">Cough &amp; Cold</Link></li>
            <li><Link to="/medicines?category=Digestive%20Health">Digestive Health</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Join Our Health Club</h3>
          <p>Get early access to healthcare deals and 20% off your first order.</p>

          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email"
              required
            />
            <button type="submit">Join</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} PharmaCare. All rights reserved.</p>

        <div className="pay-badges">
          <span>💳 Visa</span>
          <span>💳 Mastercard</span>
          <span>⚡ UPI</span>
          <span>🏦 Net Banking</span>
          <span>💊 Cash on Delivery</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
