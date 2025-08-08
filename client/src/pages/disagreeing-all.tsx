import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function DisagreeingAll() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    setLocation("/dot-choice");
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
          Back to Choice
        </button>
        <h1 className="text-xl font-semibold text-red-500" data-testid="title-disagreeing-all">
          Disagreeing with all
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-2xl"
        >
          <h2 className="text-3xl font-bold text-red-400 mb-6" data-testid="title-disagreement">
            Disagreeing with all
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed mb-8" data-testid="text-disagreement-path">
            Sometimes the path of disagreement leads to the deepest truths. 
            By questioning everything, even the dots themselves, you walk the road of radical skepticism.
          </p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="w-32 h-32 bg-gradient-to-br from-red-600 to-red-800 rounded-full mx-auto flex items-center justify-center"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-600 rounded-full opacity-50"></div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}