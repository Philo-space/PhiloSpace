import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";

export default function SocratesDialogue() {
  const [, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  const { messages, sendMessage, isLoading } = useAiDialogue("socrates");

  const handleBack = () => {
    setLocation("/philosophers");
  };

  const handleSubmit = async () => {
    if (!userInput.trim()) return;
    
    await sendMessage(userInput);
    setUserInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col p-6 pb-24">
      {/* Header */}
      <header className="flex items-center justify-between py-4 mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="text-cyan-500 hover:text-blue-500 hover:bg-cyan-500/10 p-2"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-semibold text-cyan-500" data-testid="title-dialogue-socrates">
          Dialogue with Socrates
        </h2>
        <div className="w-8"></div> {/* Spacer */}
      </header>

      {/* Dialogue Area */}
      <div className="flex-1 max-w-2xl mx-auto w-full space-y-6">
        {/* Initial Socrates message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <DialogueBubble>
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex-shrink-0 flex items-center justify-center">
                <span className="text-black font-bold text-lg">S</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-cyan-500 mb-2" data-testid="text-socrates-label">
                  Socrates
                </h4>
                <p className="text-gray-300 leading-relaxed" data-testid="text-socrates-opening">
                  You know that you know nothing. But how do you know that?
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
                    : 'bg-gradient-to-br from-cyan-500 to-blue-500'
                }`}>
                  <span className="text-white font-bold text-lg">
                    {message.role === 'user' ? 'Y' : 'S'}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${
                    message.role === 'user' ? 'text-gray-300' : 'text-cyan-500'
                  }`}>
                    {message.role === 'user' ? 'You' : 'Socrates'}
                  </h4>
                  <p className="text-gray-300 leading-relaxed" data-testid={`text-message-${index}`}>
                    {message.content}
                  </p>
                </div>
              </div>
            </DialogueBubble>
          </motion.div>
        ))}

        {/* User Input Area */}
        <DialogueBubble>
          <h4 className="font-semibold text-blue-500 mb-4" data-testid="text-your-response">
            Your Response
          </h4>
          <Textarea 
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border border-cyan-500/30 rounded-lg p-4 text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none resize-none min-h-[100px]"
            placeholder="Share your thoughts on this profound question..."
            disabled={isLoading}
            data-testid="input-user-response"
          />
          
          <div className="flex justify-end mt-4">
            <Button 
              onClick={handleSubmit}
              disabled={!userInput.trim() || isLoading}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 text-black px-6 py-2 rounded-full font-medium hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 disabled:opacity-50"
              data-testid="button-continue-dialogue"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent"></div>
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
  );
}
