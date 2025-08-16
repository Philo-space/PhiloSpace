import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

interface HomeProps {
  onShowBottomNav: () => void;
}

export default function Home({ onShowBottomNav }: HomeProps) {
  const [, setLocation] = useLocation();
  const [showUniverse, setShowUniverse] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleDotClick = () => {
    if (showUniverse) return; // Prevent multiple clicks
    
    // Show everything immediately on one click
    setShowUniverse(true);
    setShowOptions(true);
    onShowBottomNav();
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
        {/* Cosmic Universe Visualization - Mobile Optimized */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            duration: window.innerWidth < 768 ? 1.5 : 2, 
            ease: "easeOut" 
          }}
          className="relative gpu-accelerated"
        >
          {/* Responsive cosmic sphere */}
          <div className="w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96 rounded-full border-2 sm:border-4 border-cyan-500/50 relative">
            <div className="absolute inset-4 sm:inset-8 rounded-full border border-cyan-400/30 sm:border-2">
              <div className="absolute inset-4 sm:inset-8 rounded-full border border-cyan-300/20">
                <div className="absolute inset-1/2 w-6 h-6 sm:w-8 sm:h-8 -ml-3 sm:-ml-4 -mt-3 sm:-mt-4 bg-cyan-400 rounded-full animate-pulse-glow"></div>
              </div>
            </div>
            {/* Reduced orbital particles for mobile performance */}
            <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-cyan-300 rounded-full animate-ping"></div>
            <div className="absolute top-3/4 right-1/4 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-300 rounded-full animate-ping" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-cyan-200 rounded-full animate-ping" style={{animationDelay: '1s'}}></div>
          </div>
        </motion.div>

        {/* Inquiry Options Overlay - Mobile Optimized */}
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              duration: window.innerWidth < 768 ? 0.5 : 0.8,
              ease: "easeOut"
            }}
            className="absolute inset-0 flex items-center justify-center p-4 sm:p-6"
          >
            <div className="modern-card w-full max-w-sm sm:max-w-lg">
              <div className="text-center mb-6 sm:mb-10">
                <h2 className="text-lg sm:text-xl lg:text-2xl text-cyan-400 mb-3 sm:mb-4 font-bold">
                  Are you ready to dive into the dot-verse?
                </h2>
                <p className="text-sm sm:text-base text-gray-300">
                  Choose your path of philosophical inquiry
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOptionClick('why')}
                  className="modern-card p-4 sm:p-5 lg:p-6 text-left group touch-target gpu-accelerated"
                  data-testid="button-why"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-2 group-active:text-cyan-300 transition-colors">Why?</h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">Question the purpose and meaning</p>
                </motion.button>
                
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOptionClick('what')}
                  className="modern-card p-4 sm:p-5 lg:p-6 text-left group touch-target gpu-accelerated"
                  data-testid="button-what"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-2 group-active:text-cyan-300 transition-colors">What?</h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">Explore the essence and nature</p>
                </motion.button>
                
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOptionClick('how')}
                  className="modern-card p-4 sm:p-5 lg:p-6 text-left group touch-target gpu-accelerated"
                  data-testid="button-how"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-2 group-active:text-cyan-300 transition-colors">How?</h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">Understand the process and method</p>
                </motion.button>
                
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOptionClick('dot')}
                  className="modern-card p-4 sm:p-5 lg:p-6 text-left group touch-target gpu-accelerated"
                  data-testid="button-dot"
                >
                  <h3 className="text-base sm:text-lg font-semibold text-cyan-400 mb-2 group-active:text-cyan-300 transition-colors">Dot</h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">Return to the beginning</p>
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
      {/* Header - Mobile Optimized */}
      <header className="text-center pt-8 sm:pt-12 lg:pt-16 pb-8 sm:pb-10 lg:pb-12 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: window.innerWidth < 768 ? 0.6 : 0.8,
            ease: "easeOut"
          }}
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-cyan-400 mb-3 sm:mb-4" data-testid="title-philo-space">
            Philo Space
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-300 max-w-xs sm:max-w-md mx-auto leading-relaxed" data-testid="text-subtitle">
            Explore the infinite through mindful inquiry
          </p>
        </motion.div>
      </header>

      {/* Main Content Area - Mobile Optimized */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 pb-20 sm:pb-24">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: window.innerWidth < 768 ? 0.6 : 0.8, 
            delay: window.innerWidth < 768 ? 0.1 : 0.2,
            ease: "easeOut"
          }}
        >
          <div className="relative mb-8 sm:mb-10 lg:mb-12">
            <button 
              onClick={handleDotClick}
              className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-cyan-500 rounded-full animate-pulse-glow cursor-pointer touch-target gpu-accelerated"
              style={{
                transition: 'transform 0.2s ease-out',
                WebkitTapHighlightColor: 'transparent'
              }}
              onTouchStart={(e) => {
                e.currentTarget.style.transform = 'scale(0.95) translateZ(0)';
              }}
              onTouchEnd={(e) => {
                e.currentTarget.style.transform = 'scale(1) translateZ(0)';
              }}
              data-testid="button-cosmic-dot"
            />
          </div>
          
          <p className="text-xs sm:text-sm lg:text-base text-gray-300 max-w-xs sm:max-w-md mx-auto leading-relaxed px-2" data-testid="text-instruction">
            Touch the cosmic dot to begin your journey into the depths of philosophical inquiry
          </p>
        </motion.div>
      </main>
    </div>
  );
}