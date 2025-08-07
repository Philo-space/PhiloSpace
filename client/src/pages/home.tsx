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
        setShowUniverse(false);
        setShowOptions(false);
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
            className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-gray-900/80 backdrop-blur-sm rounded-2xl p-8 border border-cyan-500/30"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-cyan-500 mb-2">
                Are you ready to dive into the dot-verse?
              </h2>
            </div>
            
            <div className="flex justify-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOptionClick('why')}
                className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-black font-medium rounded-full hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300"
                data-testid="button-why"
              >
                Why?
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOptionClick('what')}
                className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-full hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
                data-testid="button-what"
              >
                What?
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOptionClick('how')}
                className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-black font-medium rounded-full hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300"
                data-testid="button-how"
              >
                How?
              </motion.button>
            </div>
            
            <div className="flex justify-center mt-6">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleOptionClick('dot')}
                className="w-12 h-12 bg-cyan-400 rounded-full shadow-lg"
                data-testid="button-return-dot"
              >
                <div className="w-full h-full rounded-full bg-gradient-to-br from-cyan-300 to-cyan-500"></div>
              </motion.button>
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
          <div className="relative mb-8">
            <CosmicDot onClick={handleDotClick} data-testid="button-cosmic-dot" />
          </div>
          
          <p className="text-gray-400 text-sm max-w-md mx-auto" data-testid="text-instruction">
            Touch the cosmic dot to begin your journey into the depths of philosophical inquiry
          </p>
        </div>
      </main>
    </div>
  );
}