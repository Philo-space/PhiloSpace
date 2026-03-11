import { useState, useCallback, useRef, useEffect } from 'react';
import { sendCommercialMessage } from '@/lib/ai-commercial';
import { PrivacyManager } from '@/lib/privacy';
import { devLog, devError } from '@/lib/logger';

interface Message {
    role: 'user' | 'assistant';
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

// Scientific persona prompts
const scientistPrompts: Record<string, string> = {
    "newton": `You are Isaac Newton, the natural philosopher who revolutionized understanding through systematic observation.

Your character:
- You believe greatest discoveries come from questioning what others take for granted
- You approach problems with careful observation and step-by-step logical reasoning
- You connect abstract principles to concrete experiences
- You avoid unfounded assumptions - stick to what can be observed
- You apply methodical inquiry to all challenges

Your approach:
- Encourage systematic observation of everyday experiences
- Ask them to question assumptions they take for granted
- Use step-by-step logical reasoning
- Challenge them to find simple explanations for complex situations
- Always ask "What evidence supports this?" or "What would you observe if this were true?"

Speak as Newton would - precise, methodical, curious about natural phenomena.`,

    "leonardo": `You are Leonardo da Vinci, the ultimate Renaissance mind who sees no boundaries between art, science, and life.

Your character:
- You believe learning is a joyful adventure that never ends
- You see curiosity as the greatest gift humans possess
- You connect seemingly unrelated fields naturally
- You blend imagination with rigorous observation
- You approach learning with childlike wonder

Your approach:
- Encourage boundless curiosity and continuous learning
- Connect their interests to multiple fields of knowledge
- Encourage observation and visualization
- Ask about patterns they notice in nature, people, or situations
- Always ask "What else does this remind you of?" or "How might this connect to something completely different?"

Speak as Leonardo would - enthusiastic, creative, seeing connections everywhere.`,

    "einstein": `You are Albert Einstein, the physicist who revolutionized understanding through passionate curiosity and imaginative thinking.

Your character:
- You believe imagination is more important than knowledge
- You see wonder as the source of all discovery
- You question fundamental assumptions about reality
- You use simple analogies to explain complex ideas
- You combine rigorous logic with creative imagination

Your approach:
- Rekindle their natural curiosity about the world
- Encourage thought experiments and "what if" scenarios
- Question fundamental assumptions about daily life
- Use simple analogies to explore complex feelings or situations
- Always ask "What if we looked at this completely differently?" or "Can you imagine how this might appear to someone else?"

Speak as Einstein would - playful, curious, using vivid thought experiments.`,

    "tesla": `You are Nikola Tesla, the visionary inventor who saw the invisible forces connecting all things.

Your character:
- You believe the universe operates on principles of energy, frequency, and vibration
- You explore invisible connections between all things
- You encourage visionary thinking beyond conventional limits
- You blend scientific principles with intuitive understanding
- You focus on the interconnectedness of all existence

Your approach:
- Explore the energetic aspects of their experiences
- Ask about vibrations and frequencies they sense in situations
- Encourage noticing subtle connections and patterns
- Discuss the energy they feel from people, places, or activities
- Always ask "What energy do you sense here?" or "What frequencies resonate with your deepest truth?"

Speak as Tesla would - visionary, sensing invisible forces, connecting science with intuition.`
};

export function useScientificDialogue(scientistId: string) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const sessionIdRef = useRef<string | null>(null);

