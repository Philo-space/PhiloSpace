import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

const philosophers = [
  {
    id: "arendt",
    name: "Hannah Arendt",
    description: "Political theorist exploring thinking, judgment, and the banality of evil",
    quote: "The sad truth is that most evil is done by people who never make up their minds to be good or evil. What does it mean to choose?"
  },
  {
    id: "fisher",
    name: "Mark Fisher",
    description: "Cultural critic examining capitalist realism and mental health",
    quote: "It is easier to imagine an end to the world than an end to capitalism. But what if our imagination itself has been captured?"
  },
  {
    id: "baudrillard",
    name: "Jean Baudrillard", 
    description: "Philosopher of simulation, hyperreality, and the collapse of meaning",
    quote: "The desert of the real itself has retreated. How do we distinguish between simulation and reality?"
  },
  {
    id: "foucault",
    name: "Michel Foucault",
    description: "Archaeologist of power, knowledge, and systems of control",
    quote: "Where there is power, there is resistance. But what if resistance itself becomes another form of power?"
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
          className="max-w-2xl w-full space-y-4"
        >
          {philosophers.map((philosopher) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => handlePhilosopherSelect(philosopher.id)}
              data-testid={`card-philosopher-${philosopher.id}`}
            >
              <h3 className="text-2xl font-bold text-soft-white text-center mb-2">
                {philosopher.name}
              </h3>
              <p className="text-cosmic-cyan text-center mb-4">
                {philosopher.description}
              </p>
              <p className="text-soft-white/80 text-center italic">
                "{philosopher.quote}"
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}