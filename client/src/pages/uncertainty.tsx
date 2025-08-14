import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

export default function Uncertainty() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);

  const uncertaintyPhilosophers = [
    {
      name: "Socrates",
      id: "uncertainty-socrates",
      description: "The questioner of knowledge",
      quote: "You know, that you know nothing. But how do you know that?"
    },
    {
      name: "Descartes", 
      id: "uncertainty-descartes",
      description: "The thinker of existence",
      quote: "I think, therefore I am. But do you really think that you think, therefore you are?"
    },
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
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-uncertainty">
          Uncertainty
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-soft-white mb-8">
              Uncertainty
            </h2>
            
            <div className="text-lg text-soft-white/80 space-y-4">
              <p>Never mind. The universe is unpredictable.</p>
              <p>Let's dive into the uncharted space of uncertainty.</p>
            </div>
          </div>

          {!showPhilosophers ? (
            <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <p className="text-xl text-center text-soft-white mb-6">
                    Please, 
                    <button 
                      onClick={() => setShowPhilosophers(true)}
                      className="text-cosmic-cyan hover:text-cosmic-teal underline mx-2 transition-colors"
                      data-testid="button-click-here"
                    >
                      click here
                    </button>
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {uncertaintyPhilosophers.map((philosopher) => (
                <Link key={philosopher.id} href={`/uncertainty-dialogue/${philosopher.id}`}>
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
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
