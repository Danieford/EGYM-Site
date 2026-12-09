import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({ plugins: [react()], server: { open: process.env.CI ? false : true, proxy: { "/api": "http://localhost:5000" } } });
