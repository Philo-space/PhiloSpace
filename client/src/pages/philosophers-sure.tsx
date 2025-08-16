import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const philosophers = [
  {
    id: "heraclitus",
    name: "Heraclitus",
    description: "The philosopher of flux and change"
  },
  {
    id: "zhuangzi", 
    name: "Zhuangzi",
    description: "The Daoist master of transformation"
  },
  {
    id: "plato",
    name: "Plato",
    description: "The philosopher of eternal forms"
  },
  {
    id: "rumi",
    name: "Rumi",
    description: "The mystic poet of divine love"
  }
];

export default function PhilosophersSure() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);

  const handlePhilosopherSelect = (philosopherId: string) => {
    // Store where we're coming from so dialogue can navigate back properly
    sessionStorage.setItem('dialogueReferrer', 'philosophers-sure');
    setLocation(`/dialogue/${philosopherId}`);
  };

  if (!showPhilosophers) {
    return (
      <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/why-inquiry")}
            className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-sure-intro">
            Why? - Sure
          </h1>
          <div className="w-20"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl w-full text-center"
          >
            <div className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-12 backdrop-blur-sm">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-3xl font-bold text-cosmic-cyan mb-6" 
                data-testid="text-great-thinking"
              >
                Great. Thinking itself can be delusional.
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-8"
                data-testid="text-awareness-key"
              >
                But is awareness really key to understanding?
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="text-lg text-soft-white mb-12"
                data-testid="text-dive-in"
              >
                Let's dive in
              </motion.p>
              
              {/* Animated dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="flex justify-center mb-8"
              >
                <motion.button
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  onClick={() => setShowPhilosophers(true)}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 1.0 }}
                className="text-lg text-cosmic-cyan"
                data-testid="text-click-here"
              >
                Please click here
              </motion.p>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/why-inquiry")}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-sure">
          Why? - Sure
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl w-full"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-cosmic-cyan mb-4" data-testid="title-philosophers">
              Choose Your Philosophical Guide
            </h2>
            <p className="text-soft-white/80" data-testid="text-philosopher-instruction">
              Select a philosopher to begin your dialogue about awareness and understanding
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {philosophers.map((philosopher, index) => (
              <motion.div
                key={philosopher.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card 
                  className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm hover:bg-cosmic-blue/30 transition-all duration-300 cursor-pointer hover:scale-105"
                  onClick={() => handlePhilosopherSelect(philosopher.id)}
                  data-testid={`button-philosopher-${philosopher.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-cosmic-cyan to-cosmic-teal rounded-full flex items-center justify-center">
                        <span className="text-cosmic-blue font-bold text-xl">
                          {philosopher.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-cosmic-cyan mb-2">
                          {philosopher.name}
                        </h3>
                        <p className="text-soft-white/70 text-sm">
                          {philosopher.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}