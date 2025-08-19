import { useEffect, useState } from 'react';

interface WelcomeScreenProps {
  onComplete: () => void;
}

export function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 100); // Small delay for smooth transition
          return 100;
        }
        return prev + 2; // Increment by 2% every 100ms = 5 seconds total
      });
    }, 100);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen cosmic-bg flex items-center justify-center relative overflow-hidden">
      {/* Cosmic background effects */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-teal-300 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-cyan-300 rounded-full animate-pulse delay-2000"></div>
        <div className="absolute top-2/3 right-1/4 w-1 h-1 bg-teal-400 rounded-full animate-pulse delay-3000"></div>
        <div className="absolute bottom-1/3 right-2/3 w-2 h-2 bg-cyan-500 rounded-full animate-pulse delay-4000"></div>
      </div>

      {/* Main content */}
      <div className="text-center max-w-md mx-auto px-6 relative z-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-soft-white mb-8 tracking-wide">
            Welcome
          </h1>
          
          <div className="space-y-4 text-lg text-soft-white/90 leading-relaxed">
            <p>Dear friend,</p>
            
            <p>You are going to <span className="text-cosmic-cyan font-semibold">Philo Space</span>, where you can experience authentic conversations with the world’s greatest thinkers..</p>
            
            <p>But please remember.</p>
            
            <div className="space-y-2 text-cosmic-cyan font-medium">
              <p>Think before you ask.</p>
              <p>Think before you do.</p>
              <p>Pause and ponder.</p>
              <p>Do not blindly believe in.</p>
            </div>
            
            <p className="pt-4">Thank you.</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-cosmic-blue/30 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-cosmic-cyan to-cosmic-teal transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <p className="text-sm text-soft-white/60 mt-3">
          Loading Philo Space...
        </p>
      </div>
    </div>
  );
}