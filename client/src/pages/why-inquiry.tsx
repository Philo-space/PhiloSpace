import { useLocation } from "wouter";
import { motion } from "framer-motion";
import DialogueBubble from "@/components/dialogue-bubble";

export default function WhyInquiry() {
  const [, setLocation] = useLocation();

  const handleNotSure = () => {
    setLocation("/uncertainty");
  };

  const handleSure = () => {
    setLocation("/philosophers-sure");
  };

  const handleNone = () => {
    setLocation("/philosophers-none");
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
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
    </div>
  );
}
