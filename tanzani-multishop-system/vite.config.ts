import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // server: {
  //   host: true,          // allow external access
  //   port: 5173,
  //   strictPort: true,
  //   allowedHosts: ['all', '95fa-197-186-8-175.ngrok-free.app'],
  //   hmr: {
  //     protocol: "wss",
  //     host: "5fa-197-186-8-175.ngrok-free.app", // <-- YOUR NGROK DOMAIN
  //     port: 5173,
  //   },
  // },
  server: {
    // Listen on all network interfaces (LAN, public addresses, etc.)
    host: true, // or '0.0.0.0'

    // Allow the server to respond to requests from any hostnames.
    // WARNING: This is a security risk in public/untrusted environments.
    allowedHosts: true,
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8001",
        changeOrigin: true,
        secure: false,
      }
    },
    hmr: false
  },

})