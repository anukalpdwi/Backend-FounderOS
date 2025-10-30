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

  React.useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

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