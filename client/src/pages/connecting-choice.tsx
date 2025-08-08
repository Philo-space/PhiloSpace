import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function ConnectingChoice() {
  const [, setLocation] = useLocation();

  const handleAddingDots = () => {
    setLocation("/adding-dots");
  };

  const handleAnalyzingDots = () => {
    setLocation("/analyzing-dots");
  };

  const handleBack = () => {
    setLocation("/connecting-dots");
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
          Back to Connecting
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-connecting-choice">
          Choose Your Approach
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="max-w-2xl w-full space-y-8">
          {/* Option 1: Adding dots */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleAddingDots}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-green-500/30 rounded-xl hover:border-green-400/50 transition-all duration-300 text-left group"
            data-testid="button-adding-dots"
          >
            <h3 className="text-2xl font-bold text-green-400 mb-2 group-hover:text-green-300 transition-colors">
              Adding dots
            </h3>
          </motion.button>

          {/* Option 2: Analyzing dots */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleAnalyzingDots}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-purple-500/30 rounded-xl hover:border-purple-400/50 transition-all duration-300 text-left group"
            data-testid="button-analyzing-dots"
          >
            <h3 className="text-2xl font-bold text-purple-400 mb-2 group-hover:text-purple-300 transition-colors">
              Analyzing dots
            </h3>
          </motion.button>
        </div>
      </main>
    </div>
  );
}