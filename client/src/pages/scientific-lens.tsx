import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Microscope, Lightbulb, Atom, Zap } from "lucide-react";
import { useLocation } from "wouter";
import DialogueBubble from "@/components/dialogue-bubble";

const scientists = [
  {
    id: "newton",
    name: "Isaac Newton",
    subtitle: "The Systematic Observer",
    description: "Discovered gravity by asking 'Why?' when others took falling for granted",
    quote: "I can calculate the motion of heavenly bodies, but not the madness of people. What makes human nature so unpredictable?",
    icon: <Microscope className="w-8 h-8" />,
    color: "blue",
    gradient: "from-blue-500 to-blue-600"
  },
  {
    id: "leonardo",
    name: "Leonardo Da Vinci", 
    subtitle: "The Renaissance Explorer",
    description: "Connected art, science, and life through boundless curiosity",
    quote: "Learning never exhausts the mind. But how do we know when we've truly learned something?",
    icon: <Lightbulb className="w-8 h-8" />,
    color: "amber",
    gradient: "from-amber-500 to-amber-600"
  },
  {
    id: "einstein",
    name: "Albert Einstein",
    subtitle: "The Curious Dreamer", 
    description: "Revolutionized understanding through passionate curiosity and imagination",
    quote: "Imagination is more important than knowledge. But what happens when imagination leads us astray?",
    icon: <Atom className="w-8 h-8" />,
    color: "purple",
    gradient: "from-purple-500 to-purple-600"
  },
  {
    id: "tesla", 
    name: "Nikola Tesla",
    subtitle: "The Visionary Explorer",
    description: "Saw invisible forces connecting all things through energy and vibration",
    quote: "The present is theirs; the future, for which I really worked, is mine. But can we ever truly possess the future?",
    icon: <Zap className="w-8 h-8" />,
    color: "cyan",
    gradient: "from-cyan-500 to-cyan-600"
  }
];

export default function ScientificLens() {
  const [, setLocation] = useLocation();
  const [showScientists, setShowScientists] = useState(false);

  const handleScientistSelect = (scientistId: string) => {
    setLocation(`/scientific-dialogue/${scientistId}`);
  };

  if (!showScientists) {
    return (
      <div className="min-h-screen cosmic-bg text-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <button 
            onClick={() => setLocation("/foundations")}
            className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-scientific-intro">
            Seeing Through Scientific Lens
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
                className="text-3xl font-bold text-cosmic-cyan mb-12" 
                data-testid="text-gateway"
              >
                Gateway to the scientific mind.
              </motion.h2>
              
              {/* Animated dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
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
                  onClick={() => setShowScientists(true)}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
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
    <div className="min-h-screen cosmic-bg text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-8 border-b border-gray-700/30">
        <button 
          onClick={() => setLocation("/foundations")}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        
        <h1 className="text-page-header text-cyan-400" data-testid="title-scientific-lens">
          Seeing Through Scientific Lens
        </h1>
        
        <div className="w-20" />
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl w-full space-y-4"
        >
          {scientists.map((scientist) => (
            <motion.div
              key={scientist.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => handleScientistSelect(scientist.id)}
              data-testid={`card-scientist-${scientist.id}`}
            >
              <h3 className="text-2xl font-bold text-soft-white text-center mb-2">
                {scientist.name}
              </h3>
              <p className="text-cosmic-cyan text-center mb-4">
                {scientist.subtitle}
              </p>
              <p className="text-soft-white/80 text-center italic">
                "{scientist.quote}"
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}