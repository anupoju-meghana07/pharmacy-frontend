import axios from "axios";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const isRender =
  typeof window !== "undefined" &&
  window.location.hostname.endsWith(".onrender.com");

export const LIVE_RENDER_API = "https://pharmacy-backend-j1ll.onrender.com";

// Uses VITE_API_URL when explicitly set, localhost:3000 in local dev,
// /api on a unified Render app, or the live Render JSON Server backend on Netlify/Vercel.
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (isLocalhost ? "http://localhost:3000" : isRender ? "/api" : LIVE_RENDER_API)
});

export default api;
