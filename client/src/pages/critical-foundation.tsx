import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function CriticalFoundation() {
  const [, setLocation] = useLocation();

  const handleDotClick = () => {
    setLocation("/critical-thinkers");
  };

  const handleBack = () => {
    setLocation("/philosophers");
  };

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30 relative z-10">
        <button 
          onClick={handleBack}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to How
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-critical-foundation">
          Critical way of investigating
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-soft-white mb-6" data-testid="title-shaking-foundation">
            Shaking the foundation of self
          </h2>
        </motion.div>

        {/* Glowing Blue Dots - Center */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="relative"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleDotClick}
            className="relative w-32 h-32 bg-gradient-to-br from-cosmic-cyan to-cosmic-teal rounded-full shadow-2xl"
            data-testid="button-foundation-dot"
          >
            {/* Multiple pulsating dots effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cosmic-cyan to-cosmic-teal rounded-full animate-pulse opacity-75"></div>
            <div className="absolute inset-2 bg-gradient-to-br from-cosmic-cyan/80 to-cosmic-teal/80 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute inset-4 bg-gradient-to-br from-cosmic-cyan/60 to-cosmic-teal/60 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
            
            {/* Pulsing rings */}
            <div className="absolute inset-0 rounded-full border-2 border-cosmic-cyan/30 animate-ping"></div>
            <div className="absolute -inset-4 rounded-full border border-cosmic-cyan/20 animate-ping" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute -inset-8 rounded-full border border-cosmic-cyan/10 animate-ping" style={{animationDelay: '1s'}}></div>
            <div className="absolute -inset-12 rounded-full border border-cosmic-cyan/5 animate-ping" style={{animationDelay: '1.5s'}}></div>
          </motion.button>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-gray-400 text-center mt-8 text-lg"
            data-testid="text-click-here"
          >
            Please click here
          </motion.p>
        </motion.div>
      </main>
    </div>
  );
}