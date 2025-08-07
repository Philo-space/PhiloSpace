import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import CosmicDot from "@/components/cosmic-dot";
import DialogueBubble from "@/components/dialogue-bubble";

export default function Uncertainty() {
  const [, setLocation] = useLocation();
  const [showChoices, setShowChoices] = useState(true);
  const [selectedPath, setSelectedPath] = useState<"sure" | "none" | null>(null);

  const handleChoice = (choice: "sure" | "none") => {
    setSelectedPath(choice);
    setShowChoices(false);
  };

  const handleDotClick = () => {
    if (selectedPath === "sure") {
      setLocation("/philosophers-sure");
    } else if (selectedPath === "none") {
      setLocation("/philosophers-none"); 
    }
  };

  if (showChoices) {
    return (
      <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <DialogueBubble className="max-w-lg mx-auto text-center">
            <p className="text-lg text-gray-300 mb-8 leading-relaxed" data-testid="text-uncertainty-message">
              Never mind. The universe is unpredictable. Let's dive into the uncharted space of uncertainty.
            </p>
            
            <p className="text-xl text-cyan-400 mb-8 font-semibold">
              Do you think awareness is key to understanding?
            </p>
            
            <div className="flex gap-6 justify-center">
              <button
                onClick={() => handleChoice("sure")}
                className="bg-cyan-500/20 border-2 border-cyan-500 rounded-lg px-8 py-4 text-cyan-400 font-semibold hover:bg-cyan-500/30 transition-colors"
                data-testid="button-sure"
              >
                Sure
              </button>
              
              <button
                onClick={() => handleChoice("none")}
                className="bg-gray-500/20 border-2 border-gray-500 rounded-lg px-8 py-4 text-gray-400 font-semibold hover:bg-gray-500/30 transition-colors"
                data-testid="button-none"
              >
                None
              </button>
            </div>
          </DialogueBubble>
        </motion.div>
      </div>
    );
  }

  // Show message based on choice
  const message = selectedPath === "sure" 
    ? "Great. Thinking itself can be delusional. But is awareness really key to understanding? Let's dive in"
    : "The universe is full of questions. Let's try to find out";

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <DialogueBubble className="max-w-lg mx-auto text-center">
          <p className="text-lg text-gray-300 mb-6 leading-relaxed" data-testid="text-choice-message">
            {message}
          </p>
          
          <p className="text-cyan-500 mb-6" data-testid="text-click-instruction">
            Please click here
          </p>
          
          <div className="relative mb-6">
            <CosmicDot 
              onClick={handleDotClick} 
              size="small"
              data-testid="button-cosmic-dot"
            />
          </div>
        </DialogueBubble>
      </motion.div>
    </div>
  );
}
