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
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30 relative z-10">
        <button 
          onClick={() => setLocation("/")}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-how">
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
            className="w-full p-8 bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-xl hover:border-cosmic-cyan/50 transition-all duration-300 text-left group backdrop-blur-sm"
            data-testid="button-architecture-search"
          >
            <h3 className="text-2xl font-bold text-cosmic-cyan mb-2 group-hover:text-cosmic-teal transition-colors">
              In search for architecture of all things
            </h3>
            <p className="text-soft-white/80 text-base">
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
            className="w-full p-8 bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-xl hover:border-cosmic-cyan/50 transition-all duration-300 text-left group backdrop-blur-sm"
            data-testid="button-systemic-design"
          >
            <h3 className="text-2xl font-bold text-cosmic-cyan mb-2 group-hover:text-cosmic-teal transition-colors">
              Getting to know the systemic design
            </h3>
            <p className="text-soft-white/80 text-base">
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
            className="w-full p-8 bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-xl hover:border-cosmic-cyan/50 transition-all duration-300 text-left group backdrop-blur-sm"
            data-testid="button-critical-investigation"
          >
            <h3 className="text-2xl font-bold text-cosmic-cyan mb-2 group-hover:text-cosmic-teal transition-colors">
              Critical way of investigating
            </h3>
            <p className="text-soft-white/80 text-base">
              Investigate the mysteries through critical examination and questioning
            </p>
          </motion.button>
        </div>
      </main>
    </div>
  );
}