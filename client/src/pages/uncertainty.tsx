import { useLocation } from "wouter";
import { motion } from "framer-motion";
import CosmicDot from "@/components/cosmic-dot";
import DialogueBubble from "@/components/dialogue-bubble";

export default function Uncertainty() {
  const [, setLocation] = useLocation();

  const handleSecondDotClick = () => {
    setLocation("/philosophers");
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <DialogueBubble className="max-w-lg mx-auto text-center">
          <p className="text-lg text-gray-300 mb-6 leading-relaxed" data-testid="text-uncertainty-message">
            Never mind. The universe is unpredictable. Let's dive into the uncharted space of uncertainty.
          </p>
          
          <p className="text-cyan-500 mb-6" data-testid="text-click-instruction">
            Please, click here on the page
          </p>
          
          <div className="relative mb-6">
            <CosmicDot 
              onClick={handleSecondDotClick} 
              size="small"
              data-testid="button-second-cosmic-dot"
            />
          </div>
        </DialogueBubble>
      </motion.div>
    </div>
  );
}
