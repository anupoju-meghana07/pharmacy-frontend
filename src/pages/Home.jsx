import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-theme">
      {/* GLOWING GREEN HERO CARD */}
      <div className="home-hero">
        <div className="hero-glow-circle"></div>
        <div className="hero-content">
          <span className="hero-pill">🌿 PharmaCare Portal</span>
          
          <h1 className="hero-headline">
            Pharmacy Management <span className="gradient-text">System</span>
          </h1>

          <p className="hero-subtext">
            Effortlessly track medicine inventory, monitor real-time stock levels, check expiry dates, and streamline pharmacy dispensing in one unified workspace.
          </p>

          <div className="hero-buttons">
            <Link to="/medicines" className="btn-glow">
              Browse Medicines &rarr;
            </Link>
            <Link to="/favorites" className="btn-glass">
              ❤ Saved Favorites
            </Link>
          </div>
        </div>
      </div>

      {/* 3 SLEEK HIGHLIGHT CARDS */}
      <div className="highlights-row">
        <div className="highlight-card">
          <div className="icon-wrapper emerald">⚡</div>
          <h3>Live Inventory</h3>
          <p>Instant visibility on unit availability, batch tracking, and expiry alerts.</p>
        </div>

        <div className="highlight-card">
          <div className="icon-wrapper teal">🔍</div>
          <h3>Smart Search</h3>
          <p>Quickly filter medications by category, brand, dosage form, and budget.</p>
        </div>

        <div className="highlight-card">
          <div className="icon-wrapper mint">🛡️</div>
          <h3>Verified Formulations</h3>
          <p>Standardized clinical information and manufacturer specs for safe dispensing.</p>
        </div>
      </div>

      {/* QUICK STATUS TICKER PILL */}
      <div className="quick-ticker">
        <span>💊 500+ Verified Medicines</span>
        <span className="dot">•</span>
        <span>📦 Real-Time Stock Updates</span>
        <span className="dot">•</span>
        <span>🌿 100% Reliable & Secure</span>
      </div>
    </div>
  );
}

export default Home;
