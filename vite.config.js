import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    /* Con el servidor levantado (npm start), /api responde en 3000 para que
       npm run dev siga usando la misma base de datos. */
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
  build: {
    rollupOptions: {
      input: "dev.html",
    },
  },
});
