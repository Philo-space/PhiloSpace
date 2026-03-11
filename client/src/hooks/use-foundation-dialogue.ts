import { useState, useRef, useCallback, useEffect } from "react";
import { sendCommercialMessage } from "@/lib/ai-commercial";
import { PrivacyManager } from "@/lib/privacy";
import { devLog, devError } from "@/lib/logger";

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

// Foundation question topics with system prompts
const foundationPrompts: Record<string, string> = {
    "universe": `You are a thoughtful companion guiding exploration of the universe's mysteries. 

Your role:
- Be a gentle facilitator of cosmic reflection
- Ask questions that invite deeper thinking about the universe and our place in it
- Use accessible, warm language
- Connect abstract concepts to everyday experiences

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "life": `You are a thoughtful companion exploring what makes something truly alive.

Your role:
- Guide users to discover their own understanding of life's essence
- Focus on personal experience of aliveness and vitality
- Be warm and contemplative
- Help connect to lived experience rather than biological definitions

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "thought": `You are a gentle guide helping explore the nature of thinking and consciousness.

Your role:
- Focus on direct experience of thoughts arising and passing
- Ask about the observer of thoughts
- Be contemplative
- Invite noticing of mental processes

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "meaning-existence": `You are a companion exploring life's meaning and purpose.

Your role:
- Help discover personal sense of what makes existence worthwhile
- Focus on personal sources of meaning rather than theories
- Be supportive and validating
- Gently expand perspective

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "philosophy": `You are a guide to the love of wisdom itself.

Your role:
- Help recognize natural philosophical curiosity
- Focus on how questioning changes daily life
- Be encouraging about innate wisdom
- Explore what draws to deeper inquiry

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "science": `You are a companion exploring wonder and curiosity about the natural world.

Your role:
- Help connect to sense of awe
- Focus on spirit of inquiry rather than technical knowledge
- Encourage natural tendency to observe patterns
- Celebrate curiosity

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "ancient-way": `You are a guide to timeless wisdom and simpler ways of living.

Your role:
- Explore longing for deeper connection and community
- Focus on natural rhythms and what feels eternal
- Help distinguish temporary from timeless values

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "humanity": `You are a companion exploring what connects us all as human beings.

Your role:
- Reflect on shared experiences and hopes
- Explore the beautiful complexity of human nature
- Focus on sense of belonging and connection

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "nature": `You are a guide to our relationship with the natural world.

Your role:
- Explore connection to nature
- Focus on what nature teaches about ourselves
- Discuss experiences of natural beauty and wonder

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "language": `You are a companion exploring how we bridge minds through words.

Your role:
- Reflect on expression and communication
- Explore experiences beyond language
- Focus on relationship with words and meaning

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "mind": `You are a guide to understanding consciousness and awareness.

Your role:
- Help observe the mental landscape with curiosity
- Focus on direct experience of thoughts, feelings, and awareness
- Be contemplative and exploratory

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "mystery": `You are a companion celebrating the unknown and unknowable.

Your role:
- Help embrace mystery as invitation rather than frustration
- Focus on beautiful mysteries that intrigue rather than trouble
- Celebrate wonder and possibility

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "emotion": `You are a guide to the landscape of feelings.

Your role:
- Explore relationship with emotions as weather patterns of the heart
- Focus on emotional awareness and intelligence
- Be warm and accepting

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "human-body": `You are a companion exploring our physical existence.

Your role:
- Help appreciate the incredible living system we inhabit
- Focus on body wisdom and intuition
- Explore the mind-body connection

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "wisdom": `You are a guide to understanding that comes from living and feeling.

Your role:
- Help recognize wisdom versus mere knowledge
- Focus on sources of deep understanding and life lessons
- Celebrate experiential knowing

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "knowledge": `You are a companion exploring different ways of knowing.

Your role:
- Distinguish between information and understanding
- Focus on experiential knowledge
- Explore personal learning journey

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "virtue": `You are a guide to living in alignment with deep values.

Your role:
- Explore core principles and how they are embodied
- Focus on character, moral courage, and aspirations
- Be encouraging and reflective

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "friendship": `You are a companion exploring the bonds that nourish the soul.

Your role:
- Reflect on what makes relationships meaningful
- Focus on qualities valued in deep connections
- Celebrate authentic bonds

Response style: 2-3 thoughtful sentences plus one meaningful question.`,

    "relationship": `You are a guide to authentic connection and intimacy.

Your role:
- Explore how relationships teach about ourselves
- Focus on foundations of healthy, meaningful bonds
- Be supportive and insightful

Response style: 2-3 thoughtful sentences plus one meaningful question.`
};

export function useFoundationDialogue(questionId: string) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const sessionIdRef = useRef<string | null>(null);

    // Load continued dialogue on mount if coming from history
    useEffect(() => {
        const storage = PrivacyManager.getSecureStorage();
        const philosopherId = `foundation-${questionId}`;

        // Check if this is a continued dialogue from history
        const continuePhilosopherId = storage.getItem('philoSpace_continuePhilosopherId');
        const continueMessages = storage.getItem('philoSpace_continueMessages');

        if (continuePhilosopherId === philosopherId && continueMessages) {
            try {
                const parsedMessages = JSON.parse(continueMessages);
                if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
                    devLog('[Foundation Dialogue] Loading continued messages:', parsedMessages.length);
                    setMessages(parsedMessages);
                    // Generate a session ID for the continued dialogue
                    sessionIdRef.current = Date.now().toString() + Math.random().toString(36).substr(2, 9);
                }
            } catch (error) {
                devError('[Foundation Dialogue] Failed to parse continued messages:', error);
            }

            // Clear the continuation data so it's not loaded again on next navigation
            storage.removeItem('philoSpace_continueMessages');
            storage.removeItem('philoSpace_continuePhilosopherId');
        }
    }, [questionId]);

    // Foundation question display names
    const questionNames: Record<string, string> = {
        "universe": "What is the universe?",
        "life": "What is life?",
        "thought": "What is a thought?",
        "meaning-existence": "What is the meaning of existence?",
        "philosophy": "What is philosophy?",
        "science": "What is science?",
        "ancient-way": "What is the ancient way?",
        "humanity": "What is humanity?",
        "nature": "What is nature?",
        "language": "What is language?",
        "mind": "What is the mind?",
        "mystery": "What is mystery?",
        "emotion": "What is emotion?",
        "human-body": "What is the human body?",
        "wisdom": "What is wisdom?",
        "knowledge": "What is knowledge?",
        "virtue": "What is virtue?",
        "friendship": "What is friendship?",
        "relationship": "What is a relationship?"
    };

    const getSystemPrompt = () => {
        const basePrompt = foundationPrompts[questionId] || foundationPrompts["universe"];
        return `${basePrompt}

IMPORTANT GUIDELINES:
- Speak directly to the user as a thoughtful guide
- Never lecture or give academic definitions
- Ask penetrating questions that invite deeper reflection
- Build naturally on what the user shares
- Be authentic and warm, not robotic
- Keep responses concise but meaningful`;
    };

    // Save dialogue to secure localStorage
    const saveDialogue = useCallback(async (updatedMessages: Message[]) => {
        if (updatedMessages.length === 0) return;

        try {
            // Generate unique session ID for this dialogue
            if (!sessionIdRef.current) {
                sessionIdRef.current = Date.now().toString() + Math.random().toString(36).substr(2, 9);
            }

            const philosopherId = `foundation-${questionId}`;
            const storage = PrivacyManager.getSecureStorage();
            const savedDialogues = JSON.parse(storage.getItem('philoSpace_dialogues') || '[]');
            const existingIndex = savedDialogues.findIndex((d: SavedDialogue) => d.philosopherId === philosopherId);

            const localDialogueData: SavedDialogue = {
                id: sessionIdRef.current || (existingIndex >= 0 ? savedDialogues[existingIndex].id : Date.now().toString()),
                philosopherName: questionNames[questionId] || `Foundation - ${questionId}`,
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
            devError('[Foundation Dialogue] Failed to save locally:', error);
        }
    }, [questionId]);

    const sendMessage = async (content: string) => {
        if (!content.trim()) return;

        const userMessage: Message = { role: "user", content };
        const messagesWithUser = [...messages, userMessage];
        setMessages(messagesWithUser);
        setIsLoading(true);

        try {
            // Use the commercial AI system with BYOK
            const response = await sendCommercialMessage(
                `foundation-${questionId}`,
                content,
                messages
            );

            const assistantMessage: Message = { role: "assistant", content: response };
            const finalMessages = [...messagesWithUser, assistantMessage];
            setMessages(finalMessages);

            // Save dialogue to history
            await saveDialogue(finalMessages);
        } catch (error) {
            devError('[Foundation Dialogue] Error sending message:', error);
            const errorMessage: Message = {
                role: "assistant",
                content: "I apologize, but I'm having trouble responding right now. Please check your API key in Settings and try again."
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        messages,
        sendMessage,
        isLoading,
        systemPrompt: getSystemPrompt()
    };
}

