import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Microscope, BookOpen } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";

const foundationalQuestions = [
  { id: "universe", text: "What is the universe?", number: 1 },
  { id: "life", text: "What is life?", number: 2 },
  { id: "thought", text: "What is thought?", number: 3 },
  { id: "meaning-existence", text: "What is the meaning of existence?", number: 4 },
  { id: "philosophy", text: "What is philosophy?", number: 5 },
  { id: "science", text: "What is science?", number: 6 },
  { id: "ancient-way", text: "What is the ancient way of life?", number: 7 },
  { id: "humanity", text: "What is humanity?", number: 8 },
  { id: "nature", text: "What is nature?", number: 9 },
  { id: "language", text: "What is language?", number: 10 },
  { id: "mind", text: "What is mind?", number: 11 },
  { id: "mystery", text: "What is mystery?", number: 12 },
  { id: "emotion", text: "What is emotion?", number: 13 },
  { id: "human-body", text: "What is the human body?", number: 14 },
  { id: "wisdom", text: "What is wisdom?", number: 15 },
  { id: "knowledge", text: "What is knowledge?", number: 16 },
  { id: "virtue", text: "What is virtue?", number: 17 },
  { id: "friendship", text: "What is friendship?", number: 18 },
  { id: "relationship", text: "What is a relationship?", number: 19 }
];

export default function Foundations() {
  const [, setLocation] = useLocation();
  const [selectedSection, setSelectedSection] = useState<"foundations" | "scientific" | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [showFoundationsQuestions, setShowFoundationsQuestions] = useState(false);

  const handleQuestionSelect = (questionId: string) => {
    setLocation(`/foundation-dialogue/${questionId}`);
  };

  const handleScientificLens = () => {
    setLocation("/scientific-lens");
  };

  const handleBack = () => {
    if (selectedSection === "foundations" && showFoundationsQuestions) {
      setShowFoundationsQuestions(false);
    } else if (selectedSection) {
      setSelectedSection(null);
    } else {
      setLocation("/");
    }
  };

  if (selectedSection === "foundations" && !showFoundationsQuestions) {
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
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-foundations-intro">
            Searching for Foundations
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
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-explore-questions"
              >
                Explore life's fundamental questions. Each inquiry opens a pathway to deeper understanding.
              </motion.p>
              
              {/* Animated dot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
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
                  onClick={() => setShowFoundationsQuestions(true)}
                  className="w-16 h-16 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 hover:shadow-blue-500/80 transition-all duration-300"
                  data-testid="button-intro-dot"
                />
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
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

  if (selectedSection === "foundations" && showFoundationsQuestions) {
    return (
      <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-4xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button 
              onClick={handleBack}
              className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-cyan-500" data-testid="title-foundations">
              Searching for Foundations
            </h2>
            <div className="w-20" />
          </div>

          <div className="max-w-4xl mx-auto w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {foundationalQuestions.map((question, index) => (
                <motion.button
                  key={question.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleQuestionSelect(question.id)}
                  className="p-6 bg-gradient-to-br from-gray-800/40 to-gray-900/60 border border-cyan-500/20 rounded-xl hover:border-cyan-400/40 transition-all duration-300 text-left group"
                  data-testid={`button-question-${question.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center group-hover:bg-cyan-500/30 transition-colors">
                      <span className="text-cyan-400 font-bold text-lg">
                        {question.number}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-200 group-hover:text-cyan-300 transition-colors">
                      {question.text}
                    </h3>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!showOptions) {
    return (
      <div className="min-h-screen cosmic-bg text-white flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <button 
            onClick={() => setLocation("/")}
            className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-what-intro">
            What?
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
                data-testid="text-universe-wonder"
              >
                The universe is full of wonder.
              </motion.h2>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl text-soft-white mb-12"
                data-testid="text-curiosity-die"
              >
                Don't let your curiosity die.
              </motion.p>
              
              {/* Animated dot */}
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
                  onClick={() => setShowOptions(true)}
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
    <div className="min-h-screen cosmic-bg text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-8 border-b border-gray-700/30">
        <button 
          onClick={() => setLocation("/")}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        
        <h1 className="text-page-header text-cyan-400" data-testid="title-what">
          What?
        </h1>
        
        <div className="w-20" />
      </header>

      {/* Content */}
      <main className="flex-1 p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >


          {/* Navigation Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onClick={() => setSelectedSection("foundations")}
              className="group cursor-pointer"
              data-testid="card-foundations"
            >
              <div className="modern-card hover-lift tap-scale group">
                <div className="p-10 relative">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-600 mb-8 group-hover:scale-110 transition-transform duration-300">
                    <BookOpen className="icon-philosopher text-white" />
                  </div>

                  <h3 className="text-card-title text-white mb-4 group-hover:text-cyan-400 transition-colors">
                    Searching for Foundations
                  </h3>
                  
                  <p className="text-instruction mb-6">
                    Explore fundamental questions about existence, meaning, and reality through contemplative inquiry and philosophical reflection.
                  </p>

                  <div className="text-option text-cyan-400">
                    19 foundational questions →
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              onClick={handleScientificLens}
              className="group cursor-pointer"
              data-testid="card-scientific"
            >
              <div className="modern-card hover-lift tap-scale group">
                <div className="p-10 relative">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 mb-8 group-hover:scale-110 transition-transform duration-300">
                    <Microscope className="icon-philosopher text-white" />
                  </div>

                  <h3 className="text-card-title text-white mb-4 group-hover:text-blue-400 transition-colors">
                    Seeing Through Scientific Lens
                  </h3>
                  
                  <p className="text-instruction mb-6">
                    Explore through the eyes of history's greatest scientific minds - Newton, Einstein, Tesla, and Leonardo da Vinci.
                  </p>

                  <div className="text-option text-blue-400">
                    4 scientific minds →
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}