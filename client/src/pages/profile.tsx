import { motion } from "framer-motion";
import DialogueBubble from "@/components/dialogue-bubble";

export default function Profile() {
  return (
    <div className="min-h-screen cosmic-bg flex flex-col p-6 pb-24">
      <header className="text-center py-8">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-profile">
          Your Profile
        </h2>
        <p className="text-gray-400" data-testid="text-profile-subtitle">
          Track your philosophical journey
        </p>
      </header>
      
      <div className="flex-1 max-w-2xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <DialogueBubble>
            <p className="text-gray-300 text-center py-12" data-testid="text-profile-placeholder">
              Profile settings and progress tracking features...
            </p>
          </DialogueBubble>
        </motion.div>
      </div>
    </div>
  );
}
