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
      description: "Challenge all values and embrace the will to power",
      quote: "God is dead. God remains dead. And we have killed him. What now shall we do with this freedom?"
    },
    {
      id: "kant",
      name: "Kant",
      description: "Explore the limits of reason and the categorical imperative",
      quote: "Act only according to that maxim whereby you can at the same time will that it should become a universal law. But who determines what should be universal?"
    },
    {
      id: "heidegger", 
      name: "Heidegger",
      description: "Investigate Being and Time, authenticity and thrownness",
      quote: "The most thought-provoking thing in our thought-provoking time is that we are still not thinking. What would it mean to truly think?"
    },
    {
      id: "wittgenstein",
      name: "Wittgenstein",
      description: "Examine language games and the limits of what can be said",
      quote: "Whereof one cannot speak, thereof one must be silent. But what lies in that silence?"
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