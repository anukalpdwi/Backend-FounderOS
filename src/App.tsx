import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/common/Layout";
import Dashboard from "./pages/Dashboard";
import SalesAgent from "./pages/SalesAgent";
import CMOAgent from "./pages/CMOAgent";
import CFOAgent from "./pages/CFOAgent";
import HRAgent from "./pages/HRAgent";
import CEOAgent from "./pages/CEOAgent";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { useAppStore } from "./lib/store"; // Import useAppStore
import React from "react"; // Import React for useEffect

const queryClient = new QueryClient();

const App = () => {
  const fetchInitialData = useAppStore((state) => state.fetchInitialData);
  const isLoading = useAppStore((state) => state.isLoading); // Get isLoading state
  const hasError = useAppStore((state) => state.hasError);   // Get hasError state

  React.useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950 text-white">
        <p className="text-xl">Loading application data...</p>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950 text-red-400">
        <p className="text-xl text-center p-4">Error loading application. Please check your Supabase configuration (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY in .env) and try again.</p>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/ceo" element={<CEOAgent />} />
              <Route path="/sales" element={<SalesAgent />} />
              <Route path="/cmo" element={<CMOAgent />} />
              <Route path="/cfo" element={<CFOAgent />} />
              <Route path="/hr" element={<HRAgent />} />
              <Route path="/settings" element={<Settings />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;