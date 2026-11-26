import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all addresses for easy phone testing on LAN
    port: 5173,
    allowedHosts: true // Allow localtunnel and external tunnel hosts
  }
});
