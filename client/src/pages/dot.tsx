import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function Dot() {
  const [, setLocation] = useLocation();
  const [showContent, setShowContent] = useState(false);

  const handleDotClick = () => {
    setShowContent(true);
  };

  const handleBack = () => {
    setLocation("/");
  };

  const handleContinue = () => {
    setLocation("/dot-choice");
  };

  if (!showContent) {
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
          <h1 className="text-page-header text-cyan-400" data-testid="title-dot-intro">
            Land of deeper thinking
          </h1>
          <div className="w-20" />
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-8 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-2xl w-full"
          >
            <div className="modern-card">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-page-header text-cyan-400 mb-8" 
                data-testid="text-gateway"
              >
                Gateway to deeper thinking
              </motion.h2>
              
              {/* Animated dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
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
                  onClick={handleDotClick}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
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
        <h1 className="text-page-header text-cyan-400" data-testid="title-dot">
          Land of deeper thinking
        </h1>
        <div className="w-20" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-page-header text-white mb-6" data-testid="title-universe-dot">
            The universe is the dot.
          </h2>
          <h3 className="text-instruction text-gray-300 mb-12" data-testid="title-live-inside">
            We live inside the universe.
          </h3>
        </motion.div>

        {/* Glowing Dot - Center */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="relative mb-12"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleContinue}
            className="relative w-32 h-32 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full shadow-2xl hover-lift"
            data-testid="button-universe-dot"
          >
            {/* Multiple pulsating dots effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full animate-pulse opacity-75"></div>
            <div className="absolute inset-2 bg-gradient-to-br from-blue-300 to-cyan-400 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute inset-4 bg-gradient-to-br from-blue-200 to-cyan-300 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
            
            {/* Pulsing rings */}
            <div className="absolute inset-0 rounded-full border-2 border-blue-400/30 animate-ping"></div>
            <div className="absolute -inset-4 rounded-full border border-blue-300/20 animate-ping" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute -inset-8 rounded-full border border-blue-200/10 animate-ping" style={{animationDelay: '1s'}}></div>
            <div className="absolute -inset-12 rounded-full border border-cyan-200/5 animate-ping" style={{animationDelay: '1.5s'}}></div>
          </motion.button>
        </motion.div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-instruction text-cyan-400"
          data-testid="text-continue"
        >
          Click to continue exploring
        </motion.p>
      </main>
    </div>
  );
}