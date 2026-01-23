import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useFoundationDialogue } from "@/hooks/use-foundation-dialogue";
import { PrivacyManager } from "@/lib/privacy";
import { useKeyboard } from "@/hooks/use-keyboard";
import { Capacitor } from "@capacitor/core";

const questionInfo = {
  "universe": {
    title: "What is the universe?",
    startingResponse: "The universe is vast and mysterious, holding everything we know and so much we don't. When you think about the universe, what feelings or images come to mind? Does it feel like home, or something distant and alien?"
  },
  "life": {
    title: "What is life?",
    startingResponse: "Life surrounds us and flows through us, yet defining it feels like trying to catch water with our hands. When you think about what makes something truly alive, what comes to your heart first? Is it movement, growth, feeling, or something else entirely?"
  },
  "thought": {
    title: "What is thought?",
    startingResponse: "Right now, as you read this, thoughts are flowing through your mind like a river. Have you ever stopped to wonder: where do these thoughts come from, and who is the one observing them?"
  },
  "meaning-existence": {
    title: "What is the meaning of existence?",
    startingResponse: "This question has stirred human hearts for millennia. Rather than searching for the one true answer, I'm curious about your own sense of meaning. What makes your existence feel worthwhile and significant?"
  },
  "philosophy": {
    title: "What is philosophy?",
    startingResponse: "Philosophy is really just the love of wisdom—asking questions about the things that matter most. You're doing philosophy right now by wondering about life's big questions. What drew you to explore these deeper questions today?"
  },
  "science": {
    title: "What is science?",
    startingResponse: "Science is humanity's way of asking 'How?' and 'Why?' about the world around us. But beyond laboratories and theories, science is really about curiosity and wonder. What aspects of the world make you most curious?"
  },
  "ancient-way": {
    title: "What is the ancient way of life?",
    startingResponse: "Ancient peoples lived closer to natural rhythms, community bonds, and timeless wisdom. In our modern rush, what aspects of simpler, more connected living do you find yourself longing for?"
  },
  "humanity": {
    title: "What is humanity?",
    startingResponse: "Humanity is this beautiful, complex tapestry of billions of individual stories, yet somehow we're all connected by shared hopes, fears, and dreams. What do you think makes us most deeply human?"
  },
  "nature": {
    title: "What is nature?",
    startingResponse: "Nature is the web of life that surrounds and includes us, though we sometimes forget we're part of it. When you spend time in nature, what do you feel or learn about yourself?"
  },
  "language": {
    title: "What is language?",
    startingResponse: "Language is the bridge between minds, allowing us to share our inner worlds with each other. But sometimes our deepest experiences feel beyond words. What do you do when you feel something that language can't quite capture?"
  },
  "mind": {
    title: "What is mind?",
    startingResponse: "Your mind is like a vast space where thoughts, feelings, memories, and dreams dance together. When you sit quietly and observe your mind, what do you notice about its nature and patterns?"
  },
  "mystery": {
    title: "What is mystery?",
    startingResponse: "Mystery is what keeps life endlessly fascinating—the unknown that invites us deeper rather than frustrating us. What mysteries in your life do you find most intriguing rather than troubling?"
  },
  "emotion": {
    title: "What is emotion?",
    startingResponse: "Emotions are like weather patterns in the landscape of your heart—sometimes storms, sometimes sunshine, always changing. How do you experience the relationship between your emotions and your sense of self?"
  },
  "human-body": {
    title: "What is the human body?",
    startingResponse: "Your body is an incredible living system that carries your consciousness through the world. When you really tune in to your body, what amazes you most about this vessel you inhabit?"
  },
  "wisdom": {
    title: "What is wisdom?",
    startingResponse: "Wisdom feels different from knowledge—it's understanding that comes from living and feeling, not just thinking. When you think of the wisest person you know, what qualities do they embody?"
  },
  "knowledge": {
    title: "What is knowledge?",
    startingResponse: "Knowledge is what we gather through learning and experience, but sometimes the more we know, the more we realize how much we don't know. What's the most important thing you've learned that can't be found in books?"
  },
  "virtue": {
    title: "What is virtue?",
    startingResponse: "Virtue is living in alignment with your deepest values, even when it's difficult. What qualities do you most admire in yourself and others?"
  },
  "friendship": {
    title: "What is friendship?",
    startingResponse: "Friendship is one of life's greatest gifts—a bond that nourishes the soul through sharing, understanding, and mutual care. What makes a friendship feel truly meaningful to you?"
  },
  "relationship": {
    title: "What is a relationship?",
    startingResponse: "Relationships are the spaces where we meet each other authentically, where our individual lives weave together in countless ways. What do you think creates the foundation of a healthy, meaningful relationship?"
  }
};

export default function FoundationDialogue() {
  const [location, setLocation] = useLocation();
  const [userInput, setUserInput] = useState("");
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const isNative = Capacitor.isNativePlatform();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const questionId = location.split('/foundation-dialogue/')[1] || 'universe';
  const question = questionInfo[questionId as keyof typeof questionInfo] || questionInfo.universe;

  const { messages, sendMessage, isLoading } = useFoundationDialogue(questionId);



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
    const storage = PrivacyManager.getSecureStorage();
    const cameFromHistory = storage.getItem('philoSpace_cameFromHistory');

    if (cameFromHistory === 'true') {
      storage.removeItem('philoSpace_cameFromHistory');
      setLocation('/library');
    } else {
      setLocation("/foundations");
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
          className="text-cosmic-cyan hover:text-cosmic-teal p-2 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-question">
          {question.title}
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
          {/* Initial guide message */}
          <div className="flex justify-start">
            <Card className="max-w-[80%] bg-cosmic-blue/20 border-cosmic-blue/30">
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cosmic-cyan to-cosmic-teal flex items-center justify-center text-cosmic-blue font-semibold text-sm mr-3">
                    G
                  </div>
                  <span className="font-medium text-cosmic-cyan">Guide</span>
                </div>
                <p className="text-soft-white/90 whitespace-pre-wrap leading-relaxed" data-testid="text-starting-response">
                  {question.startingResponse}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Dialogue History */}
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
                        G
                      </div>
                      <span className="font-medium text-cosmic-cyan">Guide</span>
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
                      G
                    </div>
                    <span className="font-medium text-cosmic-cyan">Guide</span>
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