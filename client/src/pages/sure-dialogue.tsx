import { useState } from 'react';
import { useRoute } from 'wouter';
import { motion } from 'framer-motion';
import { Send, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import BackButton from '@/components/back-button';
import { useAiDialogue } from '@/hooks/use-ai-dialogue';

const philosopherData = {
  socrates: {
    name: "Socrates",
    avatar: "S",
    color: "blue",
    initialQuestion: "You know, that you know nothing. But how do you know that?",
    method: "Socratic method of questioning"
  },
  descartes: {
    name: "René Descartes", 
    avatar: "D",
    color: "purple",
    initialQuestion: "I think, therefore I am. But do you really think that you think, therefore you are?",
    method: "Cartesian rationalism and systematic doubt"
  },
  buddha: {
    name: "Buddha",
    avatar: "B", 
    color: "orange",
    initialQuestion: "The mind is everything. What you think you become. However, have you ever been observing what you are becoming?",
    method: "Buddhist philosophy and mindfulness"
  },
  bodhidharma: {
    name: "Bodhidharma",
    avatar: "Bo",
    color: "green", 
    initialQuestion: "Freeing oneself from words is liberation. Are you really free or living in the bubble of reality?",
    method: "Zen Buddhism and direct pointing"
  }
};

export default function SureDialogue() {
  const [match, params] = useRoute('/sure-dialogue/:philosopher');
  const philosopherId = params?.philosopher as keyof typeof philosopherData;
  const philosopher = philosopherData[philosopherId];
  
  const [userInput, setUserInput] = useState('');
  const [conversation, setConversation] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: philosopher?.initialQuestion || '' }
  ]);

  const { sendMessage, isLoading } = useAiDialogue(philosopherId, conversation);

  if (!philosopher) {
    return <div>Philosopher not found</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    const newUserMessage = { role: 'user' as const, content: userInput };
    const updatedConversation = [...conversation, newUserMessage];
    setConversation(updatedConversation);
    setUserInput('');

    try {
      const response = await sendMessage(userInput, updatedConversation);
      if (response) {
        setConversation(prev => [...prev, { role: 'assistant', content: response }]);
      }
    } catch (error) {
      console.error('Failed to get response:', error);
    }
  };

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      <div className="p-4 border-b border-white/10 bg-black/20">
        <div className="flex items-center gap-4">
          <BackButton />
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-${philosopher.color}-500 rounded-full flex items-center justify-center text-white font-bold`}>
              {philosopher.avatar}
            </div>
            <div>
              <h1 className="text-lg font-semibold text-soft-white">{philosopher.name}</h1>
              <p className="text-sm text-soft-white/70">{philosopher.method}</p>
            </div>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {conversation.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] p-4 rounded-lg ${
                message.role === 'user' 
                  ? 'bg-cosmic-purple text-white ml-12' 
                  : 'bg-slate-800 text-soft-white mr-12'
              }`}>
                {message.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-6 h-6 bg-${philosopher.color}-500 rounded-full flex items-center justify-center text-white text-xs font-bold`}>
                      {philosopher.avatar}
                    </div>
                    <span className="text-sm font-medium">{philosopher.name}</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </motion.div>
          ))}
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-slate-800 text-soft-white p-4 rounded-lg mr-12 max-w-[80%]">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-6 h-6 bg-${philosopher.color}-500 rounded-full flex items-center justify-center text-white text-xs font-bold`}>
                    {philosopher.avatar}
                  </div>
                  <span className="text-sm font-medium">{philosopher.name}</span>
                </div>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-cosmic-blue rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-cosmic-blue rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-cosmic-blue rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-white/10 bg-black/20">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex gap-2">
            <Textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Share your thoughts and continue the philosophical dialogue..."
              className="flex-1 min-h-[60px] bg-slate-800 border-slate-700 text-soft-white placeholder:text-soft-white/50 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <Button
              type="submit"
              disabled={!userInput.trim() || isLoading}
              className="bg-cosmic-purple hover:bg-cosmic-purple/80 text-white px-6"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}