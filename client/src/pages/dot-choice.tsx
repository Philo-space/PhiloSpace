import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function DotChoice() {
  const [, setLocation] = useLocation();

  const handleConnectingDots = () => {
    setLocation("/connecting-dots");
  };

  const handleDisagreeing = () => {
    setLocation("/disagreeing-all");
  };

  const handleBack = () => {
    setLocation("/dot");
  };

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dot
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-dot-choice">
          Choose Your Path
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="max-w-2xl w-full space-y-8">
          {/* Option 1: Connecting the dots */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleConnectingDots}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-cyan-500/30 rounded-xl hover:border-cyan-400/50 transition-all duration-300 text-left group"
            data-testid="button-connecting-dots"
          >
            <h3 className="text-2xl font-bold text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">
              Connecting the dots
            </h3>
          </motion.button>

          {/* Option 2: Disagreeing with all */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleDisagreeing}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-red-500/30 rounded-xl hover:border-red-400/50 transition-all duration-300 text-left group"
            data-testid="button-disagreeing-all"
          >
            <h3 className="text-2xl font-bold text-red-400 mb-2 group-hover:text-red-300 transition-colors">
              Disagreeing with all
            </h3>
          </motion.button>
        </div>
      </main>
    </div>
  );
}