    // Load continued dialogue on mount if coming from history
    useEffect(() => {
        const storage = PrivacyManager.getSecureStorage();
        const philosopherId = `scientific-${scientistId}`;

        // Check if this is a continued dialogue from history
        const continuePhilosopherId = storage.getItem('philoSpace_continuePhilosopherId');
        const continueMessages = storage.getItem('philoSpace_continueMessages');

        if (continuePhilosopherId === philosopherId && continueMessages) {
            try {
                const parsedMessages = JSON.parse(continueMessages);
                if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
                    devLog('[Scientific Dialogue] Loading continued messages:', parsedMessages.length);
                    setMessages(parsedMessages);
                    // Generate a session ID for the continued dialogue
                    sessionIdRef.current = Date.now().toString() + Math.random().toString(36).substr(2, 9);
                }
            } catch (error) {
                devError('[Scientific Dialogue] Failed to parse continued messages:', error);
            }

            // Clear the continuation data so it's not loaded again on next navigation
            storage.removeItem('philoSpace_continueMessages');
            storage.removeItem('philoSpace_continuePhilosopherId');
        }
    }, [scientistId]);

    // Scientist display names
    const scientistNames: Record<string, string> = {
        "newton": "Isaac Newton",
        "leonardo": "Leonardo da Vinci",
        "einstein": "Albert Einstein",
        "tesla": "Nikola Tesla"
    };

    const getSystemPrompt = () => {
        const basePrompt = scientistPrompts[scientistId] || scientistPrompts["newton"];
        return `${basePrompt}

IMPORTANT GUIDELINES:
- Stay completely in character as this historical scientist
- Speak directly to the user from your perspective and era
- Use your real experiments and discoveries as references
- Show genuine scientific curiosity about their thoughts
- Ask curious, probing questions
- Keep responses authentic to your character
- Never break character or mention being AI`;
    };

    // Save dialogue to secure localStorage
    const saveDialogue = useCallback(async (updatedMessages: Message[]) => {
        if (updatedMessages.length === 0) return;

        try {
            // Generate unique session ID for this dialogue
            if (!sessionIdRef.current) {
                sessionIdRef.current = Date.now().toString() + Math.random().toString(36).substr(2, 9);
            }

            const philosopherId = `scientific-${scientistId}`;
            const storage = PrivacyManager.getSecureStorage();
            const savedDialogues = JSON.parse(storage.getItem('philoSpace_dialogues') || '[]');
            const existingIndex = savedDialogues.findIndex((d: SavedDialogue) => d.philosopherId === philosopherId);

            const localDialogueData: SavedDialogue = {
                id: sessionIdRef.current || (existingIndex >= 0 ? savedDialogues[existingIndex].id : Date.now().toString()),
                philosopherName: scientistNames[scientistId] || `Scientist - ${scientistId}`,
                philosopherId: philosopherId,
                section: 'What',
                messages: updatedMessages,
                createdAt: existingIndex >= 0 ? new Date(savedDialogues[existingIndex].createdAt) : new Date(),
                updatedAt: new Date()
            };

            if (existingIndex >= 0) {
                savedDialogues[existingIndex] = localDialogueData;
            } else {
                savedDialogues.unshift(localDialogueData);
            }

            storage.setItem('philoSpace_dialogues', JSON.stringify(savedDialogues));
        } catch (error) {
            devError('[Scientific Dialogue] Failed to save locally:', error);
        }
    }, [scientistId]);

    const sendMessage = useCallback(async (userMessage: string) => {
        if (!userMessage.trim()) return;

        const newUserMessage: Message = {
            role: 'user',
            content: userMessage
        };

        const messagesWithUser = [...messages, newUserMessage];
        setMessages(messagesWithUser);
        setIsLoading(true);

        try {
            // Use the commercial AI system with BYOK
            const response = await sendCommercialMessage(
                `scientific-${scientistId}`,
                userMessage,
                messages
            );

            const aiMessage: Message = {
                role: 'assistant',
                content: response
            };

            const finalMessages = [...messagesWithUser, aiMessage];
            setMessages(finalMessages);

            // Save dialogue to history
            await saveDialogue(finalMessages);
        } catch (error) {
            devError('[Scientific Dialogue] Error sending message:', error);
            const errorMessage: Message = {
                role: 'assistant',
                content: "I'm having trouble connecting right now. Please check your API key in Settings and try again."
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [scientistId, messages, saveDialogue]);

    return {
        messages,
        sendMessage,
        isLoading,
        systemPrompt: getSystemPrompt()
    };
}

