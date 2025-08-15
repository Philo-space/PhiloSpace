import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

export default function WhyInquiry() {
  const [, setLocation] = useLocation();
  const [showOptions, setShowOptions] = useState(false);

  const handleBack = () => {
    setLocation("/");
  };

  const handleNotSure = () => {
    setLocation("/uncertainty");
  };

  const handleSure = () => {
    setLocation("/philosophers-sure");
  };

  const handleNone = () => {
    setLocation("/philosophers-none");
  };

  if (!showOptions) {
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
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-why-intro">
            Why?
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
                className="text-3xl font-bold text-cosmic-cyan mb-6" 
                data-testid="text-why-choose"
              >
                Why do you choose "why"?
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-conscious-choice"
              >
                Was it your conscious choice of curious subconsciousness?
              </motion.p>
              
              {/* Animated dot */}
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
                  onClick={() => setShowOptions(true)}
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
                Please click here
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
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-why">
          Why?
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <DialogueBubble className="max-w-lg mx-auto text-center">
          <h2 className="text-xl font-medium text-cyan-500 mb-6" data-testid="text-why-question">
            Why do you choose "why"? Was it your conscious choice or curious subconsciousness?
          </h2>
          
          <div className="space-y-4">
            <button 
              onClick={handleNotSure}
              className="w-full bg-transparent border border-cyan-500 text-cyan-500 px-6 py-3 rounded-full hover:bg-cyan-500 hover:text-black transition-all duration-300 hover:scale-105"
              data-testid="button-not-sure"
            >
              Not sure
            </button>
            <button 
              onClick={handleSure}
              className="w-full bg-transparent border border-blue-500 text-blue-500 px-6 py-3 rounded-full hover:bg-blue-500 hover:text-black transition-all duration-300 hover:scale-105"
              data-testid="button-sure"
            >
              Sure
            </button>
            <button 
              onClick={handleNone}
              className="w-full bg-transparent border border-gray-500 text-gray-400 px-6 py-3 rounded-full hover:bg-gray-500 hover:text-black transition-all duration-300 hover:scale-105"
              data-testid="button-none"
            >
              None
            </button>
          </div>
        </DialogueBubble>
      </motion.div>
      </main>
    </div>
  );
}
