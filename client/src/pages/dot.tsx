import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function Dot() {
  const [, setLocation] = useLocation();

  const handleDotClick = () => {
    setLocation("/dot-choice");
  };

  const handleBack = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-8 border-b border-gray-700/30 relative z-10">
        <button 
          onClick={handleBack}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        <h1 className="text-page-header text-cyan-400" data-testid="title-dot">
          Dot
        </h1>
        <div className="w-20" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 pb-24 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-page-header text-white mb-6" data-testid="title-universe-dot">
            The universe is the dot.
          </h2>
          <h3 className="text-instruction text-gray-300 mb-6" data-testid="title-live-inside">
            We live inside the universe.
          </h3>
        </motion.div>

        {/* Simple Dot - Center */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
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
            data-testid="button-universe-dot"
          />
        </motion.div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="text-instruction text-cyan-400 text-center"
          data-testid="text-click-here"
        >
          Please click here
        </motion.p>
      </main>
    </div>
  );
}