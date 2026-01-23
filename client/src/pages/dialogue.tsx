import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { PrivacyManager } from "@/lib/privacy";
import { useKeyboard } from "@/hooks/use-keyboard";
import { Capacitor } from "@capacitor/core";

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
  const { goBack } = useNavigationHistory();
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Extract philosopher from URL path
  const philosopherId = location.split('/dialogue/')[1] || 'socrates';
  const philosopher = philosopherInfo[philosopherId as keyof typeof philosopherInfo] || philosopherInfo.socrates;

  const { messages, sendMessage, isLoading } = useAiDialogue(philosopherId);

  // For native with KeyboardResize.Body, the body automatically resizes
  // We just need to ensure proper flex layout and scrolling
  const isNative = Capacitor.isNativePlatform();



  // Auto-scroll to bottom when messages change or keyboard appears
  useEffect(() => {
    if (messagesEndRef.current) {
      // On native with KeyboardResize.Body, wait for body resize animation
      const delay = isNative && isKeyboardVisible ? 300 : 100;
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, delay);
    }
  }, [messages, isKeyboardVisible, isNative]);

  const handleBack = () => {
    // Check if user came from history - if so, navigate back to library
    const storage = PrivacyManager.getSecureStorage();
    const cameFromHistory = storage.getItem('philoSpace_cameFromHistory');

    if (cameFromHistory === 'true') {
      storage.removeItem('philoSpace_cameFromHistory');
      setLocation('/library');
    } else {
      goBack();
    }
  };

  const handleSubmit = async () => {
    if (!userInput.trim()) return;

    await sendMessage(userInput);
    setUserInput("");
  };


  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #000000 0%, #001a33 50%, #00111f 100%)',
        color: '#e5e7eb'
      }}
    >
      {/* Header - FIXED at top, NOT scrollable */}
      <header
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          paddingTop: 'calc(16px + env(safe-area-inset-top, 0px))',
          paddingLeft: 'calc(16px + env(safe-area-inset-left, 0px))',
          paddingRight: 'calc(16px + env(safe-area-inset-right, 0px))',
          backgroundColor: 'rgba(11, 15, 28, 0.95)',
          zIndex: 10
        }}
      >
        <button
          onClick={handleBack}
          className="icon-nav hover-lift tap-scale p-2 rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="icon-nav" />
        </button>
        <h2 className="text-page-header text-cyan-400" data-testid={`title-dialogue-${philosopherId}`}>
          {philosopher.name}
        </h2>
        <div className="w-8"></div>
      </header>

      {/* Messages Area - SCROLLABLE */}
      <div
        className="scrollable-area"
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
          touchAction: 'pan-y', /* Allow only vertical scrolling */
          padding: '16px',
          paddingLeft: 'calc(16px + env(safe-area-inset-left, 0px))',
          paddingRight: 'calc(16px + env(safe-area-inset-right, 0px))'
        }}
      >
        <div className="max-w-4xl mx-auto w-full space-y-4 py-4">
          {/* Initial philosopher message */}
          <div className="flex justify-start">
            <Card className="max-w-[80%] bg-cosmic-blue/20 border-cosmic-blue/30">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                    {philosopher.initial}
                  </div>
                  <span className="font-medium text-cosmic-cyan">{philosopher.name}</span>
                </div>
                <p className="text-soft-white/90 whitespace-pre-wrap leading-relaxed" data-testid={`text-${philosopherId}-opening`}>
                  {philosopher.openingMessage}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Dialogue History */}
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <Card className={`max-w-[80%] ${message.role === 'user'
                ? 'bg-cosmic-cyan/20 border-cosmic-cyan/30'
                : 'bg-cosmic-blue/20 border-cosmic-blue/30'
                }`}>
                <CardContent className="p-4">
                  {message.role === 'assistant' && (
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                        {philosopher.initial}
                      </div>
                      <span className="font-medium text-cosmic-cyan">{philosopher.name}</span>
                    </div>
                  )}

                  {message.role === 'user' && (
                    <div className="flex items-center justify-end mb-2">
                      <span className="font-medium text-cosmic-teal mr-3">You</span>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-teal to-cosmic-cyan flex items-center justify-center text-cosmic-blue font-semibold text-sm">
                        Y
                      </div>
                    </div>
                  )}

                  <p className="text-soft-white/90 whitespace-pre-wrap leading-relaxed" data-testid={`text-message-${index}`}>
                    {message.content}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <Card className="max-w-[80%] bg-cosmic-blue/20 border-cosmic-blue/30">
                <CardContent className="p-4">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                      {philosopher.initial}
                    </div>
                    <span className="font-medium text-cosmic-cyan">{philosopher.name}</span>
                  </div>
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-cosmic-cyan rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-cosmic-cyan rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-cosmic-cyan rounded-full delay-200"></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area - FIXED at bottom, NOT scrollable */}
      <div
        style={{
          flexShrink: 0,
          padding: '8px 16px',
          // When keyboard is visible, add keyboard height to bottom; otherwise use safe area
          paddingBottom: isKeyboardVisible && isNative
            ? `${keyboardHeight + 8}px`
            : 'max(24px, calc(8px + env(safe-area-inset-bottom, 16px)))',
          paddingLeft: 'calc(16px + env(safe-area-inset-left, 0px))',
          paddingRight: 'calc(16px + env(safe-area-inset-right, 0px))',
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(34, 211, 238, 0.2)',
          zIndex: 50,
          transition: 'padding-bottom 0.15s ease-out'
        }}
      >
        <Card className="max-w-4xl mx-auto bg-gradient-to-r from-cosmic-blue/40 to-cosmic-blue/30 border-cosmic-cyan/40 shadow-lg shadow-cosmic-cyan/10">
          <CardContent className="p-4">
            <h4 className="font-semibold text-cosmic-cyan mb-2 text-sm uppercase tracking-wide" data-testid="text-your-response">
              Your Response
            </h4>
            <div className="flex space-x-3">
              <Textarea
                ref={inputRef}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onFocus={() => {
                  setTimeout(() => {
                    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }, 300);
                }}
                placeholder="Share your thoughts and continue the philosophical dialogue..."
                className="flex-1 bg-cosmic-blue/30 border-cosmic-cyan/50 text-white placeholder-gray-400 min-h-[80px] resize-none focus:ring-0 focus-visible:ring-0 focus:border-cosmic-cyan focus:shadow-lg focus:shadow-cosmic-cyan/20 transition-all duration-300 rounded-lg"
                disabled={isLoading}
                data-testid="input-user-response"
              />
              <button
                onClick={handleSubmit}
                disabled={!userInput.trim() || isLoading}
                className="p-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 disabled:opacity-50 hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-105 self-end"
                data-testid="button-send"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                ) : (
                  <Send className="w-5 h-5 text-white" />
                )}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}