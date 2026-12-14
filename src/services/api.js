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
    (isLocalhost ? "http://localhost:3000" : isRender ? "/api" : LIVE_RENDER_API),
  timeout: 65000
});

// Retry safe GET requests when Render Free Tier is waking up from inactivity sleep.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config) {
      return Promise.reject(error);
    }

    const method = (config.method || "get").toLowerCase();
    const status = error.response?.status;
    const isTransient = !error.response || status === 502 || status === 503 || status === 504;

    if (method === "get" && isTransient && (config.__retryCount || 0) < 2) {
      config.__retryCount = (config.__retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return api(config);
    }

    return Promise.reject(error);
  }
);

export function wakeUpBackend() {
  api.get("/medicines").catch(() => {
    // Silent warm-up request for Render Free Tier cold starts
  });
}

export default api;
