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

  const handlePhilosopherSelect = (philosopherId: string) => {
    setLocation(`/dialogue/${philosopherId}`);
  };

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
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Why
        </Button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-sure">
          Why? - Sure
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="max-w-4xl w-full">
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
        </div>
      </main>
    </div>
  );
}