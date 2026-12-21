import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RideAssistant } from "@/components/RideAssistant";
import Home from "./pages/Home";
import Booking from "./pages/Booking";
import Driver from "./pages/Driver";
import DriverRoute from "./pages/DriverRoute";
import Events from "./pages/Events";
import Auth from "./pages/Auth";
import Safety from "./pages/Safety";
import History from "./pages/History";
import Ride from "./pages/Ride";
import OAuthConsent from "./pages/OAuthConsent";
import NotFound from "./pages/NotFound";
import Index from "./pages/Index";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/driver" element={<Driver />} />
          <Route path="/driver/route" element={<DriverRoute />} />
          <Route path="/events" element={<Events />} />
          <Route path="/admin/events" element={<Events admin />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/about" element={<Index page="about" />} />
          <Route path="/privacy" element={<Index page="privacy" />} />
          <Route path="/terms" element={<Index page="terms" />} />
          <Route path="/history" element={<History />} />
          <Route path="/ride" element={<Ride />} />
          <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <RideAssistant />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
