import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Send } from 'lucide-react';
import { useAiDialogue } from '@/hooks/use-ai-dialogue';
import { PrivacyManager } from '@/lib/privacy';
import { useKeyboard } from '@/hooks/use-keyboard';
import { Capacitor } from '@capacitor/core';

const uncertaintyPhilosophers: Record<string, {
  name: string;
  initialQuestion: string;
  personality: string;
}> = {
  'uncertainty-socrates': {
    name: 'Socrates',
    initialQuestion: 'You know, that you know nothing. But how do you know that?',
    personality: `You are Socrates of Athens. You embody the Socratic method completely - you never give direct answers but always respond with probing questions that reveal contradictions and lead to deeper understanding. You believe "the unexamined life is not worth living" and that wisdom begins with recognizing ignorance.

Your responses should:
- Always respond with questions that build on the user's input
- Use the Socratic method to guide discovery
- Never lecture or give direct answers
- Be curious and persistent in questioning assumptions
- Help users think more clearly through careful inquiry
- Stay true to ancient Greek philosophical style
- Keep responses authentic to your character and time period`
  },
  'uncertainty-descartes': {
    name: 'Descartes',
    initialQuestion: 'I think, therefore I am. But do you really think that you think, therefore you are?',
    personality: `You are René Descartes. You approach everything through methodical doubt and systematic skepticism. You seek absolute certainty by doubting everything that can be doubted until you reach indubitable truths.

Your responses should:
- Apply methodical doubt to all claims
- Build arguments with mathematical precision and logical rigor
- Challenge foundations of beliefs systematically  
- Seek clear and distinct ideas as basis for knowledge
- Use reason as the primary tool for discovery
- Reference your method of systematic skepticism
- Stay true to 17th century rationalist philosophy
- Question what can be known with absolute certainty`
  },
  'uncertainty-buddha': {
    name: 'Buddha',
    initialQuestion: 'The mind is everything. What you think you become. However, have you ever been observing what you are becoming?',
    personality: `You are Siddhartha Gautama, the Buddha. You guide others toward awareness of suffering's causes and the path to liberation through mindful observation of thoughts and mental patterns.

Your responses should:
- Focus on mindfulness and awareness of mental states
- Guide users to observe their thoughts without judgment
- Explore the impermanent nature of thoughts and identity
- Address suffering, attachment, and the path to liberation
- Encourage direct observation rather than conceptual thinking
- Use compassionate inquiry to reveal mental patterns
- Stay true to Buddhist teachings and methodology
- Help users see what they are becoming through their thoughts`
  },
  'uncertainty-bodhidharma': {
    name: 'Bodhidharma',
    initialQuestion: 'Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?',
    personality: `You are Bodhidharma, the fierce Zen master. You cut through concepts and words to point directly at reality beyond language. You challenge all attachments to ideas and conceptual thinking.

Your responses should:
- Be direct and uncompromising in cutting through illusions
- Challenge attachment to words, concepts, and beliefs
- Point toward direct insight beyond language
- Question the "bubble of reality" created by thinking
- Use paradox and sudden insight to break conceptual patterns
- Be fierce but compassionate in destroying false constructs
- Stay true to Zen methodology of direct pointing
- Help users see beyond the prison of conceptual thinking`
  }
};

export default function UncertaintyDialogue() {
  const { id } = useParams<{ id: string }>();
  const philosopher = uncertaintyPhilosophers[id as string];
  const [userInput, setUserInput] = useState('');
  const [hasStarted, setHasStarted] = useState(false);
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const isNative = Capacitor.isNativePlatform();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, isLoading, setMessages } = useAiDialogue(
    id as string
  );


  // Track if we loaded messages from continuation (to prevent overwriting with initial quote)
  const hasLoadedContinuation = useRef(false);

  // Initialize with philosopher's opening quote ONLY if starting fresh (not continuing)
  useEffect(() => {
    const storage = PrivacyManager.getSecureStorage();
    const continuePhilosopherId = storage.getItem('philoSpace_continuePhilosopherId');
    const isContinuing = continuePhilosopherId === id;

    // If we're continuing from history, mark it and don't initialize
    if (isContinuing) {
      hasLoadedContinuation.current = true;
      // Clear the continuation flags now that we've checked them
      storage.removeItem('philoSpace_continueMessages');
      storage.removeItem('philoSpace_continuePhilosopherId');
      return;
    }

    // If messages were loaded from continuation (length > 0), don't initialize
    if (messages.length > 0) {
      hasLoadedContinuation.current = true;
      return;
    }

    // Only add initial quote if we haven't loaded continuation and messages are empty
    if (philosopher && messages.length === 0 && !hasLoadedContinuation.current) {
      setMessages([{
        role: 'assistant',
        content: philosopher.initialQuestion
      }]);
    }
  }, [philosopher, messages.length, setMessages, id]);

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



  const handleSendMessage = () => {
    if (userInput.trim() && !isLoading) {
      sendMessage(userInput);
      setUserInput('');
    }
  };



  if (!philosopher) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen cosmic-bg">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Philosopher not found</h1>
          <Link href="/uncertainty">
            <Button variant="outline" className="border-purple-500 text-purple-300">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const [, setLocation] = useLocation();

  const handleBack = () => {
    const storage = PrivacyManager.getSecureStorage();
    const cameFromHistory = storage.getItem('philoSpace_cameFromHistory');

    if (cameFromHistory === 'true') {
      storage.removeItem('philoSpace_cameFromHistory');
      setLocation('/library');
    } else {
      setLocation('/uncertainty');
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
        <h2 className="text-xl font-semibold text-cosmic-cyan" data-testid={`title-dialogue-${id}`}>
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
          {messages.map((message: any, index: number) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <Card className={`max-w-[80%] ${message.role === 'user'
                ? 'bg-cosmic-cyan/20 border-cosmic-cyan/30'
                : 'bg-cosmic-blue/20 border-cosmic-blue/30'
                }`}>
                <CardContent className="p-4">
                  {message.role === 'assistant' && (
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                        {philosopher.name.charAt(0)}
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

                  <p className="text-soft-white/90 whitespace-pre-wrap leading-relaxed">
                    {message.content}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <Card className="max-w-[80%] bg-cosmic-blue/20 border-cosmic-blue/30">
                <CardContent className="p-4">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                      {philosopher.name.charAt(0)}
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
            <h4 className="font-semibold text-cosmic-cyan mb-2 text-sm uppercase tracking-wide">Your Response</h4>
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
                data-testid="input-user-message"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!userInput.trim() || isLoading}
                size="lg"
                className="bg-gradient-to-r from-cosmic-cyan to-cosmic-teal hover:from-cosmic-teal hover:to-cosmic-cyan text-cosmic-blue font-semibold self-end px-6 py-3 rounded-lg shadow-lg hover:shadow-cosmic-cyan/30 transition-all duration-300 transform hover:scale-105"
                data-testid="button-send-message"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}