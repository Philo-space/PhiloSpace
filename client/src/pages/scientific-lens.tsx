import { motion } from "framer-motion";
import { ArrowLeft, Microscope, Lightbulb, Atom, Zap } from "lucide-react";
import { useLocation } from "wouter";

const scientists = [
  {
    id: "newton",
    name: "Isaac Newton",
    subtitle: "The Systematic Observer",
    description: "Discovered gravity by asking 'Why?' when others took falling for granted",
    icon: <Microscope className="w-8 h-8" />,
    color: "blue",
    gradient: "from-blue-500 to-blue-600"
  },
  {
    id: "leonardo",
    name: "Leonardo Da Vinci", 
    subtitle: "The Renaissance Explorer",
    description: "Connected art, science, and life through boundless curiosity",
    icon: <Lightbulb className="w-8 h-8" />,
    color: "amber",
    gradient: "from-amber-500 to-amber-600"
  },
  {
    id: "einstein",
    name: "Albert Einstein",
    subtitle: "The Curious Dreamer", 
    description: "Revolutionized understanding through passionate curiosity and imagination",
    icon: <Atom className="w-8 h-8" />,
    color: "purple",
    gradient: "from-purple-500 to-purple-600"
  },
  {
    id: "tesla", 
    name: "Nikola Tesla",
    subtitle: "The Visionary Explorer",
    description: "Saw invisible forces connecting all things through energy and vibration",
    icon: <Zap className="w-8 h-8" />,
    color: "cyan",
    gradient: "from-cyan-500 to-cyan-600"
  }
];

export default function ScientificLens() {
  const [, setLocation] = useLocation();

  const handleScientistSelect = (scientistId: string) => {
    setLocation(`/scientific-dialogue/${scientistId}`);
  };

  return (
    <div className="min-h-screen cosmic-bg text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={() => setLocation("/foundations")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Questions
        </button>
        
        <h1 className="text-2xl font-bold text-cyan-500" data-testid="title-scientific-lens">
          Seeing Through Scientific Lens
        </h1>
        
        <div className="w-20" />
      </header>

      {/* Content */}
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <p className="text-gray-300 text-lg leading-relaxed max-w-3xl mx-auto">
              Explore the world through the eyes of history's greatest scientific minds. 
              Each brought a unique lens to understanding reality through curiosity, observation, and wonder.
            </p>
          </motion.div>

          {/* Scientists Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {scientists.map((scientist, index) => (
              <motion.div
                key={scientist.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                onClick={() => handleScientistSelect(scientist.id)}
                className="group cursor-pointer"
                data-testid={`card-scientist-${scientist.id}`}
              >
                <div className="relative overflow-hidden rounded-xl border border-gray-700 bg-gray-900/50 backdrop-blur-sm hover:border-cyan-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
                  {/* Icon and Gradient */}
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${scientist.gradient} opacity-20 rounded-bl-full`} />
                  
                  <div className="p-6 relative">
                    {/* Icon */}
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${scientist.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <div className="text-white">
                        {scientist.icon}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                      {scientist.name}
                    </h3>
                    
                    <p className={`text-${scientist.color}-400 font-medium mb-3`}>
                      {scientist.subtitle}
                    </p>
                    
                    <p className="text-gray-400 leading-relaxed">
                      {scientist.description}
                    </p>

                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}