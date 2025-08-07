import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function MysteryExploration() {
  const [, setLocation] = useLocation();

  const handleDotClick = () => {
    setLocation("/architecture-inquiry");
  };

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={() => setLocation("/philosophers")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to How
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-mystery">
          Mystery Exploration
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="text-center max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-cyan-500 mb-8" data-testid="text-universe-mystery">
            The universe is full of mystery.
          </h2>
          
          <p className="text-xl text-gray-300 mb-12" data-testid="text-ready-deeper">
            Ready to go deeper?
          </p>
          
          {/* Glowing Blue Dot */}
          <motion.div
            className="relative mx-auto mb-8"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <button
              onClick={handleDotClick}
              className="w-24 h-24 bg-blue-500 rounded-full shadow-lg hover:shadow-blue-500/50 transition-all duration-300 relative"
              data-testid="button-mystery-dot"
            >
              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-blue-300 to-blue-600 animate-pulse"></div>
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-blue-200 to-blue-400"></div>
            </button>
          </motion.div>
          
          <p className="text-cyan-400 text-lg" data-testid="text-click-here">
            Please click here
          </p>
        </div>
      </main>
    </div>
  );
}