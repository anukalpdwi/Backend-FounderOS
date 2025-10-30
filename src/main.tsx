import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
// ThemeProvider is now handled within App.tsx
// import ThemeProvider from "./components/common/ThemeProvider.tsx";

createRoot(document.getElementById("root")!).render(
  // <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme"> // Removed from here
    <App />
  // </ThemeProvider>
);