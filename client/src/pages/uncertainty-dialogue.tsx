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

  const { messages, sendMessage, isLoading, setMessages } = useAiDialogue(
    id as string
  );

  // Initialize with philosopher's opening quote
  useEffect(() => {
    if (philosopher && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: philosopher.initialQuestion
      }]);
    }
  }, [philosopher, setMessages]);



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
          <Card className="bg-gradient-to-r from-cosmic-blue/30 to-cosmic-blue/20 border-cosmic-cyan/40 backdrop-blur-sm shadow-lg shadow-cosmic-cyan/10">
            <CardContent className="p-5">
              <h4 className="font-semibold text-cosmic-cyan mb-3 text-sm uppercase tracking-wide">Your Response</h4>
              <div className="flex space-x-4">
                <Textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Share your thoughts and continue the philosophical dialogue..."
                  className="flex-1 bg-cosmic-blue/30 border-cosmic-cyan/50 text-white placeholder-gray-400 min-h-[90px] resize-none focus:ring-0 focus-visible:ring-0 focus:border-cosmic-cyan focus:shadow-lg focus:shadow-cosmic-cyan/20 transition-all duration-300 rounded-lg"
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
              
              <div className="mt-3 text-xs text-cosmic-cyan/70 font-medium">
                Press Enter to send • Shift+Enter for new line
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}