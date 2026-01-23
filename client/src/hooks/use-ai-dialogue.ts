import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendCommercialMessage } from "@/lib/ai-commercial";
import { PrivacyManager, SecurityManager } from "@/lib/privacy";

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
      'critical-jung': 'Carl Jung',
      'uncertainty-socrates': 'Socrates',
      'uncertainty-descartes': 'Descartes',
      'uncertainty-buddha': 'Buddha',
      'uncertainty-bodhidharma': 'Bodhidharma'
    };

    if (philosopherId.startsWith('foundation-')) {
      return `Foundation - ${philosopherId.replace('foundation-', '').replace('-', ' ')}`;
    }
    if (philosopherId.startsWith('architecture-')) {
      return `Architecture - ${philosopherId.replace('architecture-', '').replace('-', ' ')}`;
    }

    return names[philosopherId] || philosopherId;
  };

  // Save dialogue to secure localStorage only - fully independent storage
  const saveDialogue = async (updatedMessages: Message[]) => {
    if (updatedMessages.length === 0) return;

    try {
      // Generate unique session ID for this dialogue
      if (!sessionId) {
        setSessionId(Date.now().toString() + Math.random().toString(36).substr(2, 9));
      }

      // Save only to localStorage - no external dependencies
      const savedDialogues = JSON.parse(localStorage.getItem('philoSpace_dialogues') || '[]');
      const existingIndex = savedDialogues.findIndex((d: SavedDialogue) => d.philosopherId === philosopher);

      const localDialogueData: SavedDialogue = {
        id: sessionId || (existingIndex >= 0 ? savedDialogues[existingIndex].id : Date.now().toString()),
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

      // Use secure storage based on privacy settings
      const storage = PrivacyManager.getSecureStorage();
      storage.setItem('philoSpace_dialogues', JSON.stringify(savedDialogues));

      // Ensure privacy settings are maintained
      if (!localStorage.getItem('philoSpace_privacySettings')) {
        PrivacyManager.updateSettings(PrivacyManager.getDefaultSettings());
      }
    } catch (error) {
      console.error('Failed to save dialogue locally:', error);
    }
  };

  // Load dialogue on mount - check for continued dialogue or start fresh
  useEffect(() => {
    const storage = PrivacyManager.getSecureStorage();

    // Check if this is a continued dialogue from history
    const continuePhilosopherId = storage.getItem('philoSpace_continuePhilosopherId');
    const continueMessages = storage.getItem('philoSpace_continueMessages');

    if (continuePhilosopherId === philosopher && continueMessages) {
      try {
        const parsedMessages = JSON.parse(continueMessages);
        if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
          setMessages(parsedMessages);
          // Generate a session ID for the continued dialogue
          setSessionId(Date.now().toString() + Math.random().toString(36).substr(2, 9));
        }
      } catch (error) {
        console.error('Failed to parse continued messages:', error);
        setMessages([]);
        setSessionId(null);
      }

      // DON'T clear the continuation data here - let the dialogue component check it first
      // The component will clear it after checking
    } else {
      // Start fresh - clear any existing dialogue state for current session
      setMessages([]);
      setSessionId(null);
    }
  }, [philosopher]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      // First, add the user message immediately
      const messagesWithUser = [
        ...messages,
        { role: "user" as const, content: userMessage }
      ];
      setMessages(messagesWithUser);

      // Then send to commercial AI system with the current messages context
      const response = await sendCommercialMessage(philosopher, userMessage, messages);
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
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("[Dialogue] Failed to send message:", {
        error: errorMessage,
        philosopher,
        userMessage
      });

      // Provide more helpful error message based on error type
      let userFriendlyMessage = "I apologize, but I'm having trouble responding right now. Please try again.";

      if (errorMessage.includes('API key') || errorMessage.includes('authentication') || errorMessage.includes('401') || errorMessage.includes('403')) {
        userFriendlyMessage = "Please check your API key in Settings. The API key may be invalid or expired.";
      } else if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
        userFriendlyMessage = "The API rate limit has been reached. Please wait a moment and try again.";
      } else if (errorMessage.includes('safety') || errorMessage.includes('blocked')) {
        userFriendlyMessage = "The response was blocked by safety filters. Please try rephrasing your message.";
      } else if (errorMessage.includes('No response received') || errorMessage.includes('empty response')) {
        userFriendlyMessage = "The API returned an empty response. Please try again or check your API key configuration.";
      }

      // Add error message to chat after user message
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: userFriendlyMessage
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
