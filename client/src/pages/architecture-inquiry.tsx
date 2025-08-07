import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function ArchitectureInquiry() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={() => setLocation("/mystery-exploration")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Mystery
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-architecture">
          Architecture of All Things
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="text-center max-w-2xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl font-bold text-cyan-500 mb-4" data-testid="text-search-architecture">
              In search for architecture of all things
            </h2>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <h3 className="text-2xl font-semibold text-blue-400 mb-4" data-testid="text-systemic-design">
              Getting to know the systemic design
            </h3>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <h3 className="text-2xl font-semibold text-purple-400 mb-8" data-testid="text-critical-investigating">
              Critical way of investigating
            </h3>
          </motion.div>

          {/* Not Sure - Show Philosophers Directly */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="w-full max-w-4xl"
          >
            <div className="text-center mb-8">
              <h3 className="text-xl font-semibold text-cyan-400 mb-4">Choose Your Philosophical Guide</h3>
              <p className="text-gray-400">Not sure? Explore any of these philosophical masters</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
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
              ].map((philosopher, index) => (
                <motion.div
                  key={philosopher.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.2 + index * 0.1 }}
                  className="bg-gray-800/40 rounded-xl border border-cyan-500/20 overflow-hidden hover:border-cyan-400/40 transition-all duration-300 cursor-pointer"
                  onClick={() => setLocation(`/dialogue/${philosopher.id}`)}
                  data-testid={`card-philosopher-${philosopher.id}`}
                >
                  <div className="aspect-video bg-gradient-to-br from-cyan-900/20 to-blue-900/20 relative overflow-hidden">
                    <img 
                      src={philosopher.image} 
                      alt={philosopher.name}
                      className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent"></div>
                  </div>
                  
                  <div className="p-6">
                    <h4 className="text-xl font-semibold text-cyan-400 mb-2">
                      {philosopher.name}
                    </h4>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {philosopher.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}