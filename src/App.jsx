import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="main-content-area">
        <AppRoutes />
      </main>

      <Footer />
    </div>
  );
}

export default App;
