import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

export default function Uncertainty() {
  const [showPhilosophers, setShowPhilosophers] = useState(false);

  const uncertaintyPhilosophers = [
    {
      name: "Socrates",
      id: "uncertainty-socrates",
      description: "The questioner of knowledge"
    },
    {
      name: "Descartes", 
      id: "uncertainty-descartes",
      description: "The thinker of existence"
    },
    {
      name: "Buddha",
      id: "uncertainty-buddha", 
      description: "The observer of mind"
    },
    {
      name: "Bodhidharma",
      id: "uncertainty-bodhidharma",
      description: "The liberator from words"
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen cosmic-bg">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold text-white mb-8">
            Uncertainty
          </h1>
          
          <div className="text-lg text-gray-200 space-y-4">
            <p>Never mind. The universe is unpredictable.</p>
            <p>Let's dive into the uncharted space of uncertainty.</p>
          </div>
        </div>

        {!showPhilosophers ? (
          <Card className="bg-black/20 border-purple-500/30 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="space-y-6">
                <p className="text-xl text-center text-gray-200 mb-6">
                  Please, 
                  <button 
                    onClick={() => setShowPhilosophers(true)}
                    className="text-purple-400 hover:text-purple-300 underline mx-2"
                    data-testid="button-click-here"
                  >
                    click here
                  </button>
                </p>
                
                <div className="flex justify-center">
                  <div className="w-4 h-4 bg-purple-500 rounded-full animate-pulse glow-pulse"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {uncertaintyPhilosophers.map((philosopher) => (
              <Link key={philosopher.id} href={`/uncertainty-dialogue/${philosopher.id}`}>
                <Card className="bg-black/20 border-purple-500/30 backdrop-blur-sm hover:bg-black/30 transition-all duration-300 cursor-pointer">
                  <CardContent className="p-6">
                    <div className="text-center space-y-2">
                      <h3 className="text-xl font-semibold text-white" data-testid={`text-${philosopher.id}-name`}>
                        {philosopher.name}
                      </h3>
                      <p className="text-gray-300 text-sm">
                        {philosopher.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
