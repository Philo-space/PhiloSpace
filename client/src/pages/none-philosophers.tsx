import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function NonePhilosophers() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);
  const { goBack } = useNavigationHistory();

  const handleBack = () => {
    goBack();
  };

  const handlePhilosopherSelect = (philosopher: string) => {
    setLocation(`/dialogue/${philosopher}`);
  };

  const philosophers = [
    {
      id: "laotzu",
      name: "Lao Tzu",
      description: "Ancient Chinese philosopher and founder of Taoism",
      quote: "The Tao that can be told is not the eternal Tao. If the path cannot be spoken, how do we find our way?"
    },
    {
      id: "aristotle", 
      name: "Aristotle",
      description: "Ancient Greek philosopher and polymath",
      quote: "All men by nature desire to know. But what if the desire to know leads us away from wisdom?"
    },
    {
      id: "nagarjuna",
      name: "Nagarjuna", 
      description: "Buddhist philosopher and founder of Madhyamaka",
      quote: "Neither from itself nor from another, nor from both, nor without a cause, does anything whatever, anywhere arise. So what is the nature of existence?"
    },
    {
      id: "alfarabi",
      name: "Al-Farabi",
      description: "Islamic philosopher known as the Second Teacher",
      quote: "The double meaning has been given to suit people of superior intelligence. But what if our intelligence misleads us?"
    }
  ];

  if (!showPhilosophers) {
    return (
      <div className="min-h-screen cosmic-bg text-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <button 
            onClick={handleBack}
            className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-none-intro">
            Why? - None
          </h1>
          <div className="w-16"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl w-full text-center"
          >
            <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-12 backdrop-blur-sm">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-3xl font-bold text-cosmic-cyan mb-8" 
                data-testid="text-universe-questions"
              >
                The universe is full of questions.
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-find-out"
              >
                Let's try to find out
              </motion.p>
              
              {/* Blue dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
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
                  onClick={() => setShowPhilosophers(true)}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-lg text-cosmic-cyan"
                data-testid="text-click-here"
              >
                Please, click here
              </motion.p>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-none-philosophers">
          Philosophical Wisdom
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl w-full space-y-4"
        >
          {philosophers.map((philosopher) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => handlePhilosopherSelect(philosopher.id)}
              data-testid={`card-philosopher-${philosopher.id}`}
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