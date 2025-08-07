import { useState } from "react";
import { sendFoundationMessage } from "@/lib/openrouter";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function useFoundationDialogue(questionId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = { role: "user", content };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await sendFoundationMessage(questionId, [...messages, userMessage]);
      const assistantMessage: Message = { role: "assistant", content: response };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error in foundation dialogue:", error);
      const errorMessage: Message = { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble responding right now. Please try again in a moment." 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    sendMessage,
    isLoading
  };
}