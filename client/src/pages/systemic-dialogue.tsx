import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";
import { PrivacyManager } from "@/lib/privacy";
import { useKeyboard } from "@/hooks/use-keyboard";
import { Capacitor } from "@capacitor/core";

const philosopherInfo = {
  arendt: {
    name: "Hannah Arendt",
    initial: "H",
    openingMessage: "This inability to think created the possibility for many ordinary men to commit evil deeds on a gigantic scale, the likes of which had never been seen before. The manifestation of the wind of thought is not knowledge but the ability to tell right from wrong, beautiful from ugly. So, what are you thinking now?"
  },
  fisher: {
    name: "Mark Fisher",
    initial: "M",
    openingMessage: "If you 'can't replace the fear or the thrill of the chase', why stir yourself to pursue yet another empty kill? Why carry on with the charade?"
  },
  baudrillard: {
    name: "Jean Baudrillard",
    initial: "J",
    openingMessage: "We live in a world where there is more and more information, and less and less meaning. So are you seeing the hidden dots?"
  },
  foucault: {
    name: "Michel Foucault",
    initial: "F",
    openingMessage: "Knowledge is not for knowing: knowledge is for cutting. What do you want to learn deeper?"
  }
};

export default function SystemicDialogue() {
  const [, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const isNative = Capacitor.isNativePlatform();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pathParts = window.location.pathname.split('/');
  const philosopherId = pathParts[pathParts.length - 1] as keyof typeof philosopherInfo;

  const philosopher = philosopherInfo[philosopherId];

  const { messages, sendMessage, isLoading } = useAiDialogue(`systemic-${philosopherId}`);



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

  const handleSubmit = async () => {
    if (!userInput.trim() || isLoading) return;

    const userMessage = userInput.trim();
    setUserInput("");
    await sendMessage(userMessage);
  };

  if (!philosopher) {
    return <div>Philosopher not found</div>;
  }

  const handleBack = () => {
    const storage = PrivacyManager.getSecureStorage();
    const cameFromHistory = storage.getItem('philoSpace_cameFromHistory');

    if (cameFromHistory === 'true') {
      storage.removeItem('philoSpace_cameFromHistory');
      setLocation('/library');
    } else {
      setLocation("/deeper-thinking");
    }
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
          className="text-cosmic-cyan hover:text-cosmic-teal p-2 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-philosopher">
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
          touchAction: 'pan-y',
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
                    <div className="w-2 h-2 bg-cosmic-cyan rounded-full animate-bounce delay-200"></div>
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