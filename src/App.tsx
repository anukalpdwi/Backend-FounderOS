import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@radix-ui/react-tooltip"; // Corrected import
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Layout from "./components/common/Layout";
import Index from "./pages/Index"; // Import the new Index page
import SalesAgent from "./pages/SalesAgent";
import CMOAgent from "./pages/CMOAgent";
import CFOAgent from "./pages/CFOAgent";
import HRAgent from "./pages/HRAgent";
import CEOAgent from "./pages/CEOAgent";
import CEODashboard from "./pages/CEODashboard"; // Import the new CEO Dashboard page
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { useAppStore } from "./lib/store";
import React from "react";
import ThemeProvider from "./components/common/ThemeProvider"; // Import ThemeProvider
import { seedAllData } from "./lib/seedData"; // Import seedAllData
import ContentCalendarPage from "./pages/ContentCalendarPage"; // Import new ContentCalendarPage
import LoadingSpinner from "./components/common/LoadingSpinner"; // Import LoadingSpinner
import ErrorDisplay from "./components/common/ErrorDisplay"; // Import ErrorDisplay

// Clerk imports
import { ClerkProvider, SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import SSOCallback from "./pages/SSOCallback";

const queryClient = new QueryClient();

// Ensure Clerk environment variable is set
if (!import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY environment variable.");
}

const ClerkWithRoutes = () => {
  const navigate = useNavigate();
  const fetchInitialData = useAppStore((state) => state.fetchInitialData);
  const clearAllState = useAppStore((state) => state.clearAllState); // Get clearAllState from store
  const isLoading = useAppStore((state) => state.isLoading);
  const hasError = useAppStore((state) => state.hasError);

  React.useEffect(() => {
    const initializeData = async () => {
      if (import.meta.env.DEV) { // Only seed in development
        await seedAllData();
      }
      fetchInitialData();
    };
    initializeData();
  }, [fetchInitialData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950 text-white">
        <LoadingSpinner size="xl" text="Loading application data..." />
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-950">
        <ErrorDisplay
          message="Error loading application. Please ensure your Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are correctly set in your .env file and try again."
          onRetry={fetchInitialData}
          className="max-w-lg"
        />
      </div>
    );
  }

  return (
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      navigate={(to) => navigate(to)}
      afterSignOutUrl="/sign-in" // Redirect to sign-in after logout
      onSignOutUrl={() => { // Clear state before redirect
        clearAllState();
        return "/sign-in"; // Ensure redirect happens
      }}
    >
      <Routes>
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />
        <Route path="/sso-callback" element={<SSOCallback />} />

        <Route
          path="/*"
          element={
            <>
              <SignedIn>
                <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Index />} /> {/* New homepage route */}
                      <Route path="/ceodashboard" element={<CEODashboard />} /> {/* New CEO Dashboard route */}
                      <Route path="/ceoagent" element={<CEOAgent />} />
                      <Route path="/salesagent" element={<SalesAgent />} />
                      <Route path="/cmoagent" element={<CMOAgent />} />
                      <Route path="/cmoagent/calendar" element={<ContentCalendarPage />} /> {/* New Content Calendar Page route */}
                      <Route path="/cfoagent" element={<CFOAgent />} />
                      <Route path="/hragent" element={<HRAgent />} />
                      <Route path="/settings" element={<Settings />} />
                      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Layout>
                </ThemeProvider>
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />
      </Routes>
    </ClerkProvider>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ClerkWithRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;