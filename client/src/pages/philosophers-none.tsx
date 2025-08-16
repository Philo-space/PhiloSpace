import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function PhilosophersNone() {
  const [, setLocation] = useLocation();

  const handlePhilosopherSelect = (philosopherId: string) => {
    // Store where we're coming from so dialogue can navigate back properly
    sessionStorage.setItem('dialogueReferrer', 'philosophers-none');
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
          onClick={() => setLocation("/why-inquiry")}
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
      <main className="flex-1 flex flex-col p-6 pb-24">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-cosmic-cyan mb-4" data-testid="title-choose-guide">
            Choose Your Philosophical Guide
          </h2>
          <p className="text-soft-white/70" data-testid="text-select-philosopher">
            Since you chose none, explore any of these diverse philosophical masters
          </p>
        </div>
        
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {philosophers.map((philosopher, index) => (
            <motion.div
              key={philosopher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-cosmic-blue/20 rounded-xl border border-cosmic-cyan/30 overflow-hidden hover:border-cosmic-cyan/50 transition-all duration-300 cursor-pointer"
              onClick={() => handlePhilosopherSelect(philosopher.id)}
              data-testid={`card-philosopher-${philosopher.id}`}
            >
              <div className="p-6 text-center space-y-3">
                <h3 className="text-xl font-bold text-soft-white mb-3" data-testid={`text-${philosopher.id}-name`}>
                  {philosopher.name}
                </h3>
                <p className="text-soft-white/80 text-sm leading-relaxed" data-testid={`text-${philosopher.id}-description`}>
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