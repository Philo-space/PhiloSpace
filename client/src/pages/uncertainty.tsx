import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import DialogueBubble from "@/components/dialogue-bubble";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function Uncertainty() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);
  const { goBack } = useNavigationHistory();

  const uncertaintyPhilosophers = [
    {
      name: "Socrates",
      id: "uncertainty-socrates",
      description: "The questioner of knowledge",
      quote: "You know, that you know nothing. But how do you know that?"
    },
    {
      name: "Descartes", 
      id: "uncertainty-descartes",
      description: "The thinker of existence",
      quote: "I think, therefore I am. But do you really think that you think, therefore you are?"
    },
    {
      name: "Buddha",
      id: "uncertainty-buddha", 
      description: "The observer of mind",
      quote: "The mind is everything. What you think you become. However, have you ever been observing what you are becoming?"
    },
    {
      name: "Bodhidharma",
      id: "uncertainty-bodhidharma",
      description: "The liberator from words",
      quote: "Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?"
    }
  ];

  if (!showPhilosophers) {
    return (
      <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
          <Button 
            variant="ghost" 
            onClick={() => goBack()}
            className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-uncertainty">
            Uncertainty
          </h1>
          <div className="w-20"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl w-full text-center space-y-8"
          >
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-3xl font-bold text-soft-white mb-8"
              data-testid="title-uncertainty-main"
            >
              Uncertainty
            </motion.h2>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg text-soft-white/80 space-y-4 mb-12"
            >
              <p data-testid="text-never-mind">Never mind. The universe is unpredictable.</p>
              <p data-testid="text-dive-uncertainty">Let's dive into the uncharted space of uncertainty.</p>
            </motion.div>

            {/* Animated dot */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex justify-center mb-8"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"
                data-testid="pulsating-dot"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-8 backdrop-blur-sm">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowPhilosophers(true)}
                  className="text-xl text-center text-soft-white transition-colors w-full"
                  data-testid="button-click-here"
                >
                  Please, 
                  <span className="text-cosmic-cyan hover:text-cosmic-teal underline mx-2 transition-colors">
                    click here
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <Button 
          variant="ghost" 
          onClick={() => goBack()}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-uncertainty">
          Uncertainty
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl w-full space-y-4"
        >
          {uncertaintyPhilosophers.map((philosopher) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => setLocation(`/uncertainty-dialogue/${philosopher.id}`)}
              data-testid={`card-${philosopher.id}`}
            >
              <h3 className="text-2xl font-bold text-soft-white text-center mb-2">
                {philosopher.name}
              </h3>
              <p className="text-cosmic-cyan text-center mb-4">
                {philosopher.description}
              </p>
              <p className="text-soft-white/80 text-center italic">
                "{philosopher.quote}"
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
