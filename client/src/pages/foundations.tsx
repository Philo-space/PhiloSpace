import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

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

  const handleQuestionSelect = (questionId: string) => {
    setLocation(`/foundation-dialogue/${questionId}`);
  };

  const handleBack = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <button 
          onClick={handleBack}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-foundations">
          Searching for Foundations
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6 pb-24">
        <div className="text-center mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl font-bold text-cosmic-cyan mb-8"
            data-testid="title-explore-questions"
          >
            Explore fundamental questions about existence, meaning, and reality through contemplative inquiry and philosophical reflection.
          </motion.h2>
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
      </main>
    </div>
  );
}