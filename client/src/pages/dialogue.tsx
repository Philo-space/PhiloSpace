import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";

const philosopherInfo = {
  socrates: {
    name: "Socrates",
    color: "cyan",
    initial: "S",
    openingMessage: "You know that you know nothing. But how do you know that?"
  },
  descartes: {
    name: "Descartes", 
    color: "blue",
    initial: "D",
    openingMessage: "What if everything you believe to be true is actually false? How might we find something absolutely certain to build upon?"
  },
  buddha: {
    name: "Buddha",
    color: "amber", 
    initial: "B",
    openingMessage: "All conditioned existence is impermanent. Suffering arises from our attachments. What attachments do you find yourself clinging to?"
  },
  bodhidharma: {
    name: "Bodhidharma",
    color: "red",
    initial: "Bo", 
    openingMessage: "What is the Buddha? Three pounds of flax. What is your original face before your parents were born?"
  },
  heraclitus: {
    name: "Heraclitus",
    color: "orange",
    initial: "H",
    openingMessage: "No man ever steps in the same river twice, for it's not the same river and he's not the same man. So, where did your thoughts go?"
  },
  zhuangzi: {
    name: "Zhuangzi",
    color: "green", 
    initial: "Z",
    openingMessage: "I do not know whether I was then a man dreaming I was a butterfly, or whether I am now a butterfly, dreaming I am a man. So, are you a butterfly or man thinking about thoughts?"
  },
  plato: {
    name: "Plato",
    color: "purple",
    initial: "P", 
    openingMessage: "Reality is created by the mind. We can change our reality by changing our mind. So, have you been building your reality?"
  },
  rumi: {
    name: "Rumi",
    color: "rose",
    initial: "R",
    openingMessage: "What you seek is seeking you. So, I hope you know what you are seeking. If you do not know, who knows what you are searching for?"
  },
  laotzu: {
    name: "Lao Tzu",
    color: "emerald",
    initial: "L",
    openingMessage: "Knowing others is intelligence; knowing yourself is true wisdom. Mastering others is strength; mastering yourself is true power. So, how much do you know about yourself?"
  },
  aristotle: {
    name: "Aristotle", 
    color: "blue",
    initial: "A",
    openingMessage: "The roots of education are bitter, but the fruit is sweet. So, don't you mind the bitter taste?"
  },
  nagarjuna: {
    name: "Nagarjuna",
    color: "amber",
    initial: "N",
    openingMessage: "To whomever emptiness is possible, all things are possible. So, how much do you know about the emptiness in yourself?"
  },
  alfarabi: {
    name: "Al-Farabi",
    color: "teal", 
    initial: "AF",
    openingMessage: "Simply accepting something on an assumption and also not investigating it can confuse, blind and lead you down the wrong path. So, do you know what path you are walking on?"
  }
};

export default function Dialogue() {
  const [location, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  
  // Extract philosopher from URL path
  const philosopherId = location.split('/dialogue/')[1] || 'socrates';
  const philosopher = philosopherInfo[philosopherId as keyof typeof philosopherInfo] || philosopherInfo.socrates;
  
  const { messages, sendMessage, isLoading } = useAiDialogue(philosopherId);

  const handleBack = () => {
    // Check if we came from none-philosophers page based on the URL or localStorage
    const referrer = sessionStorage.getItem('dialogueReferrer');
    
    if (referrer === 'none-philosophers') {
      setLocation("/none-philosophers");
    } else if (referrer === 'philosophers-sure') {
      setLocation("/philosophers-sure");
    } else if (referrer === 'philosophers-none') {
      setLocation("/philosophers-none");
    } else {
      // Default fallback to philosophers page
      setLocation("/philosophers");
    }
    
    // Clear the referrer after use
    sessionStorage.removeItem('dialogueReferrer');
  };

  const handleSubmit = async () => {
    if (!userInput.trim()) return;
    
    await sendMessage(userInput);
    setUserInput("");
  };



  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col p-6 pb-24">
      {/* Header */}
      <header className="flex items-center justify-between py-6 mb-8 pb-6">
        <button
          onClick={handleBack}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        <h2 className="text-page-header text-cyan-400" data-testid={`title-dialogue-${philosopherId}`}>
          Dialogue with {philosopher.name}
        </h2>
        <div className="w-8"></div>
      </header>

      {/* Dialogue Area */}
      <div className="flex-1 max-w-2xl mx-auto w-full space-y-6">
        {/* Initial philosopher message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <DialogueBubble>
            <div className="flex items-start space-x-4">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl flex-shrink-0 flex items-center justify-center">
                <span className="text-white font-bold text-lg">{philosopher.initial}</span>
              </div>
              <div className="flex-1">
                <h4 className="text-option text-cyan-400 mb-3" data-testid={`text-${philosopherId}-label`}>
                  {philosopher.name}
                </h4>
                <p className="text-instruction" data-testid={`text-${philosopherId}-opening`}>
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
                <div className={`w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center ${
                  message.role === 'user' 
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                    : 'bg-gradient-to-br from-cyan-500 to-cyan-600'
                }`}>
                  <span className="text-white font-bold text-lg">
                    {message.role === 'user' ? 'Y' : philosopher.initial}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="text-option text-cyan-400 mb-3">
                    {message.role === 'user' ? 'You' : philosopher.name}
                  </h4>
                  <div className="text-instruction space-y-4" data-testid={`text-message-${index}`}>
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

        {/* User Input Area */}
        <DialogueBubble>
          <h4 className="text-option text-cyan-400 mb-6 uppercase tracking-wide" data-testid="text-your-response">
            Your Response
          </h4>
          <Textarea 
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="w-full bg-gray-900/50 border border-gray-600/50 rounded-xl p-6 text-white placeholder-gray-400 focus:border-cyan-400 focus:outline-none focus:shadow-lg focus:shadow-cyan-400/20 resize-none min-h-[120px] focus:ring-0 focus-visible:ring-0 transition-all duration-300"
            placeholder="Share your thoughts and continue the philosophical dialogue..."
            disabled={isLoading}
            data-testid="input-user-response"
          />
          
          <div className="flex justify-end mt-6">
            <button 
              onClick={handleSubmit}
              disabled={!userInput.trim() || isLoading}
              className="modern-button modern-button-primary hover-lift tap-scale disabled:opacity-50"
              data-testid="button-continue-dialogue"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-900 border-t-transparent"></div>
                  <span>Thinking...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Send className="icon-small" />
                  <span>Continue Dialogue</span>
                </div>
              )}
            </button>
          </div>
          
          <div className="mt-4 text-sm text-instruction">
            Click Continue Dialogue to send • Shift+Enter for new line
          </div>
        </DialogueBubble>
      </div>
    </div>
  );
}