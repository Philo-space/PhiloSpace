import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Plus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "philoSpace_addingDots";

export default function AddingDots() {
  const [, setLocation] = useLocation();
  const [entries, setEntries] = useState<string[]>([]);
  const [currentEntry, setCurrentEntry] = useState("");

  // Load saved data on component mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setEntries(data.entries || []);
        setCurrentEntry(data.currentEntry || "");
      }
    } catch (error) {
      console.error("Failed to load adding dots data:", error);
    }
  }, []);

  // Save data whenever entries or currentEntry changes
  useEffect(() => {
    try {
      const dataToSave = {
        entries,
        currentEntry,
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error("Failed to save adding dots data:", error);
    }
  }, [entries, currentEntry]);

  const handleBack = () => {
    setLocation("/connecting-choice");
  };

  const handleAddEntry = () => {
    if (currentEntry.trim()) {
      setEntries([...entries, currentEntry.trim()]);
      setCurrentEntry("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAddEntry();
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
        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-adding-dots">
          Adding dots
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
            <div className="flex items-start space-x-4 bg-gray-800/40 rounded-xl border border-green-500/20 p-6">
              <Plus className="w-6 h-6 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-dear-friend">
                  <strong>Dear friend,</strong>
                </p>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-add-learnt">
                  You can add what you learnt and understood until now in this page.
                </p>
                <p className="text-gray-100 text-lg leading-relaxed mb-4" data-testid="text-interconnected">
                  By adding these, you may know everything you learnt is interconnected.
                </p>
                <p className="text-gray-100 text-lg leading-relaxed" data-testid="text-be-honest">
                  Please, try to be honest yourself.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Entry Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <div className="bg-gray-800/40 rounded-xl border border-cyan-500/20 p-6">
              <h3 className="text-lg font-semibold text-cyan-400 mb-4" data-testid="title-add-understanding">
                Add what you learnt and understood:
              </h3>
              <Textarea
                value={currentEntry}
                onChange={(e) => setCurrentEntry(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Share what you have learnt and understood from this journey..."
                className="min-h-[120px] bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-400 resize-none mb-4"
                data-testid="input-entry"
              />
              <div className="flex justify-end">
                <Button 
                  onClick={handleAddEntry}
                  disabled={!currentEntry.trim()}
                  className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-6 py-2"
                  data-testid="button-add-entry"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Entry
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Entries List */}
          {entries.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <h3 className="text-lg font-semibold text-cyan-400 mb-4" data-testid="title-your-dots">
                Your Connected Dots:
              </h3>
              <div className="space-y-4">
                {entries.map((entry, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-gray-800/40 rounded-xl border border-gray-700/50 p-4"
                    data-testid={`entry-${index}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-400 rounded-full mt-3 flex-shrink-0"></div>
                      <p className="text-gray-200 leading-relaxed">{entry}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}