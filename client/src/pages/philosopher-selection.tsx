import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const philosophers = [
  {
    id: "socrates",
    name: "Socrates",
    description: "The father of Western philosophy. Question everything through the Socratic method.",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "descartes",
    name: "Descartes",
    description: "Explore rational doubt and the foundations of knowledge. \"I think, therefore I am.\"",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "buddha",
    name: "Buddha",
    description: "Journey through the path of enlightenment and the nature of suffering.",
    image: "https://images.unsplash.com/photo-1545224144-b38cd309ef69?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  },
  {
    id: "bodhidharma",
    name: "Bodhidharma",
    description: "Discover Zen wisdom and the direct pointing to mind essence.",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
  }
];

export default function PhilosopherSelection() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={() => setLocation("/universe")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Universe
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-how">
          How?
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-cyan-500 mb-4" data-testid="title-explore-methods">
            Explore Methods of Inquiry
          </h2>
          <p className="text-gray-400" data-testid="text-choose-approach">
            Choose your approach to philosophical investigation
          </p>
        </div>

        <div className="max-w-md mx-auto space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setLocation("/philosophers-sure")}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-black font-semibold py-4 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/30"
            data-testid="button-sure"
          >
            Sure, I'd like to explore with the guidance of philosophical masters
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setLocation("/philosophers-none")}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/30"
            data-testid="button-not-sure"
          >
            Not sure
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setLocation("/mystery-exploration")}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-black font-semibold py-4 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/30"
            data-testid="button-mystery"
          >
            The universe is full of mystery
          </motion.button>
        </div>
      </main>
    </div>
  );
}
