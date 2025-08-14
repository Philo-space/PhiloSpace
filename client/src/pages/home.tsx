import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import CosmicDot from "@/components/cosmic-dot";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showUniverse, setShowUniverse] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleDotClick = () => {
    setShowUniverse(true);
    // Show options after cosmic visualization
    setTimeout(() => {
      setShowOptions(true);
    }, 2000);
  };

  const handleOptionClick = (option: string) => {
    switch(option) {
      case 'why':
        setLocation("/why-inquiry");
        break;
      case 'what':
        setLocation("/foundations");
        break;
      case 'how':
        setLocation("/philosophers");
        break;
      case 'dot':
        setLocation("/dot");
        break;
    }
  };

  if (showUniverse) {
    return (
      <div className="min-h-screen cosmic-bg flex items-center justify-center relative overflow-hidden">
        {/* Cosmic Universe Visualization */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2 }}
          className="relative"
        >
          {/* Large cosmic sphere */}
          <div className="w-96 h-96 rounded-full border-4 border-cyan-500/50 relative">
            <div className="absolute inset-8 rounded-full border-2 border-cyan-400/30">
              <div className="absolute inset-8 rounded-full border border-cyan-300/20">
                <div className="absolute inset-1/2 w-8 h-8 -ml-4 -mt-4 bg-cyan-400 rounded-full animate-pulse-glow"></div>
              </div>
            </div>
            {/* Orbital particles */}
            <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-300 rounded-full animate-ping"></div>
            <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-blue-300 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-cyan-200 rounded-full animate-ping" style={{animationDelay: '1s'}}></div>
          </div>
        </motion.div>

        {/* Inquiry Options Overlay */}
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 flex items-center justify-center p-4"
          >
            <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl p-8 border border-cyan-500/30 max-w-md w-full">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-cyan-500 mb-2">
                  Are you ready to dive into the dot-verse?
                </h2>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleOptionClick('why')}
                className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                data-testid="button-why"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">Why?</h3>
                  <p className="text-gray-400 text-sm">Question the purpose and meaning</p>
                </motion.button>
                
                <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleOptionClick('what')}
                className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                data-testid="button-what"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">What?</h3>
                  <p className="text-gray-400 text-sm">Explore the essence and nature</p>
                </motion.button>
                
                <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleOptionClick('how')}
                className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                data-testid="button-how"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">How?</h3>
                  <p className="text-gray-400 text-sm">Understand the process and method</p>
                </motion.button>
                
                <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleOptionClick('dot')}
                className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                data-testid="button-dot"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">Dot</h3>
                  <p className="text-gray-400 text-sm">Return to the beginning</p>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      {/* Header */}
      <header className="text-center pt-12 pb-8 px-6">
        <h1 className="text-3xl md:text-4xl font-bold text-cyan-500 mb-2" data-testid="title-philo-space">
          Philo Space
        </h1>
        <p className="text-gray-300 text-lg" data-testid="text-subtitle">
          Explore the infinite through mindful inquiry
        </p>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-6 pb-24">
        <div className="text-center">
          <button 
            onClick={handleDotClick}
            className="text-cyan-400 hover:text-cyan-300 underline text-lg transition-colors"
            data-testid="button-cosmic-dot"
          >
            Begin your journey
          </button>
          
          <p className="text-gray-400 text-sm max-w-md mx-auto mt-4" data-testid="text-instruction">
            Click to begin your journey into the depths of philosophical inquiry
          </p>
        </div>
      </main>
    </div>
  );
}