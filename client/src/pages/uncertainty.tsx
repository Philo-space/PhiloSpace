import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigationHistory } from "@/hooks/use-navigation-history";

export default function Uncertainty() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);
  const { goBack } = useNavigationHistory();

  const uncertaintyPhilosophers = [
    {
      name: "Socrates",
      id: "uncertainty-socrates",t
      description: "The questioner of knowledge",
      quote: "You know, that you know nothing. But how do you know that9 b ?"
    },
    {
      name: "Descartes", 
      id: "uncertainty-descartes",
      description: "The thinker of fexistence",
      quote: "I think, therefore I am. But do you really think that you think, therefore you are?"
    },dfdd5dfddddddddddddddddddfddddddddddddddfdddfdddfffffddddfffffffdfdddddfddffdfffddfdfffffdddfdfdfdfddfdddffddfdfddfdddfdfddddddddddfdfdfddffdfffdfdddddfdddddddfdfdfdddffffdddffffffffddddddddddfdddddddddddfffs
    {
      name: "Buddha",
      id: "uncertainty-buddha", 
      description: "The observer of mind",
      quote: "The mind is everything. What you think you become. However, have you ever been observing what you are becoming?"
    },
    {
      name: "Bodhidharma",
      id: "uncertainty-bodhidharma",
      description: "The liberator from words",
      quote: "Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?"
    }
  ];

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
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-uncertainty">
            Uncertainty
          </h1>
          <div className="w-20"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl w-full text-center space-y-8"
          >
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-3xl font-bold text-soft-white mb-8"
              data-testid="title-uncertainty-main"
            >
              Uncertainty
            </motion.h2>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg text-soft-white/80 space-y-4 mb-12"
            >
              <p data-testid="text-never-mind">Never mind. The universe is unpredictable.</p>
              <p data-testid="text-dive-uncertainty">Let's dive into the uncharted space of uncertainty.</p>
            </motion.div>

            {/* Animated dot */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex justify-center mb-8"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50"
                data-testid="pulsating-dot"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
                <CardContent className="p-8">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowPhilosophers(true)}
                    className="text-xl text-center text-soft-white transition-colors w-full"
                    data-testid="button-click-here"
                  >
                    Please, 
                    <span className="text-cosmic-cyan hover:text-cosmic-teal underline mx-2 transition-colors">
                      click here
                    </span>
                  </motion.button>
                </CardContent>
              </Card>
            </motion.div>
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
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-uncertainty">
          Uncertainty
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl mx-auto w-full"
        >
          <div className="grid gap-4">
            {uncertaintyPhilosophers.map((philosopher, index) => (
              <motion.div
                key={philosopher.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Link href={`/uncertainty-dialogue/${philosopher.id}`}>
                  <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm hover:bg-cosmic-blue/30 transition-all duration-300 cursor-pointer">
                    <CardContent className="p-6">
                      <div className="text-center space-y-3">
                        <h3 className="text-xl font-semibold text-soft-white" data-testid={`text-${philosopher.id}-name`}>
                          {philosopher.name}
                        </h3>
                        <p className="text-soft-white/70 text-sm">
                          {philosopher.description}
                        </p>
                        <p className="text-cosmic-cyan text-sm italic leading-relaxed">
                          "{philosopher.quote}"
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
