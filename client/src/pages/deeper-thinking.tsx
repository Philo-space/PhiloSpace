import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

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
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-deeper">
          Land of deeper thinking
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
              {philosophers.map((philosopher, index) => (
                <button 
                  key={philosopher.id}
                  onClick={() => handlePhilosopherSelect(philosopher.id)}
                  className={`modern-button ${index % 2 === 0 ? 'modern-button-secondary' : 'modern-button-primary'} w-full hover-lift tap-scale`}
                  data-testid={`button-philosopher-${philosopher.id}`}
                >
                  {philosopher.name}
                </button>
              ))}
            </div>
          </DialogueBubble>
        </motion.div>
      </main>
    </div>
  );
}