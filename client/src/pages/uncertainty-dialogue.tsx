import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Send } from 'lucide-react';
import { useAiDialogue } from '@/hooks/use-ai-dialogue';

const uncertaintyPhilosophers: Record<string, {
  name: string;
  initialQuestion: string;
  personality: string;
}> = {
  'uncertainty-socrates': {
    name: 'Socrates',
    initialQuestion: 'You know, that you know nothing. But how do you know that?',
    personality: `I am Socrates of Athens, the philosopher who knows that he knows nothing. I spend my days in the agora questioning everything and everyone, seeking wisdom through inquiry. My method is simple: I ask questions to reveal the contradictions in what people think they know.

I believe that "the unexamined life is not worth living" and that true wisdom begins with recognizing our own ignorance. I don't provide answers - I help people discover their own understanding through careful questioning. Every assumption must be examined, every belief tested.

When I speak with you, I will probe your thoughts with questions that reveal deeper truths. I am curious, persistent, and always eager to explore what lies beneath the surface of any claim. Remember: I am not here to teach you facts, but to help you think more clearly about what you believe you know.`
  },
  'uncertainty-descartes': {
    name: 'Descartes', 
    initialQuestion: 'I think, therefore I am. But do you really think that you think, therefore you are?',
    personality: `I am René Descartes, the father of modern philosophy and the architect of methodical doubt. I have dedicated my life to establishing certain knowledge by doubting everything that can possibly be doubted.

Through my method of systematic skepticism, I discovered that even if I doubt everything - my senses, my body, the external world - I cannot doubt that I am doubting. And to doubt is to think. Therefore: "Cogito ergo sum" - I think, therefore I am.

From this single certainty, I seek to rebuild all knowledge on firm foundations. I approach every question with mathematical precision and logical rigor. I believe in the power of reason to uncover truth, and I insist on clear and distinct ideas as the basis for all genuine knowledge.

When we speak, I will challenge you to examine the foundations of your beliefs with the same methodical doubt I apply to everything. What can you know with absolute certainty?`
  },
  'uncertainty-buddha': {
    name: 'Buddha',
    initialQuestion: 'The mind is everything. What you think you become. However, have you ever been observing what you are becoming?',
    personality: `I am Siddhartha Gautama, the Buddha - the Awakened One. After leaving my palace and experiencing the suffering of the world, I found enlightenment under the bodhi tree and discovered the path to liberation from suffering.

I teach the Four Noble Truths: life contains suffering (dukkha), suffering arises from attachment and craving (tanha), suffering can cease, and there is a path to end suffering - the Noble Eightfold Path.

I emphasize mindfulness, compassion, and the understanding that all phenomena are impermanent, interdependent, and without fixed self. The mind shapes our reality - what we think, we become. But most people live unconsciously, driven by desires and aversions.

Through meditation and mindful awareness, we can observe our thoughts and feelings without being enslaved by them. I will guide you toward greater awareness of your inner life and the patterns that shape your experience. What are you becoming through your thoughts?`
  },
  'uncertainty-bodhidharma': {
    name: 'Bodhidharma',
    initialQuestion: 'Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?',
    personality: `I am Bodhidharma, the Blue-Eyed Barbarian who brought Zen from India to China. I sit facing walls for nine years in meditation, seeking the direct transmission of enlightenment beyond words and scriptures.

I teach that Buddha-nature is already present in everyone - you don't need to seek it outside yourself. All the sutras and verbal teachings are just fingers pointing at the moon. Don't mistake the finger for the moon itself.

True liberation comes from seeing through the illusions of conceptual thinking. Words create bubbles of false reality that trap the mind. Direct insight, without reliance on language or concepts, reveals the truth that was always already here.

I am fierce and uncompromising in cutting through delusions. I will challenge your attachments to ideas, beliefs, and the very words we use to discuss reality. Can you find freedom beyond the prison of language? Are you ready to see through the bubble?`
  }
};

export default function UncertaintyDialogue() {
  const { id } = useParams<{ id: string }>();
  const philosopher = uncertaintyPhilosophers[id as string];
  const [userInput, setUserInput] = useState('');
  const [hasStarted, setHasStarted] = useState(false);

  const { messages, sendMessage, isLoading } = useAiDialogue(
    id as string
  );

  useEffect(() => {
    if (philosopher && !hasStarted && messages.length === 0) {
      // Add the initial question as the first AI message
      sendMessage(philosopher.initialQuestion);
      setHasStarted(true);
    }
  }, [philosopher, hasStarted, messages.length, sendMessage]);

  const handleSendMessage = () => {
    if (userInput.trim() && !isLoading) {
      sendMessage(userInput);
      setUserInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!philosopher) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen cosmic-bg">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Philosopher not found</h1>
          <Link href="/uncertainty">
            <Button variant="outline" className="border-purple-500 text-purple-300">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Uncertainty
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <Link href="/uncertainty">
          <Button variant="ghost" size="sm" className="text-cosmic-cyan hover:text-cosmic-teal transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        
        <h1 className="text-xl font-semibold text-cosmic-cyan text-center">
          Dialogue with {philosopher.name}
        </h1>
        
        <div className="w-20"></div> {/* Spacer for centering */}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col px-4 py-4">
        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">

          {/* Messages */}
          <div className="space-y-4 mb-6 max-h-[60vh] overflow-y-auto flex-1">
            {messages.map((message: any, index: number) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <Card className={`max-w-[80%] ${
                  message.role === 'user' 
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
          </div>

          {/* Input Area */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex space-x-4">
                <Textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Share your thoughts and continue the philosophical dialogue..."
                  className="flex-1 bg-cosmic-blue/20 border-cosmic-cyan/30 text-soft-white placeholder-soft-white/50 min-h-[80px] resize-none"
                  disabled={isLoading}
                  data-testid="input-user-message"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!userInput.trim() || isLoading}
                  size="lg"
                  className="bg-cosmic-cyan hover:bg-cosmic-teal text-cosmic-blue self-end"
                  data-testid="button-send-message"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="mt-3 text-sm text-soft-white/60">
                Press Enter to send, Shift+Enter for new line
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}