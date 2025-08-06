import { useLocation } from "wouter";
import { motion } from "framer-motion";
import PhilosopherCard from "@/components/philosopher-card";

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

  const handlePhilosopherSelect = (philosopherId: string) => {
    if (philosopherId === "socrates") {
      setLocation("/dialogue/socrates");
    }
    // TODO: Implement other philosopher dialogues
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col p-6 pb-24">
      <header className="text-center py-8">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-choose-guide">
          Choose Your Guide
        </h2>
        <p className="text-gray-400" data-testid="text-select-philosopher">
          Select a philosopher to begin your dialogue
        </p>
      </header>
      
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {philosophers.map((philosopher, index) => (
          <motion.div
            key={philosopher.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <PhilosopherCard
              philosopher={philosopher}
              onClick={() => handlePhilosopherSelect(philosopher.id)}
              data-testid={`card-philosopher-${philosopher.id}`}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
