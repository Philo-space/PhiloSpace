import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function PhilosopherSelection() {
  const [, setLocation] = useLocation();
  const [showOptions, setShowOptions] = useState(false);
  const { goBack } = useNavigationHistory();

  const handleArchitectureSearch = () => {
    setLocation("/architecture-exploration");
  };

  const handleSystemicDesign = () => {
    setLocation("/systemic-design");
  };

  const handleCriticalInvestigation = () => {
    setLocation("/critical-foundation");
  };

  if (!showOptions) {
    return (
      <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
          <button 
            onClick={() => setLocation('/')}
            className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-how-intro">
            How?
          </h1>
          <div className="w-16"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl w-full text-center"
          >
            <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-12 backdrop-blur-sm">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-3xl font-bold text-cosmic-cyan mb-8" 
                data-testid="text-universe-mystery"
              >
                The universe is full of mystery.
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-ready-deeper"
              >
                Ready to go deeper?
              </motion.p>
              
              {/* Animated dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="flex justify-center mb-8"
              >
                <motion.button
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  onClick={() => setShowOptions(true)}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-lg text-cosmic-cyan"
                data-testid="text-click-here"
              >
                Please click here
              </motion.p>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30 relative z-10">
        <button 
          onClick={() => setLocation('/')}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-how">
          How?
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-lg w-full"
        >
          <DialogueBubble className="text-center">
            <div className="space-y-6">
              <button 
                onClick={handleArchitectureSearch}
                className="modern-button modern-button-secondary w-full hover-lift tap-scale"
                data-testid="button-architecture-search"
              >
                In search for architecture of all things
              </button>
              <button 
                onClick={handleSystemicDesign}
                className="modern-button modern-button-primary w-full hover-lift tap-scale"
                data-testid="button-systemic-design"
              >
                Getting to know the systemic design
              </button>
              <button 
                onClick={handleCriticalInvestigation}
                className="modern-button modern-button-secondary w-full hover-lift tap-scale"
                data-testid="button-critical-investigation"
              >
                Critical way of investigating
              </button>
            </div>
          </DialogueBubble>
        </motion.div>
      </main>
    </div>
  );
}