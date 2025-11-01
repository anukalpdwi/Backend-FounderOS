import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Proxy requests starting with /api to the n8n webhook base URL
      '/api': {
        target: 'https://anukalpdwi.app.n8n.cloud/webhook',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), // Remove /api prefix when forwarding to n8n
      },
      // New proxy for the Telegram-to-Email workflow
      '/api/telegram-email': {
        target: 'https://sourabhmajhee.app.n8n.cloud/webhook/861859ea-b934-4b3e-9fb0-2138d2ae65d2/webhook',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/telegram-email/, ''), // Remove /api/telegram-email prefix
      },
    },
  },
  plugins: [dyadComponentTagger(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));