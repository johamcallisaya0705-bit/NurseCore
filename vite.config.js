import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  server: {
    open: "/index.html",
    port: 5173,
  },
  build: {
    rollupOptions: {
      input: {
        login: resolve(__dirname, "index.html"),
        registro: resolve(__dirname, "registro.html"),
        dashboard: resolve(__dirname, "dashboard.html"),
      },
    },
  },
});
