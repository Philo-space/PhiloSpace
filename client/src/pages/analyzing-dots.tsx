import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function AnalyzingDots() {
  const [, setLocation] = useLocation();
  const [analysis, setAnalysis] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleBack = () => {
    setLocation("/connecting-choice");
  };

  const handleSubmit = () => {
    if (analysis.trim()) {
      setIsSubmitted(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Choice
        </button>
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-analyzing-dots">
          Analyzing dots
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Introduction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <div className="flex items-start space-x-4 bg-gray-800/40 rounded-xl border border-purple-500/20 p-6">
              <Plus className="w-6 h-6 text-purple-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-one-goal">
                  Everything on this application has only one goal.
                </p>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-grasped-it">
                  Maybe you already grasped it.
                </p>
                <p className="text-gray-100 text-lg leading-relaxed" data-testid="text-analyze-everything">
                  So, please try to analyze everything you learnt from this app and beyond it.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Analysis Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <div className="bg-gray-800/40 rounded-xl border border-cyan-500/20 p-6">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4" data-testid="title-your-analysis">
                Your Analysis:
              </h3>
              <Textarea
                value={analysis}
                onChange={(e) => setAnalysis(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Analyze everything you learnt from this app and beyond it. What is the one goal? What have you discovered about yourself and the universe?"
                className="min-h-[200px] bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-400 resize-none mb-4"
                data-testid="input-analysis"
                disabled={isSubmitted}
              />
              <div className="flex justify-end">
                <Button 
                  onClick={handleSubmit}
                  disabled={!analysis.trim() || isSubmitted}
                  className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-6 py-2"
                  data-testid="button-submit-analysis"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitted ? "Analysis Submitted" : "Submit Analysis"}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Submitted Analysis Display */}
          {isSubmitted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-gray-800/40 rounded-xl border border-purple-500/30 p-6">
                <h3 className="text-lg font-semibold text-purple-400 mb-4" data-testid="title-submitted-analysis">
                  Your Submitted Analysis:
                </h3>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                  <p className="text-gray-200 leading-relaxed whitespace-pre-wrap" data-testid="text-submitted-analysis">
                    {analysis}
                  </p>
                </div>
                <div className="mt-4 text-center">
                  <p className="text-gray-400 text-sm" data-testid="text-analysis-complete">
                    Your analysis has been recorded. The dots are connecting...
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}