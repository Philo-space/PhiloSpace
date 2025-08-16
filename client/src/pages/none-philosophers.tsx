import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function NonePhilosophers() {
  const [, setLocation] = useLocation();
  const [showPhilosophers, setShowPhilosophers] = useState(false);

  const handleBack = () => {
    setLocation("/why-inquiry");
  };

  const handlePhilosopherSelect = (philosopher: string) => {
    // Store where we're coming from so dialogue can navigate back properly
    sessionStorage.setItem('dialogueReferrer', 'none-philosophers');
    setLocation(`/dialogue/${philosopher}`);
  };

  const philosophers = [
    {
      id: "laotzu",
      name: "Lao Tzu",
      description: "Ancient Chinese philosopher and founder of Taoism",
      borderColor: "border-emerald-500/30",
      hoverColor: "hover:border-emerald-400/50",
      textColor: "text-emerald-400",
      hoverTextColor: "group-hover:text-emerald-300",
      orbColor: "from-emerald-400 to-emerald-600",
      shadowColor: "shadow-emerald-500/30"
    },
    {
      id: "aristotle", 
      name: "Aristotle",
      description: "Ancient Greek philosopher and polymath",
      borderColor: "border-blue-500/30",
      hoverColor: "hover:border-blue-400/50",
      textColor: "text-blue-400",
      hoverTextColor: "group-hover:text-blue-300",
      orbColor: "from-blue-400 to-blue-600",
      shadowColor: "shadow-blue-500/30"
    },
    {
      id: "nagarjuna",
      name: "Nagarjuna", 
      description: "Buddhist philosopher and founder of Madhyamaka",
      borderColor: "border-purple-500/30",
      hoverColor: "hover:border-purple-400/50",
      textColor: "text-purple-400",
      hoverTextColor: "group-hover:text-purple-300",
      orbColor: "from-purple-400 to-purple-600",
      shadowColor: "shadow-purple-500/30"
    },
    {
      id: "alfarabi",
      name: "Al-Farabi",
      description: "Islamic philosopher known as the Second Teacher",
      borderColor: "border-amber-500/30",
      hoverColor: "hover:border-amber-400/50",
      textColor: "text-amber-400",
      hoverTextColor: "group-hover:text-amber-300",
      orbColor: "from-amber-400 to-amber-600",
      shadowColor: "shadow-amber-500/30"
    }
  ];

  if (!showPhilosophers) {
    return (
      <div className="min-h-screen cosmic-bg text-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <button 
            onClick={handleBack}
            className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-none-intro">
            Why? - None
          </h1>
          <div className="w-16"></div>
        </header>

        {/* Intro Content */}
        <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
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
                className="text-3xl font-bold text-cosmic-cyan mb-8" 
                data-testid="text-universe-questions"
              >
                The universe is full of questions.
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-find-out"
              >
                Let's try to find out
              </motion.p>
              
              {/* Blue dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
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
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-lg text-cosmic-cyan"
                data-testid="text-click-here"
              >
                Please, click here
              </motion.p>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-none-philosophers">
          Philosophical Wisdom
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl w-full"
        >
          {/* Philosophers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {philosophers.map((philosopher, index) => (
              <motion.button
                key={philosopher.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => handlePhilosopherSelect(philosopher.id)}
                className={`p-8 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border ${philosopher.borderColor} rounded-xl ${philosopher.hoverColor} transition-all duration-300 text-left group`}
                data-testid={`button-philosopher-${philosopher.id}`}
              >
                <div className="flex flex-col items-center text-center">
                  {/* Glowing orb for each philosopher */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: index * 0.5
                    }}
                    className={`w-16 h-16 bg-gradient-to-r ${philosopher.orbColor} rounded-full mb-6 shadow-xl ${philosopher.shadowColor}`}
                  ></motion.div>
                  
                  <h3 className={`text-2xl font-bold ${philosopher.textColor} mb-3 ${philosopher.hoverTextColor} transition-colors`}>
                    {philosopher.name}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {philosopher.description}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}