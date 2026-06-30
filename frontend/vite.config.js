import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuration Vite : en dev, proxy /api vers le backend central
// pour eviter les soucis CORS pendant le developpement local.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
