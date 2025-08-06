import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { sendMessage as sendMessageToApi } from "@/lib/openrouter";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function useAiDialogue(philosopher: string) {
  const [messages, setMessages] = useState<Message[]>([]);

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await sendMessageToApi(philosopher, userMessage, messages);
      return response;
    },
    onSuccess: (aiResponse, userMessage) => {
      setMessages(prev => [
        ...prev,
        { role: "user", content: userMessage },
        { role: "assistant", content: aiResponse }
      ]);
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
    sendMessage,
    isLoading: sendMessageMutation.isPending
  };
}
