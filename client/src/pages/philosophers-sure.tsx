import { Link } from "wouter";
import BackButton from "@/components/back-button";

export default function PhilosophersSure() {
  const philosophers = [
    { 
      id: "socrates", 
      name: "Socrates", 
      era: "469-399 BCE", 
      domain: "Classical Philosophy",
      question: "You know, that you know nothing. But how do you know that?"
    },
    { 
      id: "descartes", 
      name: "René Descartes", 
      era: "1596-1650", 
      domain: "Modern Philosophy",
      question: "I think, therefore I am. But do you really think that you think, therefore you are?"
    },
    { 
      id: "buddha", 
      name: "Buddha", 
      era: "563-483 BCE", 
      domain: "Buddhist Philosophy",
      question: "The mind is everything. What you think you become. However, have you ever been observing what you are becoming?"
    },
    { 
      id: "bodhidharma", 
      name: "Bodhidharma", 
      era: "5th-6th century", 
      domain: "Zen Buddhism",
      question: "Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?"
    }
  ];

  return (
    <div className="min-h-screen cosmic-bg p-6">
      <BackButton />
      
      <div className="max-w-2xl mx-auto pt-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-soft-white mb-4">
            Choose Your Philosopher
          </h1>
          <p className="text-lg text-soft-white/80">
            Select a philosopher to begin your dialogue
          </p>
        </div>

        <div className="grid gap-4">
          {philosophers.map((philosopher) => (
            <Link
              key={philosopher.id}
              href={`/sure-dialogue/${philosopher.id}`}
              className="block"
            >
              <div className="glass-card p-6 hover:scale-[1.02] transition-transform cursor-pointer">
                <h3 className="text-xl font-semibold text-soft-white mb-2">
                  {philosopher.name}
                </h3>
                <p className="text-cosmic-blue text-sm mb-1">{philosopher.era}</p>
                <p className="text-soft-white/70 text-sm mb-3">{philosopher.domain}</p>
                <p className="text-soft-white/90 text-sm italic border-l-2 border-cosmic-purple pl-3">
                  "{philosopher.question}"
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}