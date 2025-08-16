import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { useCapacitorIntegration } from "@/components/CapacitorIntegration";
import NetworkStatus from "@/components/NetworkStatus";
import PrivacyConsentModal from "@/components/PrivacyConsentModal";
import { PrivacyManager, SecurityAudit } from "@/lib/security";

import Home from "@/pages/home";


import WhyInquiry from "@/pages/why-inquiry";
import Uncertainty from "@/pages/uncertainty";
import PhilosopherSelection from "@/pages/philosopher-selection";
import PhilosophersSure from "@/pages/philosophers-sure";
import PhilosophersNone from "@/pages/philosophers-none";
import NonePhilosophers from "@/pages/none-philosophers";
import Foundations from "@/pages/foundations";
import FoundationDialogue from "@/pages/foundation-dialogue";
import ScientificLens from "@/pages/scientific-lens";
import ScientificDialogue from "@/pages/scientific-dialogue";
import MysteryExploration from "@/pages/mystery-exploration";
import ArchitectureInquiry from "@/pages/architecture-inquiry";
import ArchitectureExploration from "@/pages/architecture-exploration";
import ArchitectureCategory from "@/pages/architecture-category";
import SystemicDesign from "@/pages/systemic-design";
import DeeperThinking from "@/pages/deeper-thinking";
import SystemicDialogue from "@/pages/systemic-dialogue";
import CriticalFoundation from "@/pages/critical-foundation";
import CriticalThinkers from "@/pages/critical-thinkers";
import CriticalDialogue from "@/pages/critical-dialogue";
import Dot from "@/pages/dot";
import DotChoice from "@/pages/dot-choice";
import ConnectingDots from "@/pages/connecting-dots";
import ConnectingChoice from "@/pages/connecting-choice";
import AddingDots from "@/pages/adding-dots";
import AnalyzingDots from "@/pages/analyzing-dots";
import DisagreeingAll from "@/pages/disagreeing-all";
import Dialogue from "@/pages/dialogue";
import Journal from "@/pages/journal";
import Library from "@/pages/library";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";
import BottomNavigation from "@/components/bottom-navigation";
import UncertaintyDialogue from "@/pages/uncertainty-dialogue";

interface RouterProps {
  onShowBottomNav: () => void;
}

function Router({ onShowBottomNav }: RouterProps) {
  const [location, setLocation] = useLocation();
  
  useEffect(() => {
    // Force navigation to home on app restart (when component mounts)
    // Only redirect if not already on home page
    if (location !== '/') {
      setLocation('/');
    }
  }, []); // Empty dependency array ensures this runs only once on mount

  const HomeWithProps = () => <Home onShowBottomNav={onShowBottomNav} />;

  return (
    <Switch>
      <Route path="/" component={HomeWithProps} />

      <Route path="/why-inquiry" component={WhyInquiry} />
      <Route path="/uncertainty" component={Uncertainty} />
      <Route path="/philosophers" component={PhilosopherSelection} />
      <Route path="/philosophers-sure" component={PhilosophersSure} />
      <Route path="/philosophers-none" component={NonePhilosophers} />
      <Route path="/foundations" component={Foundations} />
      <Route path="/foundation-dialogue/:question" component={FoundationDialogue} />
      <Route path="/scientific-lens" component={ScientificLens} />
      <Route path="/scientific-dialogue/:scientist" component={ScientificDialogue} />
      <Route path="/mystery-exploration" component={MysteryExploration} />
      <Route path="/architecture-inquiry" component={ArchitectureInquiry} />
      <Route path="/architecture-exploration" component={ArchitectureExploration} />
      <Route path="/architecture-category/:category" component={ArchitectureCategory} />
      <Route path="/systemic-design" component={SystemicDesign} />
      <Route path="/deeper-thinking" component={DeeperThinking} />
      <Route path="/systemic-dialogue/:philosopher" component={SystemicDialogue} />
      <Route path="/critical-foundation" component={CriticalFoundation} />
      <Route path="/critical-thinkers" component={CriticalThinkers} />
      <Route path="/critical-dialogue/:id" component={CriticalDialogue} />
      <Route path="/dot" component={Dot} />
      <Route path="/dot-choice" component={DotChoice} />
      <Route path="/connecting-dots" component={ConnectingDots} />
      <Route path="/connecting-choice" component={ConnectingChoice} />
      <Route path="/adding-dots" component={AddingDots} />
      <Route path="/analyzing-dots" component={AnalyzingDots} />
      <Route path="/disagreeing-all" component={DisagreeingAll} />
      <Route path="/dialogue/:philosopher" component={Dialogue} />
      <Route path="/uncertainty-dialogue/:id" component={UncertaintyDialogue} />
      <Route path="/journal" component={Journal} />
      <Route path="/library" component={Library} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize Capacitor integration
  useCapacitorIntegration();
  
  const [isStandalone, setIsStandalone] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showBottomNav, setShowBottomNav] = useState(false);
  const [showPrivacyConsent, setShowPrivacyConsent] = useState(false);
  const [hasValidConsent, setHasValidConsent] = useState(false);

  useEffect(() => {
    // Check if app is running as PWA
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);
    
    // Check privacy consent status
    const consentStatus = PrivacyManager.hasConsent();
    setHasValidConsent(consentStatus);
    
    // Show privacy consent modal if needed
    if (!consentStatus) {
      setShowPrivacyConsent(true);
    }
    
    // Log security initialization
    SecurityAudit.log('APP_INIT', {
      standalone: window.matchMedia('(display-mode: standalone)').matches,
      hasConsent: consentStatus
    });
  }, []);

  const handleConsentGiven = (preferences: any) => {
    setHasValidConsent(true);
    setShowPrivacyConsent(false);
    SecurityAudit.log('CONSENT_GIVEN', { preferences });
  };

  if (showWelcome) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WelcomeScreen onComplete={() => setShowWelcome(false)} />
          <PrivacyConsentModal
            isOpen={showPrivacyConsent}
            onClose={() => setShowPrivacyConsent(false)}
            onConsent={handleConsentGiven}
          />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className={`min-h-screen cosmic-bg text-soft-white ${isStandalone ? 'pb-safe' : ''}`}>
          <NetworkStatus />
          <Router onShowBottomNav={() => setShowBottomNav(true)} />
          {showBottomNav && <BottomNavigation />}
          <Toaster />
          <PrivacyConsentModal
            isOpen={showPrivacyConsent}
            onClose={() => setShowPrivacyConsent(false)}
            onConsent={handleConsentGiven}
          />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
