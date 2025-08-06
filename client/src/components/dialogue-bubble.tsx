import { ReactNode } from "react";
import { motion } from "framer-motion";

interface DialogueBubbleProps {
  children: ReactNode;
  className?: string;
}

export default function DialogueBubble({ children, className = "" }: DialogueBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`dialogue-bubble rounded-2xl p-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}