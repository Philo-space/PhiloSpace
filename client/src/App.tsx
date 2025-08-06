import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";

import Home from "@/pages/home";
import Universe from "@/pages/universe";
import WhyInquiry from "@/pages/why-inquiry";
import Uncertainty from "@/pages/uncertainty";
import PhilosopherSelection from "@/pages/philosopher-selection";
import SocratesDialogue from "@/pages/socrates-dialogue";
import Journal from "@/pages/journal";
import Library from "@/pages/library";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";
import BottomNavigation from "@/components/bottom-navigation";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/universe" component={Universe} />
      <Route path="/why-inquiry" component={WhyInquiry} />
      <Route path="/uncertainty" component={Uncertainty} />
      <Route path="/philosophers" component={PhilosopherSelection} />
      <Route path="/dialogue/socrates" component={SocratesDialogue} />
      <Route path="/journal" component={Journal} />
      <Route path="/library" component={Library} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if app is running as PWA
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className={`min-h-screen cosmic-bg text-soft-white ${isStandalone ? 'pb-safe' : ''}`}>
          <Router />
          <BottomNavigation />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
