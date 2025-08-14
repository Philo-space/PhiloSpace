import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const thinkers = [
  {
    id: "nietzsche",
    name: "Friedrich Nietzsche",
    description: "The philosopher who declared the death of God and called for humans to create their own values"
  },
  {
    id: "kierkegaard",
    name: "Søren Kierkegaard",
    description: "The father of existentialism who understood that existence precedes essence"
  },
  {
    id: "dostoevsky",
    name: "Fyodor Dostoevsky", 
    description: "The novelist-philosopher who explored the darkest depths of human psychology"
  },
  {
    id: "jung",
    name: "Carl Jung",
    description: "The depth psychologist who mapped the terrain of the unconscious mind"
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
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Foundation
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-critical-thinkers">
          Critical Thinkers
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6 pb-24">
        <div className="text-center mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-2xl font-bold text-cosmic-cyan mb-4"
            data-testid="title-choose-critical-thinker"
          >
            Choose Your Critical Thinker
          </motion.h2>
          <p className="text-soft-white/80" data-testid="text-shake-foundations">
            Ready to shake the foundations of self with these profound minds
          </p>
        </div>
        
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {thinkers.map((thinker, index) => (
            <motion.div
              key={thinker.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-cosmic-blue/20 rounded-xl border border-cosmic-cyan/30 overflow-hidden hover:border-cosmic-cyan/50 transition-all duration-300 cursor-pointer backdrop-blur-sm"
              onClick={() => handleThinkerSelect(thinker.id)}
              data-testid={`card-thinker-${thinker.id}`}
            >
              <div className="p-6 text-center space-y-3">
                <h3 className="text-xl font-semibold text-cosmic-cyan mb-3">
                  {thinker.name}
                </h3>
                <p className="text-soft-white/80 text-sm leading-relaxed">
                  {thinker.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}