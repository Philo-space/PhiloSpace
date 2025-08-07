import { useState, useCallback } from 'react';
import { sendScientificMessage } from '@/lib/openrouter';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function useScientificDialogue(scientistId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (userMessage: string) => {
    if (!userMessage.trim()) return;

    const newUserMessage: Message = {
      role: 'user',
      content: userMessage
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const response = await sendScientificMessage(scientistId, messages.concat(newUserMessage));
      
      const aiMessage: Message = {
        role: 'assistant',
        content: response
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "I'm having trouble connecting right now. This is a fascinating area to explore - what initially comes to your mind when you consider this from a scientific perspective?"
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [scientistId, messages]);

  return {
    messages,
    sendMessage,
    isLoading
  };
}