import { useLocation } from "wouter";
import { motion } from "framer-motion";
import DialogueBubble from "@/components/dialogue-bubble";

const foundationalQuestions = [
  { id: "universe", text: "What is the universe?" },
  { id: "life", text: "What is life?" },
  { id: "thought", text: "What is thought?" },
  { id: "meaning-existence", text: "What is the meaning of existence?" },
  { id: "philosophy", text: "What is philosophy?" },
  { id: "science", text: "What is science?" },
  { id: "ancient-way", text: "What is the ancient way of life?" },
  { id: "humanity", text: "What is humanity?" },
  { id: "nature", text: "What is nature?" },
  { id: "language", text: "What is language?" },
  { id: "mind", text: "What is mind?" },
  { id: "mystery", text: "What is mystery?" },
  { id: "emotion", text: "What is emotion?" },
  { id: "human-body", text: "What is the human body?" },
  { id: "wisdom", text: "What is wisdom?" },
  { id: "knowledge", text: "What is knowledge?" },
  { id: "virtue", text: "What is virtue?" },
  { id: "friendship", text: "What is friendship?" },
  { id: "relationship", text: "What is a relationship?" }
];

export default function Foundations() {
  const [, setLocation] = useLocation();

  const handleQuestionSelect = (questionId: string) => {
    setLocation(`/foundation-dialogue/${questionId}`);
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col items-center justify-center p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-4xl"
      >
        <DialogueBubble className="text-center mb-8">
          <h2 className="text-2xl font-bold text-cyan-500 mb-4" data-testid="title-foundations">
            Searching for Foundations
          </h2>
          <p className="text-gray-300" data-testid="text-foundation-instruction">
            Explore life's fundamental questions. Each inquiry opens a pathway to deeper understanding.
          </p>
        </DialogueBubble>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {foundationalQuestions.map((question, index) => (
            <motion.div
              key={question.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.05 }}
            >
              <button
                onClick={() => handleQuestionSelect(question.id)}
                className="w-full p-4 rounded-lg bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/20 hover:border-cyan-500/60 transition-all duration-300 hover:scale-105 text-left group"
                data-testid={`button-question-${question.id}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-cyan-500/20 rounded-full flex items-center justify-center group-hover:bg-cyan-500/40 transition-colors">
                    <span className="text-cyan-400 font-bold text-sm">
                      {index + 1}
                    </span>
                  </div>
                  <p className="text-gray-300 group-hover:text-cyan-300 transition-colors">
                    {question.text}
                  </p>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}