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
    console.log('Dot clicked - triggering universe');
    
    // Immediately trigger all state changes
    setShowUniverse(true);
    onShowBottomNav();
    
    // Show options after animation
    setTimeout(() => {
      console.log('Showing options after delay');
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
            className="absolute inset-0 flex items-center justify-center p-6"
          >
            <div className="modern-card max-w-lg w-full">
              <div className="text-center mb-10">
                <h2 className="text-page-header text-cyan-400 mb-4">
                  Are you ready to dive into the dot-verse?
                </h2>
                <p className="text-instruction">
                  Choose your path of philosophical inquiry
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOptionClick('why')}
                  className="modern-card p-6 text-left hover-lift tap-scale group"
                  data-testid="button-why"
                >
                  <h3 className="text-card-title text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">Why?</h3>
                  <p className="text-option">Question the purpose and meaning</p>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOptionClick('what')}
                  className="modern-card p-6 text-left hover-lift tap-scale group"
                  data-testid="button-what"
                >
                  <h3 className="text-card-title text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">What?</h3>
                  <p className="text-option">Explore the essence and nature</p>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOptionClick('how')}
                  className="modern-card p-6 text-left hover-lift tap-scale group"
                  data-testid="button-how"
                >
                  <h3 className="text-card-title text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">How?</h3>
                  <p className="text-option">Understand the process and method</p>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleOptionClick('dot')}
                  className="modern-card p-6 text-left hover-lift tap-scale group"
                  data-testid="button-dot"
                >
                  <h3 className="text-card-title text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">Dot</h3>
                  <p className="text-option">Return to the beginning</p>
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
      <header className="text-center pt-16 pb-12 px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-section-header text-cyan-400 mb-4" data-testid="title-philo-space">
            Philo Space
          </h1>
          <p className="text-instruction max-w-md mx-auto" data-testid="text-subtitle">
            Explore the infinite through mindful inquiry
          </p>
        </motion.div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-6 pb-24">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="relative mb-12">
            <button 
              onClick={handleDotClick}
              className="w-24 h-24 bg-cyan-500 rounded-full animate-pulse-glow cursor-pointer transition-all duration-300 hover:scale-110 relative z-10"
              data-testid="button-cosmic-dot"
            />
          </div>
          
          <p className="text-instruction max-w-md mx-auto" data-testid="text-instruction">
            Touch the cosmic dot to begin your journey into the depths of philosophical inquiry
          </p>
        </motion.div>
      </main>
    </div>
  );
}