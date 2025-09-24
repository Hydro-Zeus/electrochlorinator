import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// export default defineConfig({
//   plugins: [react()],
//   base: '/',
//   resolve: {
//     alias: {
//       "@": resolve(__dirname, "src"),
//     },
//   },
//   server: {
//     host: '0.0.0.0',
//     port: 5004,
//     hmr: {
//       protocol: 'wss',
//       host: '143.110.188.102:5004',
//       port: 443,
//     }
//   }
// })

export default defineConfig({
  plugins: [react()],
  base: "/",
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  server: {
    host: "localhost",
    port: 7000,
  },
});
