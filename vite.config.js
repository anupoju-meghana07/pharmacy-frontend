import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const backendTarget = globalThis.process?.env?.VITE_BACKEND_TARGET || 'http://127.0.0.1:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/db-health': {
        target: backendTarget,
        changeOrigin: true,
      },
    },
  },
});
