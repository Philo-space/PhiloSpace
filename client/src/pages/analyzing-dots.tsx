import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "philoSpace_analyzingDots";

export default function AnalyzingDots() {
  const [, setLocation] = useLocation();
  const [analysis, setAnalysis] = useState("");
  const [submittedAnalyses, setSubmittedAnalyses] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load saved data on component mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setAnalysis(data.currentAnalysis || "");
        setSubmittedAnalyses(data.submittedAnalyses || []);
      }
    } catch (error) {
      console.error("Failed to load analyzing dots data:", error);
    }
  }, []);

  // Save data whenever analysis or submittedAnalyses changes
  useEffect(() => {
    try {
      const dataToSave = {
        currentAnalysis: analysis,
        submittedAnalyses,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error("Failed to save analyzing dots data:", error);
    }
  }, [analysis, submittedAnalyses]);

  const handleBack = () => {
    setLocation("/connecting-choice");
  };

  const handleSubmit = () => {
    if (analysis.trim()) {
      setIsSubmitting(true);
      // Add the current analysis to the list of submitted analyses
      setSubmittedAnalyses(prev => [...prev, analysis.trim()]);
      // Clear the form for the next analysis
      setAnalysis("");
      // Reset submitting state after a brief moment
      setTimeout(() => setIsSubmitting(false), 500);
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
          <ArrowLeft className="w-5 h-5" />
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
              />
              <div className="flex justify-end">
                <Button 
                  onClick={handleSubmit}
                  disabled={!analysis.trim() || isSubmitting}
                  className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-6 py-2"
                  data-testid="button-submit-analysis"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Submitting..." : "Submit Analysis"}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Submitted Analyses Display */}
          {submittedAnalyses.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold text-purple-400 mb-4" data-testid="title-submitted-analyses">
                Your Submitted Analyses ({submittedAnalyses.length}):
              </h3>
              {submittedAnalyses.map((submittedAnalysis, index) => (
                <div key={index} className="bg-gray-800/40 rounded-xl border border-purple-500/30 p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-purple-300" data-testid={`title-analysis-${index + 1}`}>
                      Analysis #{index + 1}
                    </h4>
                    <span className="text-xs text-gray-400">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                    <p className="text-gray-200 leading-relaxed whitespace-pre-wrap" data-testid={`text-submitted-analysis-${index + 1}`}>
                      {submittedAnalysis}
                    </p>
                  </div>
                </div>
              ))}
              <div className="mt-4 text-center">
                <p className="text-gray-400 text-sm" data-testid="text-analysis-complete">
                  Your analyses have been recorded. The dots are connecting... Continue adding more insights!
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}