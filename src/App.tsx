import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navigation from "./components/Navigation";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PlatePlannerPage from "./pages/PlatePlannerPage";
import StandardCurveFitterPage from "./pages/StandardCurveFitterPage";
import MixDilutionCalculatorPage from "./pages/MixDilutionCalculatorPage";
import MultiStepDilutionCalculatorPage from "./pages/MultiStepDilutionCalculatorPage";
import SerialDilutionCalculatorPage from "./pages/SerialDilutionCalculatorPage";
import AutoCellViabilityCalculatorPage from "./pages/AutoCellViabilityCalculatorPage";
import SequentialTimerPage from "./pages/SequentialTimerPage";
import QPCRNormalizationPage from "./pages/QPCRNormalizationPage";
import SolutionMixturesCalculatorPage from "./pages/SolutionMixturesCalculatorPage";
import ContactPage from "./components/ContactPage";
import AboutPage from "./pages/AboutPage";
import LuckyWheelPage from "./pages/LuckyWheelPage";
import TarotPage from "./pages/TarotPage";
import ToolsPage from "./pages/ToolsPage";
import { SafariWarningModal } from "./components/SafariWarningModal";
import { isSafari } from "./lib/browserDetection";

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function ConditionalNavigation() {
  const location = useLocation();
  const showNavigation = location.pathname === '/contact';
  
  return showNavigation ? <Navigation /> : null;
}

const App = () => {
  const [showSafariWarning, setShowSafariWarning] = useState(false);
  const [hasShownWarning, setHasShownWarning] = useState(false);

  useEffect(() => {
    if (!hasShownWarning && isSafari()) {
      setShowSafariWarning(true);
      setHasShownWarning(true);
    }
  }, [hasShownWarning]);

  const handleWarningClose = (open: boolean) => {
    setShowSafariWarning(open);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <SafariWarningModal open={showSafariWarning} onOpenChange={handleWarningClose} />
        <BrowserRouter>
          <ConditionalNavigation />
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/tools/plate-planner" element={<PlatePlannerPage />} />
            <Route path="/tools/standard-curve-fitter" element={<StandardCurveFitterPage />} />
            <Route path="/tools/mix-dilution-calculator" element={<MixDilutionCalculatorPage />} />
            <Route path="/tools/multi-step-dilution-calculator" element={<MultiStepDilutionCalculatorPage />} />
            <Route path="/tools/serial-dilution-calculator" element={<SerialDilutionCalculatorPage />} />
            <Route path="/tools/auto-cell-viability-calculator" element={<AutoCellViabilityCalculatorPage />} />
            <Route path="/tools/sequential-timer" element={<SequentialTimerPage />} />
            <Route path="/tools/qpcr-normalization" element={<QPCRNormalizationPage />} />
            <Route path="/tools/solution-mixtures-calculator" element={<SolutionMixturesCalculatorPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/lucky-wheel" element={<LuckyWheelPage />} />
            <Route path="/tarot" element={<TarotPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
