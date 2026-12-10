import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ["egym.up.railway.app"],
    open: process.env.CI ? false : true,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});