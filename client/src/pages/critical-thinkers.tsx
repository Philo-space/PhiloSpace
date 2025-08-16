import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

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
          className="max-w-lg w-full"
        >
          <DialogueBubble className="text-center">
            <div className="space-y-6">
              {thinkers.map((thinker, index) => (
                <button 
                  key={thinker.id}
                  onClick={() => handleThinkerSelect(thinker.id)}
                  className={`modern-button ${index % 2 === 0 ? 'modern-button-secondary' : 'modern-button-primary'} w-full hover-lift tap-scale`}
                  data-testid={`button-thinker-${thinker.id}`}
                >
                  {thinker.name}
                </button>
              ))}
            </div>
          </DialogueBubble>
        </motion.div>
      </main>
    </div>
  );
}