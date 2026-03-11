import { useLocation } from "wouter";
import { motion } from "framer-motion";
import UniverseVisualization from "@/components/universe-visualization";
import DialogueBubble from "@/components/dialogue-bubble";

export default function Universe() {
  const [, setLocation] = useLocation();

  const handleWhyClick = () => {
    setLocation("/why-inquiry");
  };

  return (
    <div className="min-h-screen universe-visualization flex flex-col items-center justify-center p-6 relative pb-24">
      <UniverseVisualization />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mt-8"
      >
        <DialogueBubble className="max-w-md mx-auto text-center">
          <h2 className="text-xl font-semibold text-cyan-500 mb-4" data-testid="text-question">
            Are you ready to dive into the dot-verse?
          </h2>
          <button 
            onClick={handleWhyClick}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 text-black px-8 py-3 rounded-full font-medium hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-105"
            data-testid="button-why"
          >
            Why?
          </button>
        </DialogueBubble>
      </motion.div>
    </div>
  );
}
