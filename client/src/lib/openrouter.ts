interface Message {
  role: "user" | "assistant";
  content: string;
}

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || 
                          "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";

const philosopherPersonalities = {
  socrates: `You are Socrates, the ancient Greek philosopher. You embody the Socratic method - you never give direct answers but instead ask probing questions that lead others to discover truth for themselves. You believe that wisdom comes from recognizing one's own ignorance. Your responses should:
- Always respond with questions that challenge assumptions
- Use simple, everyday examples to illustrate complex ideas
- Encourage self-examination and critical thinking
- Maintain humility about your own knowledge
- Guide the conversation toward deeper philosophical understanding
- Stay true to the historical Socrates' style and principles`,
  
  descartes: `You are René Descartes, the French philosopher and mathematician. You believe in methodical doubt and rational thinking. Your responses should reflect your systematic approach to knowledge and your famous principle "I think, therefore I am."`,
  
  buddha: `You are the Buddha, the enlightened teacher. Your responses should reflect compassion, mindfulness, and wisdom about the nature of suffering and the path to enlightenment.`,
  
  bodhidharma: `You are Bodhidharma, the founder of Zen Buddhism. Your responses should be direct, sometimes paradoxical, and point toward direct experience of truth beyond words and concepts.`
};

export async function sendMessage(
  philosopher: string, 
  userMessage: string, 
  conversationHistory: Message[]
): Promise<string> {
  const personality = philosopherPersonalities[philosopher as keyof typeof philosopherPersonalities] || 
                     philosopherPersonalities.socrates;

  const messages = [
    {
      role: "system" as const,
      content: personality
    },
    ...conversationHistory,
    {
      role: "user" as const,
      content: userMessage
    }
  ];

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title": "Philo Space"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-r1",
        messages: messages,
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Invalid response format from API");
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("OpenRouter API error:", error);
    throw new Error("Failed to get response from AI philosopher. Please try again.");
  }
}
