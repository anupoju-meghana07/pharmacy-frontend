import axios from "axios";

const isRender =
  typeof window !== "undefined" &&
  window.location.hostname.endsWith(".onrender.com");

// Uses the live API when VITE_API_URL is set (Netlify/Vercel),
// /api when served from the unified Render Node server,
// otherwise uses JSON Server running locally on port 3000.
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (isRender ? "/api" : "http://localhost:3000")
});

export default api;
