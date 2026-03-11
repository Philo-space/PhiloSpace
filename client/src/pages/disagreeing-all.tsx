import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, AlertCircle, Send, Trash2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "philoSpace_disagreeingAll";

interface Disagreement {
  id: string;
  content: string;
  createdAt: string;
}

export default function DisagreeingAll() {
  const [, setLocation] = useLocation();
  const [currentDisagreement, setCurrentDisagreement] = useState("");
  const [disagreements, setDisagreements] = useState<Disagreement[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load saved data on component mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setDisagreements(data.disagreements || []);
        setCurrentDisagreement(data.currentDisagreement || "");
      }
    } catch (error) {
      console.error("Failed to load disagreeing data:", error);
    }
  }, []);

  // Save data whenever disagreements or currentDisagreement changes
  useEffect(() => {
    try {
      const dataToSave = {
        disagreements,
        currentDisagreement,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error("Failed to save disagreeing data:", error);
    }
  }, [disagreements, currentDisagreement]);

  const handleBack = () => {
    setLocation("/dot-choice");
  };

  const handleSubmit = () => {
    if (currentDisagreement.trim()) {
      setIsSubmitting(true);
      const newDisagreement: Disagreement = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        content: currentDisagreement.trim(),
        createdAt: new Date().toISOString()
      };
      setDisagreements(prev => [...prev, newDisagreement]);
      setCurrentDisagreement("");
      setTimeout(() => setIsSubmitting(false), 500);
    }
  };

  const handleDelete = (id: string) => {
    setDisagreements(prev => prev.filter(d => d.id !== id));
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
          className="flex items-center text-gray-400 hover:text-red-400 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-semibold text-red-500" data-testid="title-disagreeing-all">
          Disagreeing with all
        </h1>
        <div className="w-16"></div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 pb-24 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Introduction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
            <div className="flex items-start space-x-4 bg-gray-800/40 rounded-xl border border-red-500/20 p-6">
              <AlertCircle className="w-6 h-6 text-red-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-radical-skepticism">
                  <strong>The Path of Radical Skepticism</strong>
                </p>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-question-everything">
                  Sometimes the path of disagreement leads to the deepest truths.
                  By questioning everything, even the dots themselves, you walk the road of radical skepticism.
                </p>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-challenge">
                  What assumptions do you challenge? What beliefs feel questionable?
                  What "truths" seem constructed rather than real?
                </p>
                <p className="text-gray-100 text-lg leading-relaxed" data-testid="text-courage">
                  Express your doubts with courage. In the space of uncertainty, new understanding can emerge.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Disagreement Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <div className="bg-gray-800/40 rounded-xl border border-red-500/20 p-6">
              <h3 className="text-lg font-semibold text-red-400 mb-4" data-testid="title-your-disagreement">
                Express Your Disagreement:
              </h3>
              <Textarea
                value={currentDisagreement}
                onChange={(e) => setCurrentDisagreement(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="What do you question? What assumptions do you challenge? What beliefs seem flawed or incomplete? Express your radical doubt..."
                className="min-h-[150px] bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-400 resize-none mb-4"
                data-testid="input-disagreement"
              />
              <div className="flex items-center justify-between">
                <p className="text-gray-500 text-sm">Press Ctrl+Enter to submit</p>
                <Button
                  onClick={handleSubmit}
                  disabled={!currentDisagreement.trim() || isSubmitting}
                  className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-6 py-2"
                  data-testid="button-submit-disagreement"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Recording..." : "Record Dissent"}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Disagreements List */}
          {disagreements.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h3 className="text-lg font-semibold text-red-400 mb-4" data-testid="title-your-disagreements">
                Your Recorded Disagreements ({disagreements.length}):
              </h3>
              {disagreements.map((disagreement, index) => (
                <motion.div
                  key={disagreement.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-gray-800/40 rounded-xl border border-red-500/30 p-6 group"
                  data-testid={`disagreement-${index}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-3 h-3 bg-red-400 rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                      <div className="flex-1">
                        <p className="text-gray-200 leading-relaxed whitespace-pre-wrap" data-testid={`text-disagreement-${index}`}>
                          {disagreement.content}
                        </p>
                        <p className="text-gray-500 text-sm mt-2">
                          {new Date(disagreement.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(disagreement.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all ml-4"
                      data-testid={`button-delete-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}

              {/* Encouragement message */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-6 text-center"
              >
                <p className="text-gray-400 text-sm" data-testid="text-encouragement">
                  Your skepticism is valuable. By questioning deeply, you move closer to authentic understanding.
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* Philosophical prompt when empty */}
          {disagreements.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="flex flex-col items-center mt-8"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-red-600/30 to-red-800/30 rounded-full flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-full opacity-70 animate-pulse"></div>
              </div>
              <p className="text-gray-400 text-center max-w-md" data-testid="text-start-questioning">
                Begin your journey of radical skepticism. Question everything you've been told,
                challenge the comfortable assumptions, and explore the uncomfortable truths.
              </p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}