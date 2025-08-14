import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const categories = [
  { id: "universe", name: "Universe", number: 1 },
  { id: "galaxies", name: "Galaxies", number: 2 },
  { id: "stars", name: "Stars", number: 3 },
  { id: "planets", name: "Planets", number: 4 },
  { id: "world", name: "World", number: 5 },
  { id: "life", name: "Life", number: 6 },
  { id: "nature", name: "Nature", number: 7 },
  { id: "animal-kingdom", name: "Animal kingdom", number: 8 },
  { id: "fauna", name: "Fauna", number: 9 },
  { id: "humanity", name: "Humanity", number: 10 },
  { id: "economy", name: "Economy", number: 11 },
  { id: "science", name: "Science", number: 12 },
  { id: "society", name: "Society", number: 13 },
  { id: "states", name: "States", number: 14 },
  { id: "mind", name: "Mind", number: 15 },
  { id: "body", name: "Body", number: 16 },
  { id: "cells", name: "Cells", number: 17 },
  { id: "artificial-intelligence", name: "Artificial intelligence", number: 18 },
  { id: "psychology", name: "Psychology", number: 19 },
  { id: "mystery", name: "Mystery", number: 20 }
];

export default function ArchitectureExploration() {
  const [, setLocation] = useLocation();

  const handleCategorySelect = (categoryId: string) => {
    setLocation(`/architecture-category/${categoryId}`);
  };

  const handleBack = () => {
    setLocation("/philosophers");
  };

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <button 
          onClick={handleBack}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to How
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-architecture">
          In search for architecture of all things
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
            className="text-3xl font-bold text-cosmic-cyan mb-8"
            data-testid="title-enjoy-mystery"
          >
            Enjoy the mystery.
          </motion.h2>
        </div>
        
        <div className="max-w-4xl mx-auto w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => handleCategorySelect(category.id)}
                className="p-6 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-cyan-500/20 rounded-xl hover:border-cyan-400/40 transition-all duration-300 text-left group"
                data-testid={`button-category-${category.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
                    <span className="text-cyan-400 font-bold text-lg">
                      {category.number}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors">
                    {category.name}
                  </h3>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}