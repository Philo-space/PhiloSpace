import { useLocation } from "wouter";
import { motion } from "framer-motion";
import DialogueBubble from "@/components/dialogue-bubble";

const philosophers = [
  {
    id: "laotzu",
    name: "Lao Tzu", 
    color: "emerald",
    description: "The master of the Dao and self-knowledge"
  },
  {
    id: "aristotle",
    name: "Aristotle",
    color: "blue",
    description: "The great systematizer of knowledge"
  },
  {
    id: "nagarjuna",
    name: "Nagarjuna",
    color: "amber",
    description: "The philosopher of emptiness"
  },
  {
    id: "alfarabi",
    name: "Al-Farabi",
    color: "teal",
    description: "The harmonizer of reason and faith"
  }
];

export default function PhilosophersNone() {
  const [, setLocation] = useLocation();

  const handlePhilosopherSelect = (philosopherId: string) => {
    setLocation(`/dialogue/${philosopherId}`);
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-4xl"
      >
        <DialogueBubble className="text-center mb-8">
          <h2 className="text-2xl font-bold text-cyan-500 mb-4" data-testid="title-philosophers">
            Choose Your Philosophical Guide
          </h2>
          <p className="text-gray-300" data-testid="text-philosopher-instruction">
            Select a philosopher to explore the deeper questions of existence
          </p>
        </DialogueBubble>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {philosophers.map((philosopher, index) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <button
                onClick={() => handlePhilosopherSelect(philosopher.id)}
                className={`w-full p-6 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-${philosopher.color}-500/30 hover:border-${philosopher.color}-500 transition-all duration-300 hover:scale-105 text-left`}
                data-testid={`button-philosopher-${philosopher.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 bg-gradient-to-br from-${philosopher.color}-500 to-${philosopher.color}-600 rounded-full flex items-center justify-center`}>
                    <span className="text-white font-bold text-xl">
                      {philosopher.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold text-${philosopher.color}-500 mb-2`}>
                      {philosopher.name}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {philosopher.description}
                    </p>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}