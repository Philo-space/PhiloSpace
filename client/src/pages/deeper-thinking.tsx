import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const philosophers = [
  {
    id: "arendt",
    name: "Hannah Arendt",
    description: "Political theorist exploring thinking, judgment, and the banality of evil",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "fisher",
    name: "Mark Fisher",
    description: "Cultural critic examining capitalist realism and mental health",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "baudrillard",
    name: "Jean Baudrillard", 
    description: "Philosopher of simulation, hyperreality, and the collapse of meaning",
    image: "https://images.unsplash.com/photo-1566492031773-4f4e44671d66?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "foucault",
    name: "Michel Foucault",
    description: "Archaeologist of power, knowledge, and systems of control",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  }
];

export default function DeeperThinking() {
  const [, setLocation] = useLocation();

  const handlePhilosopherSelect = (philosopherId: string) => {
    setLocation(`/systemic-dialogue/${philosopherId}`);
  };

  const handleBack = () => {
    setLocation("/systemic-design");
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
          Back to Systemic Design
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-deeper">
          Land of deeper thinking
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
            data-testid="title-choose-thinker"
          >
            Choose Your Critical Thinker
          </motion.h2>
          <p className="text-gray-400" data-testid="text-systemic-analysis">
            Explore systemic patterns and structures with these profound minds
          </p>
        </div>
        
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {philosophers.map((philosopher, index) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-gray-800/40 rounded-xl border border-cyan-500/20 overflow-hidden hover:border-cyan-400/40 transition-all duration-300 cursor-pointer"
              onClick={() => handlePhilosopherSelect(philosopher.id)}
              data-testid={`card-philosopher-${philosopher.id}`}
            >
              <div className="aspect-video bg-gradient-to-br from-cosmic-cyan/20 to-cosmic-blue/20 relative overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center">
                    <span className="text-cosmic-blue font-bold text-2xl">{philosopher.name.charAt(0)}</span>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-cosmic-black/80 to-transparent"></div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold text-cyan-400 mb-2">
                  {philosopher.name}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {philosopher.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}