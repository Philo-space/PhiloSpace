import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

const thinkers = [
  {
    id: "nietzsche",
    name: "Friedrich Nietzsche",
    description: "The philosopher who declared the death of God and called for humans to create their own values",
    quote: "God is dead. God remains dead. And we have killed him. How shall we comfort ourselves, the murderers of all murderers?"
  },
  {
    id: "kierkegaard",
    name: "Søren Kierkegaard",
    description: "The father of existentialism who understood that existence precedes essence",
    quote: "Life can only be understood backwards; but it must be lived forwards. Yet how do we live without understanding?"
  },
  {
    id: "dostoevsky",
    name: "Fyodor Dostoevsky", 
    description: "The novelist-philosopher who explored the darkest depths of human psychology",
    quote: "If God does not exist, everything is permitted. But what if everything being permitted is precisely the problem?"
  },
  {
    id: "jung",
    name: "Carl Jung",
    description: "The depth psychologist who mapped the terrain of the unconscious mind",
    quote: "Everything that irritates us about others can lead us to an understanding of ourselves. But what if that understanding is too painful to bear?"
  }
];

export default function CriticalThinkers() {
  const [, setLocation] = useLocation();

  const handleThinkerSelect = (thinkerId: string) => {
    setLocation(`/critical-dialogue/${thinkerId}`);
  };

  const handleBack = () => {
    setLocation("/critical-foundation");
  };

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <button 
          onClick={handleBack}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-critical-thinkers">
          Critical Thinkers
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl w-full space-y-4"
        >
          {thinkers.map((thinker) => (
            <motion.div
              key={thinker.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => handleThinkerSelect(thinker.id)}
              data-testid={`card-thinker-${thinker.id}`}
            >
              <h3 className="text-2xl font-bold text-soft-white text-center mb-2">
                {thinker.name}
              </h3>
              <p className="text-cosmic-cyan text-center mb-4">
                {thinker.description}
              </p>
              <p className="text-soft-white/80 text-center italic">
                "{thinker.quote}"
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}