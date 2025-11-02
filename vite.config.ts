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
      // Removed '/api' proxy for CMO content generation as it's now simulated directly
      // New proxy for the Telegram-to-Email workflow
      '/api/telegram-email': {
        target: 'https://sourabhmajhee.app.n8n.cloud/webhook/861859ea-b934-4b3e-9fb0-2138d2ae65d2/webhook',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/telegram-email/, ''), // Remove /api/telegram-email prefix
      },
      // New proxy for the Send Email workflow
      '/api/send-email': {
        target: 'https://anukalpdwi.app.n8n.cloud/webhook/send-email', // Updated to user's production URL
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/send-email/, ''), // Remove /api/send-email prefix
      },
      // New proxy for CEO Email Draft Generation
      '/api/ceo/generate-email-draft': {
        target: 'https://anukalpdwi.app.n8n.cloud/webhook/ceo/generate-email-draft',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ceo\/generate-email-draft/, ''),
      },
      // New proxy for CEO Report Generation
      '/api/ceo/generate-report': {
        target: 'https://anukalpdwi.app.n8n.cloud/webhook/ceo/generate-report', // IMPORTANT: Replace with your n8n webhook base URL
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ceo\/generate-report/, ''),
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