import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function PhilosopherSelection() {
  const [, setLocation] = useLocation();

  const handleArchitectureSearch = () => {
    setLocation("/architecture-exploration");
  };

  const handleSystemicDesign = () => {
    setLocation("/systemic-design");
  };

  const handleCriticalInvestigation = () => {
    setLocation("/critical-foundation");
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="max-w-2xl w-full space-y-8">
          {/* Option 1: In search for architecture of all things */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleArchitectureSearch}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-cyan-500/30 rounded-xl hover:border-cyan-400/50 transition-all duration-300 text-left group"
            data-testid="button-architecture-search"
          >
            <h3 className="text-2xl font-bold text-cyan-400 mb-2 group-hover:text-cyan-300 transition-colors">
              In search for architecture of all things
            </h3>
            <p className="text-gray-400 text-base">
              Explore the structure and inner workings of everything from the universe to consciousness
            </p>
          </motion.button>

          {/* Option 2: Getting to know the systemic design */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleSystemicDesign}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-blue-500/30 rounded-xl hover:border-blue-400/50 transition-all duration-300 text-left group"
            data-testid="button-systemic-design"
          >
            <h3 className="text-2xl font-bold text-blue-400 mb-2 group-hover:text-blue-300 transition-colors">
              Getting to know the systemic design
            </h3>
            <p className="text-gray-400 text-base">
              Dive into deeper thinking with critical philosophers and systemic analysis
            </p>
          </motion.button>

          {/* Option 3: Critical way of investigating */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            whileHover={{ scale: 1.02 }}
            onClick={handleCriticalInvestigation}
            className="w-full p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-purple-500/30 rounded-xl hover:border-purple-400/50 transition-all duration-300 text-left group"
            data-testid="button-critical-investigation"
          >
            <h3 className="text-2xl font-bold text-purple-400 mb-2 group-hover:text-purple-300 transition-colors">
              Critical way of investigating
            </h3>
            <p className="text-gray-400 text-base">
              Investigate the mysteries through critical examination and questioning
            </p>
          </motion.button>
        </div>
      </main>
    </div>
  );
}