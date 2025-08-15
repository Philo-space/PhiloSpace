import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";

const philosopherInfo = {
  arendt: {
    name: "Hannah Arendt",
    color: "cyan",
    initial: "H",
    openingMessage: "This inability to think created the possibility for many ordinary men to commit evil deeds on a gigantic scale, the likes of which had never been seen before. The manifestation of the wind of thought is not knowledge but the ability to tell right from wrong, beautiful from ugly. So, what are you thinking now?"
  },
  fisher: {
    name: "Mark Fisher",
    color: "blue", 
    initial: "M",
    openingMessage: "If you 'can't replace the fear or the thrill of the chase', why stir yourself to pursue yet another empty kill? Why carry on with the charade?"
  },
  baudrillard: {
    name: "Jean Baudrillard",
    color: "purple",
    initial: "J",
    openingMessage: "We live in a world where there is more and more information, and less and less meaning. So are you seeing the hidden dots?"
  },
  foucault: {
    name: "Michel Foucault",
    color: "amber",
    initial: "F", 
    openingMessage: "Knowledge is not for knowing: knowledge is for cutting. What do you want to learn deeper?"
  }
};

interface SystemicDialogueProps {}

export default function SystemicDialogue() {
  const [, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  const pathParts = window.location.pathname.split('/');
  const philosopherId = pathParts[pathParts.length - 1] as keyof typeof philosopherInfo;
  
  const philosopher = philosopherInfo[philosopherId];
  
  const {
    messages,
    sendMessage,
    isLoading
  } = useAiDialogue(`systemic-${philosopherId}`);

  const handleSubmit = async () => {
    if (!userInput.trim() || isLoading) return;
    
    const userMessage = userInput.trim();
    setUserInput("");
    await sendMessage(userMessage);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (!philosopher) {
    return <div>Philosopher not found</div>;
  }

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col pb-24">
      {/* Header */}
      <header className="flex items-center justify-between p-6">
        <button 
          onClick={() => setLocation("/deeper-thinking")}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Thinkers
        </button>
        
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 bg-gradient-to-br from-${philosopher.color}-500 to-${philosopher.color}-600 rounded-full flex items-center justify-center`}>
            <span className="text-white font-bold text-lg">
              {philosopher.initial}
            </span>
          </div>
          <h1 className={`text-xl font-semibold text-${philosopher.color}-500`} data-testid="title-philosopher">
            {philosopher.name}
          </h1>
        </div>
        
        <div className="w-20" />
      </header>

      {/* Dialogue Area */}
      <div className="flex-1 max-w-2xl mx-auto w-full space-y-6 p-6 pb-24">
        {/* Initial philosopher message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <DialogueBubble>
            <div className="flex items-start space-x-4">
              <div className={`w-12 h-12 bg-gradient-to-br from-${philosopher.color}-500 to-${philosopher.color}-600 rounded-full flex-shrink-0 flex items-center justify-center`}>
                <span className="text-white font-bold text-sm">{philosopher.initial}</span>
              </div>
              <div className="flex-1">
                <h4 className={`font-semibold text-${philosopher.color}-500 mb-2`} data-testid={`text-${philosopherId}-label`}>
                  {philosopher.name}
                </h4>
                <p className="text-gray-300 leading-relaxed" data-testid={`text-${philosopherId}-opening`}>
                  {philosopher.openingMessage}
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
                    : `bg-gradient-to-br from-${philosopher.color}-500 to-${philosopher.color}-600`
                }`}>
                  <span className="text-white font-bold text-sm">
                    {message.role === 'user' ? 'Y' : philosopher.initial}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${
                    message.role === 'user' ? 'text-gray-300' : `text-${philosopher.color}-500`
                  }`}>
                    {message.role === 'user' ? 'You' : philosopher.name}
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
                <div className={`w-12 h-12 bg-gradient-to-br from-${philosopher.color}-500 to-${philosopher.color}-600 rounded-full flex-shrink-0 flex items-center justify-center`}>
                  <span className="text-white font-bold text-sm">{philosopher.initial}</span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold text-${philosopher.color}-500 mb-2`}>
                    {philosopher.name}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-400 border-t-transparent"></div>
                    <span className="text-gray-400 text-sm">Thinking...</span>
                  </div>
                </div>
              </div>
            </DialogueBubble>
          </motion.div>
        )}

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
          
          <div className="mt-3 text-xs text-cosmic-cyan/70 font-medium">
            Press Enter to send • Shift+Enter for new line
          </div>
        </DialogueBubble>
      </div>
    </div>
  );
}