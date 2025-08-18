import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function WhyInquiry() {
  const [, setLocation] = useLocation();
  const [showOptions, setShowOptions] = useState(false);
  const { goBack } = useNavigationHistory();

  const handleBack = () => {
    // Force navigation back to home page
    setLocation('/');
  };

  const handleNotSure = () => {
    setLocation("/uncertainty");
  };

  const handleSure = () => {
    setLocation("/philosophers-sure");
  };

  const handleNone = () => {
    setLocation("/philosophers-none");
  };

  if (!showOptions) {
    return (
      <div className="min-h-screen cosmic-bg text-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-8 border-b border-gray-700/30">
          <button 
            onClick={handleBack}
            className="icon-nav hover-lift tap-scale p-2 rounded-lg"
            data-testid="button-back"
          >
            <ArrowLeft className="icon-nav" />
          </button>
          <h1 className="text-page-header text-cyan-400" data-testid="title-why-intro">
            Why?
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
            <div className="modern-card">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-page-header text-cyan-400 mb-8" 
                data-testid="text-why-choose"
              >
                Why do you choose "why"?
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-instruction mb-12"
                data-testid="text-conscious-choice"
              >
                Was it your conscious choice of curious subconsciousness?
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
                className="text-instruction text-cyan-400"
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
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-8 border-b border-gray-700/30">
        <button 
          onClick={handleBack}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        <h1 className="text-page-header text-cyan-400" data-testid="title-why">
          Why?
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-lg w-full"
        >
          <DialogueBubble className="text-center">
            <div className="space-y-6">
              <button 
                onClick={handleNotSure}
                className="modern-button modern-button-secondary w-full hover-lift tap-scale"
                data-testid="button-not-sure"
              >
                Not sure
              </button>
              <button 
                onClick={handleSure}
                className="modern-button modern-button-primary w-full hover-lift tap-scale"
                data-testid="button-sure"
              >
                Sure
              </button>
              <button 
                onClick={handleNone}
                className="modern-button modern-button-secondary w-full hover-lift tap-scale"
                data-testid="button-none"
              >
                None
              </button>
            </div>
          </DialogueBubble>
        </motion.div>
      </main>
    </div>
  );
}
