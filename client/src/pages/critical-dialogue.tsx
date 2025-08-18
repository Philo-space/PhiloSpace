import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";

const thinkerInfo = {
  nietzsche: {
    name: "Friedrich Nietzsche",
    color: "red",
    initial: "N",
    openingMessage: "You must have chaos within you to give birth to a dancing star. I hope you are brave enough for it. Right?"
  },
  kierkegaard: {
    name: "Søren Kierkegaard",
    color: "amber",
    initial: "K",
    openingMessage: "The most common form of despair is not being who you are. Are you being yourself?"
  },
  dostoevsky: {
    name: "Fyodor Dostoevsky",
    color: "purple",
    initial: "D",
    openingMessage: "Above all, don't lie to yourself. The man who lies to himself and listens to his own lie comes to a point that he cannot distinguish the truth within him, or around him, and so loses all respect for himself and for others. And having no respect he ceases to love. So, did you not tell yourself?"
  },
  jung: {
    name: "Carl Jung",
    color: "emerald", 
    initial: "J",
    openingMessage: "Your visions will become clear only when you can look into your own heart. Who looks outside, dreams; who looks inside, awakes. Are you looking outside or inside?"
  }
};

export default function CriticalDialogue() {
  const [location, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  
  // Extract thinker from URL path
  const thinkerId = location.split('/critical-dialogue/')[1] || 'nietzsche';
  const thinker = thinkerInfo[thinkerId as keyof typeof thinkerInfo] || thinkerInfo.nietzsche;
  
  const { messages, sendMessage, isLoading } = useAiDialogue(`critical-${thinkerId}`);

  const handleBack = () => {
    setLocation("/critical-thinkers");
  };

  const handleSubmit = async () => {
    if (!userInput.trim()) return;
    
    await sendMessage(userInput);
    setUserInput("");
  };



  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between py-4 px-6 mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className={`text-${thinker.color}-500 hover:text-${thinker.color}-400 hover:bg-${thinker.color}-500/10 p-2`}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className={`text-xl font-semibold text-${thinker.color}-500`} data-testid={`title-dialogue-${thinkerId}`}>
          Dialogue with {thinker.name}
        </h2>
        <div className="w-8"></div> {/* Spacer */}
      </header>

      {/* Dialogue Area - Scrollable with proper spacing for fixed input */}
      <div className="flex-1 overflow-y-auto px-6 pb-80"> {/* Add space for fixed input area */}
        <div className="max-w-2xl mx-auto w-full space-y-6">
          {/* Initial thinker message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <DialogueBubble>
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-br from-${thinker.color}-500 to-${thinker.color}-600 rounded-full flex-shrink-0 flex items-center justify-center`}>
                  <span className="text-white font-bold text-sm">{thinker.initial}</span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold text-${thinker.color}-500 mb-2`} data-testid={`text-${thinkerId}-label`}>
                    {thinker.name}
                  </h4>
                  <p className="text-gray-300 leading-relaxed" data-testid={`text-${thinkerId}-opening`}>
                    {thinker.openingMessage}
                  </p>
                </div>
              </div>
            </DialogueBubble>
          </motion.div>

          {/* Dialogue History */}
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <DialogueBubble>
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${
                    message.role === 'user' 
                      ? 'bg-gradient-to-br from-gray-600 to-gray-700' 
                      : `bg-gradient-to-br from-${thinker.color}-500 to-${thinker.color}-600`
                  }`}>
                    <span className="text-white font-bold text-sm">
                      {message.role === 'user' ? 'Y' : thinker.initial}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold mb-2 ${
                      message.role === 'user' ? 'text-gray-300' : `text-${thinker.color}-500`
                    }`}>
                      {message.role === 'user' ? 'You' : thinker.name}
                    </h4>
                    <div className="text-gray-300 leading-relaxed space-y-4" data-testid={`text-message-${index}`}>
                      {message.content.split('\n\n').map((paragraph, pIndex) => (
                        <p key={pIndex} className="mb-3 last:mb-0">
                          {paragraph.split('\n').map((line, lIndex) => (
                            <span key={lIndex}>
                              {line}
                              {lIndex < paragraph.split('\n').length - 1 && <br />}
                            </span>
                          ))}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </DialogueBubble>
            </motion.div>
          ))}

          {/* Loading State */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <DialogueBubble>
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 bg-gradient-to-br from-${thinker.color}-500 to-${thinker.color}-600 rounded-full flex-shrink-0 flex items-center justify-center`}>
                    <span className="text-white font-bold text-sm">{thinker.initial}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-${thinker.color}-500 mb-2`}>
                      {thinker.name}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400 border-t-transparent"></div>
                      <span className="text-gray-400 text-sm">Thinking deeply...</span>
                    </div>
                  </div>
                </div>
              </DialogueBubble>
            </motion.div>
          )}
        </div>
      </div>

      {/* Fixed Input Area at Bottom */}
      <div className="fixed bottom-16 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent backdrop-blur-sm">
        <div className="max-w-2xl mx-auto">
          <DialogueBubble className="bg-gradient-to-r from-cosmic-blue/30 to-cosmic-blue/20 border-cosmic-cyan/40 shadow-lg shadow-cosmic-cyan/10">
            <h4 className="font-semibold text-cosmic-cyan mb-4 text-sm uppercase tracking-wide" data-testid="text-your-response">
              Your Response
            </h4>
            <Textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full bg-cosmic-blue/30 border border-cosmic-cyan/50 rounded-lg p-4 text-white placeholder-gray-400 focus:border-cosmic-cyan focus:outline-none focus:shadow-lg focus:shadow-cosmic-cyan/20 resize-none min-h-[100px] focus:ring-0 focus-visible:ring-0 transition-all duration-300"
              placeholder="Share your thoughts and continue the philosophical dialogue..."
              disabled={isLoading}
              data-testid="input-user-response"
            />
            
            <div className="flex justify-end mt-4">
              <Button 
                onClick={handleSubmit}
                disabled={!userInput.trim() || isLoading}
                className="bg-gradient-to-r from-cosmic-cyan to-cosmic-teal hover:from-cosmic-teal hover:to-cosmic-cyan text-cosmic-blue px-8 py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-cosmic-cyan/30 transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                data-testid="button-continue-dialogue"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-cosmic-blue border-t-transparent"></div>
                    <span>Thinking...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="w-4 h-4" />
                    <span>Continue Dialogue</span>
                  </div>
                )}
              </Button>
            </div>
          </DialogueBubble>
        </div>
      </div>
    </div>
  );
}