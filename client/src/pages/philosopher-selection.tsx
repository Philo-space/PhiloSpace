import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function PhilosopherSelection() {
  const [, setLocation] = useLocation();

  const handleDotClick = () => {
    setLocation("/mystery-exploration");
  };

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800 relative z-10">
        <button 
          onClick={() => setLocation("/")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-how">
          How?
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Cosmic Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-cyan-300 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-blue-400 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-1/3 left-1/5 w-1 h-1 bg-cyan-200 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-blue-300 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute bottom-1/4 right-1/5 w-1 h-1 bg-cyan-400 rounded-full animate-pulse" style={{animationDelay: '1.5s'}}></div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-6" data-testid="title-mystery">
            The universe is full of mystery.
          </h2>
          <p className="text-xl text-gray-300" data-testid="text-ready-deeper">
            Ready to go deeper?
          </p>
        </motion.div>

        {/* Glowing Blue Dot */}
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
            className="relative w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full shadow-2xl"
            data-testid="button-mystery-dot"
          >
            {/* Glowing effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full animate-pulse opacity-75"></div>
            <div className="absolute inset-2 bg-gradient-to-br from-cyan-300 to-blue-400 rounded-full"></div>
            
            {/* Pulsing rings */}
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30 animate-ping"></div>
            <div className="absolute -inset-4 rounded-full border border-cyan-300/20 animate-ping" style={{animationDelay: '0.5s'}}></div>
            <div className="absolute -inset-8 rounded-full border border-cyan-200/10 animate-ping" style={{animationDelay: '1s'}}></div>
          </motion.button>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="text-gray-400 text-center mt-6"
            data-testid="text-click-here"
          >
            Please click here
          </motion.p>
        </motion.div>
      </main>
    </div>
  );
}