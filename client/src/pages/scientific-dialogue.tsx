import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Send, Microscope, Lightbulb, Atom, Zap } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import DialogueBubble from "@/components/dialogue-bubble";
import { useScientificDialogue } from "@/hooks/use-scientific-dialogue";

const scientistInfo = {
  "newton": {
    name: "Isaac Newton",
    subtitle: "The Systematic Observer",
    icon: <Microscope className="w-8 h-8" />,
    color: "blue",
    gradient: "from-blue-500 to-blue-600",
    initial: "N",
    startingMessage: "I discovered gravity not because I was smarter than others, but because I asked 'Why?' when the apple fell. Millions saw it happen, but I wondered: why down, not up or sideways? So tell me, what everyday occurrence have you stopped questioning that might hold deeper wisdom?"
  },
  "leonardo": {
    name: "Leonardo Da Vinci",
    subtitle: "The Renaissance Explorer", 
    icon: <Lightbulb className="w-8 h-8" />,
    color: "amber",
    gradient: "from-amber-500 to-amber-600",
    initial: "L",
    startingMessage: "Learning never exhausts the mind. What do you want to learn now?"
  },
  "einstein": {
    name: "Albert Einstein",
    subtitle: "The Curious Dreamer",
    icon: <Atom className="w-8 h-8" />,
    color: "purple", 
    gradient: "from-purple-500 to-purple-600",
    initial: "E",
    startingMessage: "I have no special talents. I am only passionately curious. Did you not let your curiosity die?"
  },
  "tesla": {
    name: "Nikola Tesla",
    subtitle: "The Visionary Explorer",
    icon: <Zap className="w-8 h-8" />,
    color: "cyan",
    gradient: "from-cyan-500 to-cyan-600", 
    initial: "T",
    startingMessage: "If you want to find the secrets of the universe, think in terms of energy, frequency and vibration. So, do you want to find out?"
  }
};

export default function ScientificDialogue() {
  const [, setLocation] = useLocation();
  const { scientist: scientistId } = useParams();
  const [userInput, setUserInput] = useState("");
  
  const scientist = scientistInfo[scientistId as keyof typeof scientistInfo] || scientistInfo.newton;
  
  const { messages, sendMessage, isLoading } = useScientificDialogue(scientistId!);

  const handleBack = () => {
    setLocation("/scientific-lens");
  };

  const handleSubmit = async () => {
    if (!userInput.trim()) return;
    
    await sendMessage(userInput);
    setUserInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col pb-20">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button 
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Scientists
        </button>
        
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${scientist.gradient} flex items-center justify-center`}>
            <div className="text-white text-xs">
              {scientist.icon}
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white" data-testid="title-scientist-name">
              {scientist.name}
            </h1>
            <p className={`text-${scientist.color}-400 text-sm`}>
              {scientist.subtitle}
            </p>
          </div>
        </div>
        
        <div className="w-20" />
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto w-full mb-4">
        {/* Starting message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <DialogueBubble>
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center bg-gradient-to-br ${scientist.gradient}`}>
                <span className="text-white font-bold text-sm">
                  {scientist.initial}
                </span>
              </div>
              <div className="flex-1">
                <h4 className={`font-semibold mb-2 text-${scientist.color}-500`}>
                  {scientist.name}
                </h4>
                <div className="text-gray-300 leading-relaxed" data-testid="text-starting-message">
                  {scientist.startingMessage}
                </div>
              </div>
            </div>
          </DialogueBubble>
        </motion.div>

        {/* Dialogue History */}
        {messages.map((message: any, index: number) => (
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
                    : `bg-gradient-to-br ${scientist.gradient}`
                }`}>
                  <span className="text-white font-bold text-sm">
                    {message.role === 'user' ? 'Y' : scientist.initial}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${
                    message.role === 'user' ? 'text-gray-300' : `text-${scientist.color}-500`
                  }`}>
                    {message.role === 'user' ? 'You' : scientist.name}
                  </h4>
                  <div className="text-gray-300 leading-relaxed space-y-4" data-testid={`text-message-${index}`}>
                    {message.content.split('\n\n').map((paragraph: string, pIndex: number) => (
                      <p key={pIndex} className="mb-3 last:mb-0">
                        {paragraph.split('\n').map((line: string, lIndex: number) => (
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

        {/* User Input Area */}
        <DialogueBubble className="bg-gradient-to-r from-cosmic-blue/30 to-cosmic-blue/20 border-cosmic-cyan/40 shadow-lg shadow-cosmic-cyan/10">
          <h4 className="font-semibold text-cosmic-cyan mb-4 text-sm uppercase tracking-wide" data-testid="text-your-response">
            Your Response
          </h4>
          <Textarea 
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-cosmic-blue/30 border border-cosmic-cyan/50 rounded-lg p-4 text-white placeholder-gray-400 focus:border-cosmic-cyan focus:outline-none focus:shadow-lg focus:shadow-cosmic-cyan/20 resize-none min-h-[100px] focus:ring-0 focus-visible:ring-0 transition-all duration-300"
            placeholder="Share your thoughts and continue the scientific dialogue..."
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
          
          <div className="mt-3 text-xs text-cosmic-cyan/70 font-medium">
            Press Enter to send • Shift+Enter for new line
          </div>
        </DialogueBubble>
      </div>
    </div>
  );
}