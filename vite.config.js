import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // Proxy /api requests to the Express backend during development.
    // Vite serves the frontend on :5173, Express runs on :3001.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
