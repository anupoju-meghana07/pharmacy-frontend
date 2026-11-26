import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="main-content-area">
        <AppRoutes />
      </main>
    </div>
  );
}

export default App;
