import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import CosmicDot from "@/components/cosmic-dot";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showOptions, setShowOptions] = useState(false);

  const handleDotClick = () => {
    setShowOptions(true);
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
        setShowOptions(false);
        break;
    }
  };

  if (showOptions) {
    return (
      <div className="min-h-screen cosmic-bg flex items-center justify-center relative overflow-hidden">
        {/* Inquiry Options */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="bg-black/80 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-4 border border-cyan-500/30">
              <h2 className="text-xl font-semibold text-center mb-6 text-gray-200">
                Are you ready to dive into the <span className="text-cyan-400">dot-verse</span>?
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleOptionClick('why')}
                  className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                  data-testid="button-why"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">Why?</h3>
                  <p className="text-gray-400 text-sm">Question the purpose and meaning</p>
                </button>
                
                <button
                  onClick={() => handleOptionClick('what')}
                  className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                  data-testid="button-what"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">What?</h3>
                  <p className="text-gray-400 text-sm">Explore the essence and nature</p>
                </button>
                
                <button
                  onClick={() => handleOptionClick('how')}
                  className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                  data-testid="button-how"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">How?</h3>
                  <p className="text-gray-400 text-sm">Understand the process and method</p>
                </button>
                
                <button
                  onClick={() => handleOptionClick('dot')}
                  className="bg-gray-800/60 border border-cyan-500/30 rounded-lg p-4 text-left hover:border-cyan-400 transition-colors"
                  data-testid="button-dot"
                >
                  <h3 className="text-cyan-400 font-semibold mb-1">Dot</h3>
                  <p className="text-gray-400 text-sm">Return to the beginning</p>
                </button>
              </div>
            </div>
          </motion.div>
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
