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
  const [input, setInput] = useState("");
  const pathParts = window.location.pathname.split('/');
  const philosopherId = pathParts[pathParts.length - 1] as keyof typeof philosopherInfo;
  
  const philosopher = philosopherInfo[philosopherId];
  
  const {
    messages,
    sendMessage,
    isLoading
  } = useAiDialogue(`systemic-${philosopherId}`);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput("");
    await sendMessage(userMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!philosopher) {
    return <div>Philosopher not found</div>;
  }

  return (
    <div className="min-h-screen cosmic-bg text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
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

      {/* Messages */}
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
            >
              <DialogueBubble 
                className={message.role === 'user' 
                  ? 'bg-gray-700 max-w-md' 
                  : `bg-gradient-to-br from-${philosopher.color}-900/20 to-${philosopher.color}-800/20 border border-${philosopher.color}-500/20 max-w-2xl`
                }
              >
                <p className="text-gray-100 leading-relaxed" data-testid={`message-${message.role}-${index}`}>
                  {message.content}
                </p>
              </DialogueBubble>
            </motion.div>
          ))}
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <DialogueBubble className={`bg-gradient-to-br from-${philosopher.color}-900/20 to-${philosopher.color}-800/20 border border-${philosopher.color}-500/20 max-w-2xl`}>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className={`w-2 h-2 bg-${philosopher.color}-400 rounded-full animate-bounce`} />
                    <div className={`w-2 h-2 bg-${philosopher.color}-400 rounded-full animate-bounce`} style={{animationDelay: '0.1s'}} />
                    <div className={`w-2 h-2 bg-${philosopher.color}-400 rounded-full animate-bounce`} style={{animationDelay: '0.2s'}} />
                  </div>
                  <span className="text-gray-400 text-sm">Thinking...</span>
                </div>
              </DialogueBubble>
            </motion.div>
          )}

        </div>
      </main>

      {/* Input */}
      <footer className="p-6 border-t border-gray-800">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={`Share your thoughts with ${philosopher.name}...`}
                className="min-h-[100px] bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400 resize-none"
                data-testid="input-message"
              />
            </div>
            <Button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={`bg-gradient-to-r from-${philosopher.color}-600 to-${philosopher.color}-500 hover:from-${philosopher.color}-500 hover:to-${philosopher.color}-400 text-white px-6 py-3 h-12`}
              data-testid="button-send"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}