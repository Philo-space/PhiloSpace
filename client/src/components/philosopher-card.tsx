import { motion } from "framer-motion";

interface Philosopher {
  id: string;
  name: string;
  description: string;
  image: string;
}

interface PhilosopherCardProps {
  philosopher: Philosopher;
  onClick: () => void;
  "data-testid"?: string;
}

export default function PhilosopherCard({ philosopher, onClick, ...props }: PhilosopherCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      className="philosopher-card rounded-2xl p-6 cursor-pointer transition-all duration-300"
      onClick={onClick}
      {...props}
    >
      <div className="w-full h-32 bg-gradient-to-br from-cosmic-cyan/20 to-cosmic-blue/20 rounded-xl mb-4 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center">
          <span className="text-cosmic-blue font-bold text-xl">{philosopher.name.charAt(0)}</span>
        </div>
      </div>
      <h3 className="text-xl font-semibold text-cyan-500 mb-2">
        {philosopher.name}
      </h3>
      <p className="text-gray-300 text-sm">
        {philosopher.description}
      </p>
    </motion.div>
  );
}