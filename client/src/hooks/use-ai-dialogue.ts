import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendMessage as sendMessageToApi } from "@/lib/openrouter";
import { apiRequest } from "@/lib/queryClient";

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
  const [sessionId, setSessionId] = useState<string | null>(null);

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

  // Save dialogue to database and localStorage - only when there are actual messages
  const saveDialogue = async (updatedMessages: Message[]) => {
    if (updatedMessages.length === 0) return;
    
    try {
      // Save to database for Library
      const dialogueData = {
        userId: null, // For now, no user authentication
        philosopher: philosopher,
        messages: updatedMessages
      };
      
      const response = await fetch("/api/dialogues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dialogueData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result && !sessionId) {
        setSessionId(result.id);
      }
      
      // Also save to localStorage for Library display
      const savedDialogues = JSON.parse(localStorage.getItem('philoSpace_dialogues') || '[]');
      const existingIndex = savedDialogues.findIndex((d: SavedDialogue) => d.philosopherId === philosopher);
      
      const localDialogueData: SavedDialogue = {
        id: result?.id || (existingIndex >= 0 ? savedDialogues[existingIndex].id : Date.now().toString()),
        philosopherName: getPhilosopherName(philosopher),
        philosopherId: philosopher,
        section: getSection(philosopher),
        messages: updatedMessages,
        createdAt: existingIndex >= 0 ? new Date(savedDialogues[existingIndex].createdAt) : new Date(),
        updatedAt: new Date()
      };
      
      if (existingIndex >= 0) {
        savedDialogues[existingIndex] = localDialogueData;
      } else {
        savedDialogues.unshift(localDialogueData);
      }
      
      localStorage.setItem('philoSpace_dialogues', JSON.stringify(savedDialogues));
    } catch (error) {
      console.error('Failed to save dialogue:', error);
    }
  };

  // Fresh dialogue start - clear current dialogue state on mount, don't load from localStorage
  useEffect(() => {
    // Always start fresh - clear any existing dialogue state for current session
    setMessages([]);
    setSessionId(null);
  }, [philosopher]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      // First, add the user message immediately
      const messagesWithUser = [
        ...messages,
        { role: "user" as const, content: userMessage }
      ];
      setMessages(messagesWithUser);
      
      // Then send to API with the current messages context
      const response = await sendMessageToApi(philosopher, userMessage, messages);
      return { response, messagesWithUser };
    },
    onSuccess: ({ response: aiResponse, messagesWithUser }, userMessage) => {
      // Add AI response after user message is already displayed
      const finalMessages: Message[] = [
        ...messagesWithUser,
        { role: "assistant" as const, content: aiResponse }
      ];
      setMessages(finalMessages);
      // Save dialogue asynchronously without blocking
      saveDialogue(finalMessages).catch(error => {
        console.error('Failed to auto-save dialogue:', error);
      });
    },
    onError: (error, userMessage) => {
      console.error("Failed to send message:", error);
      // Add error message to chat after user message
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
