import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL || "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/vue") || id.includes("pinia")) {
            return "vue-vendor";
          }
          if (id.includes("@heroicons") || id.includes("vue-toastification")) {
            return "ui-vendor";
          }
          if (id.includes("axios") || id.includes("@vueuse")) {
            return "util-vendor";
          }
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
