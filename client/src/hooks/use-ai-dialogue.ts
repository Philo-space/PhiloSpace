import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendMessage as sendMessageToApi } from "@/lib/openrouter";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface SavedDialogue {
  id: string;
  philosopherName: string;
  philosopherId: string;
  section: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export function useAiDialogue(philosopher: string) {
  const [messages, setMessages] = useState<Message[]>([]);

  // Determine section based on philosopher prefix
  const getSection = (philosopherId: string): string => {
    if (philosopherId.startsWith('foundation-')) return 'What';
    if (philosopherId.startsWith('scientific-')) return 'What';
    if (philosopherId.startsWith('architecture-')) return 'How';
    if (philosopherId.startsWith('systemic-')) return 'How';
    if (philosopherId.startsWith('critical-')) return 'How';
    if (philosopherId.includes('socrates') || philosopherId.includes('buddha') || philosopherId.includes('descartes') || 
        philosopherId.includes('bodhidharma') || philosopherId.includes('heraclitus') || philosopherId.includes('zhuangzi') ||
        philosopherId.includes('plato') || philosopherId.includes('rumi') || philosopherId.includes('laotzu') ||
        philosopherId.includes('aristotle') || philosopherId.includes('nagarjuna') || philosopherId.includes('alfarabi')) return 'Why';
    return 'Other';
  };

  // Get philosopher display name
  const getPhilosopherName = (philosopherId: string): string => {
    const names: { [key: string]: string } = {
      'socrates': 'Socrates',
      'descartes': 'Descartes', 
      'buddha': 'Buddha',
      'bodhidharma': 'Bodhidharma',
      'heraclitus': 'Heraclitus',
      'zhuangzi': 'Zhuangzi',
      'plato': 'Plato',
      'rumi': 'Rumi',
      'laotzu': 'Lao Tzu',
      'aristotle': 'Aristotle',
      'nagarjuna': 'Nagarjuna',
      'alfarabi': 'Al-Farabi',
      'einstein': 'Albert Einstein',
      'curie': 'Marie Curie',
      'darwin': 'Charles Darwin',
      'hawking': 'Stephen Hawking',
      'systemic-arendt': 'Hannah Arendt',
      'systemic-fisher': 'Mark Fisher', 
      'systemic-baudrillard': 'Jean Baudrillard',
      'systemic-foucault': 'Michel Foucault',
      'critical-nietzsche': 'Friedrich Nietzsche',
      'critical-kierkegaard': 'Søren Kierkegaard',
      'critical-dostoevsky': 'Fyodor Dostoevsky',
      'critical-jung': 'Carl Jung'
    };
    
    if (philosopherId.startsWith('foundation-')) {
      return `Foundation - ${philosopherId.replace('foundation-', '').replace('-', ' ')}`;
    }
    if (philosopherId.startsWith('architecture-')) {
      return `Architecture - ${philosopherId.replace('architecture-', '').replace('-', ' ')}`;
    }
    
    return names[philosopherId] || philosopherId;
  };

  // Save dialogue to localStorage - only when there are actual messages
  const saveDialogue = (updatedMessages: Message[]) => {
    if (updatedMessages.length === 0) return;
    
    try {
      const savedDialogues = JSON.parse(localStorage.getItem('philoSpace_dialogues') || '[]');
      const existingIndex = savedDialogues.findIndex((d: SavedDialogue) => d.philosopherId === philosopher);
      
      const dialogueData: SavedDialogue = {
        id: existingIndex >= 0 ? savedDialogues[existingIndex].id : Date.now().toString(),
        philosopherName: getPhilosopherName(philosopher),
        philosopherId: philosopher,
        section: getSection(philosopher),
        messages: updatedMessages,
        createdAt: existingIndex >= 0 ? new Date(savedDialogues[existingIndex].createdAt) : new Date(),
        updatedAt: new Date()
      };
      
      if (existingIndex >= 0) {
        savedDialogues[existingIndex] = dialogueData;
      } else {
        savedDialogues.unshift(dialogueData);
      }
      
      localStorage.setItem('philoSpace_dialogues', JSON.stringify(savedDialogues));
    } catch (error) {
      console.error('Failed to save dialogue:', error);
    }
  };

  // Load existing dialogue on mount
  useEffect(() => {
    try {
      const savedDialogues = JSON.parse(localStorage.getItem('philoSpace_dialogues') || '[]');
      const existingDialogue = savedDialogues.find((d: SavedDialogue) => d.philosopherId === philosopher);
      if (existingDialogue && existingDialogue.messages) {
        // Ensure proper typing for messages
        const typedMessages: Message[] = existingDialogue.messages.map((msg: any) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        }));
        setMessages(typedMessages);
      }
    } catch (error) {
      console.error('Failed to load dialogue:', error);
    }
  }, [philosopher]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await sendMessageToApi(philosopher, userMessage, messages);
      return response;
    },
    onSuccess: (aiResponse, userMessage) => {
      const updatedMessages: Message[] = [
        ...messages,
        { role: "user" as const, content: userMessage },
        { role: "assistant" as const, content: aiResponse }
      ];
      setMessages(updatedMessages);
      saveDialogue(updatedMessages);
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
      // Add error message to chat
      setMessages(prev => [
        ...prev,
        { 
          role: "assistant", 
          content: "I apologize, but I'm having trouble responding right now. Please try again." 
        }
      ]);
    }
  });

  const sendMessage = (message: string) => {
    return sendMessageMutation.mutateAsync(message);
  };

  return {
    messages,
    setMessages,
    sendMessage,
    isLoading: sendMessageMutation.isPending
  };
}
