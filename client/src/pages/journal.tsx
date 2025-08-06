import { motion } from "framer-motion";
import DialogueBubble from "@/components/dialogue-bubble";

export default function Journal() {
  return (
    <div className="min-h-screen cosmic-bg flex flex-col p-6 pb-24">
      <header className="text-center py-8">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-journal">
          Your Philosophical Journal
        </h2>
        <p className="text-gray-400" data-testid="text-journal-subtitle">
          Record your insights and reflections
        </p>
      </header>
      
      <div className="flex-1 max-w-2xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <DialogueBubble>
            <p className="text-gray-300 text-center py-12" data-testid="text-journal-placeholder">
              Your philosophical journey entries will appear here...
            </p>
          </DialogueBubble>
        </motion.div>
      </div>
    </div>
  );
}
