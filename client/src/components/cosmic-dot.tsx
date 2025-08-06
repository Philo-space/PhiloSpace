import { motion } from "framer-motion";

interface CosmicDotProps {
  onClick: () => void;
  size?: "normal" | "small";
  className?: string;
  "data-testid"?: string;
}

export default function CosmicDot({ onClick, size = "normal", className = "", ...props }: CosmicDotProps) {
  const dotSize = size === "small" ? "w-16 h-16" : "w-24 h-24";
  
  return (
    <div className={`relative ${className}`}>
      <motion.button 
        onClick={onClick}
        className={`${dotSize} bg-cyan-500 rounded-full animate-pulse-glow cursor-pointer transition-all duration-300 hover:scale-110 relative z-10`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        {...props}
      />
      <div className={`absolute inset-0 ${dotSize} bg-cyan-500 rounded-full opacity-30 animate-ping`} />
      <div className={`absolute inset-2 ${size === "small" ? "w-12 h-12" : "w-20 h-20"} bg-blue-500 rounded-full opacity-50 animate-pulse`} />
    </div>
  );
}