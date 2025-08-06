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
      <img 
        src={philosopher.image} 
        alt={`${philosopher.name} philosophy imagery`} 
        className="w-full h-32 object-cover rounded-xl mb-4"
        loading="lazy"
      />
      <h3 className="text-xl font-semibold text-cyan-500 mb-2">
        {philosopher.name}
      </h3>
      <p className="text-gray-300 text-sm">
        {philosopher.description}
      </p>
    </motion.div>
  );
}