import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function PhilosophersNone() {
  const [, setLocation] = useLocation();
  const { goBack } = useNavigationHistory();

  const handlePhilosopherSelect = (philosopherId: string) => {
    setLocation(`/dialogue/${philosopherId}`);
  };

  const philosophers = [
    {
      id: "nietzsche",
      name: "Nietzsche",
      description: "Challenge all values and embrace the will to power. God is dead, what now?"
    },
    {
      id: "kant",
      name: "Kant",
      description: "Explore the limits of reason and the categorical imperative."
    },
    {
      id: "heidegger", 
      name: "Heidegger",
      description: "Investigate Being and Time, authenticity and thrownness."
    },
    {
      id: "wittgenstein",
      name: "Wittgenstein",
      description: "Examine language games and the limits of what can be said."
    }
  ];

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <button 
          onClick={() => goBack()}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-not-sure">
          Why? - None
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