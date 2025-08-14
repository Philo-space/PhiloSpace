import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFoundationDialogue } from "@/hooks/use-foundation-dialogue";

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
  
  // Extract question from URL path
  const questionId = location.split('/foundation-dialogue/')[1] || 'universe';
  const question = questionInfo[questionId as keyof typeof questionInfo] || questionInfo.universe;
  
  const { messages, sendMessage, isLoading } = useFoundationDialogue(questionId);

  const handleBack = () => {
    setLocation("/foundations");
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
          Back to Questions
        </button>
        
        <h1 className="text-lg font-medium text-cyan-500" data-testid="title-question">
          {question.title}
        </h1>
        
        <div className="w-20" /> {/* Spacer for centering */}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto w-full mb-4">
        {/* Starting message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <DialogueBubble className="max-w-2xl">
            <div className="text-gray-300 leading-relaxed" data-testid="text-starting-response">
              {question.startingResponse}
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
                    : 'bg-gradient-to-br from-cyan-500 to-cyan-600'
                }`}>
                  <span className="text-white font-bold text-sm">
                    {message.role === 'user' ? 'Y' : 'G'}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-2 ${
                    message.role === 'user' ? 'text-gray-300' : 'text-cyan-500'
                  }`}>
                    {message.role === 'user' ? 'You' : 'Guide'}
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