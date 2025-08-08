import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const thinkers = [
  {
    id: "nietzsche",
    name: "Friedrich Nietzsche",
    description: "The philosopher who declared the death of God and called for humans to create their own values",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "kierkegaard",
    name: "Søren Kierkegaard",
    description: "The father of existentialism who understood that existence precedes essence",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "dostoevsky",
    name: "Fyodor Dostoevsky", 
    description: "The novelist-philosopher who explored the darkest depths of human psychology",
    image: "https://images.unsplash.com/photo-1566492031773-4f4e44671d66?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "jung",
    name: "Carl Jung",
    description: "The depth psychologist who mapped the terrain of the unconscious mind",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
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
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Foundation
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-critical-thinkers">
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
            className="text-2xl font-bold text-cyan-400 mb-4"
            data-testid="title-choose-critical-thinker"
          >
            Choose Your Critical Thinker
          </motion.h2>
          <p className="text-gray-400" data-testid="text-shake-foundations">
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
              className="bg-gray-800/40 rounded-xl border border-cyan-500/20 overflow-hidden hover:border-cyan-400/40 transition-all duration-300 cursor-pointer"
              onClick={() => handleThinkerSelect(thinker.id)}
              data-testid={`card-thinker-${thinker.id}`}
            >
              <div className="aspect-video bg-gradient-to-br from-cyan-900/20 to-blue-900/20 relative overflow-hidden">
                <img 
                  src={thinker.image} 
                  alt={thinker.name}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent"></div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold text-cyan-400 mb-2">
                  {thinker.name}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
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