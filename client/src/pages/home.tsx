import { useLocation } from "wouter";
import CosmicDot from "@/components/cosmic-dot";

export default function Home() {
  const [, setLocation] = useLocation();

  const handleDotClick = () => {
    setLocation("/universe");
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      {/* Header */}
      <header className="text-center pt-12 pb-8 px-6">
        <h1 className="text-3xl md:text-4xl font-bold text-cyan-500 mb-2" data-testid="title-philo-space">
          Philo Space
        </h1>
        <p className="text-gray-300 text-lg" data-testid="text-subtitle">
          Explore the infinite through mindful inquiry
        </p>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-6 pb-24">
        <div className="text-center">
          <div className="relative mb-8">
            <CosmicDot onClick={handleDotClick} data-testid="button-cosmic-dot" />
          </div>
          
          <p className="text-gray-400 text-sm max-w-md mx-auto" data-testid="text-instruction">
            Touch the cosmic dot to begin your journey into the depths of philosophical inquiry
          </p>
        </div>
      </main>
    </div>
  );
}
