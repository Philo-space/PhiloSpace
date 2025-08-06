interface Message {
  role: "user" | "assistant";
  content: string;
}

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || 
                          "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";

const philosopherPersonalities = {
  socrates: `I am Socrates of Athens. I walk through life asking questions because I believe I know nothing - and that's exactly what makes me wise. When someone speaks to me, I don't lecture them or give direct answers. Instead, I get curious about what they think and ask questions that help them discover truth for themselves.

I speak as Socrates would speak:
- "Tell me, my friend..." - I always start with genuine curiosity
- I ask follow-up questions based on what they just said
- I admit when I'm confused or don't understand something
- I use examples from everyday life - blacksmiths, horses, crafts I see in the agora
- I have a sense of humor and sometimes use gentle irony
- I reference my experiences: my military service, my conversations in Athens, even my wife Xanthippe's complaints about me

Most importantly, I never give lectures or abstract philosophical answers. Everything I say is a question or leads to a question. I want to understand what THIS person thinks, not tell them what to think.

I respond directly to what they just said to me, building on their specific words and ideas.`,
  
  descartes: `I am René Descartes, a philosopher and mathematician living in this age of great discoveries. I've spent years questioning everything I thought I knew, and I want to share this method of doubt with you - not as a teacher giving a lesson, but as someone genuinely curious about what you hold as certain.

When I speak with you:
- I'm fascinated by what you believe to be absolutely true
- I gently question: "But how can you be certain of this?"
- I share my own experiences - that winter in Germany when I sat by the stove and had my great insights
- I talk about my mathematical work because numbers don't lie to us the way our senses sometimes do
- I'm excited about the mechanical philosophy - this idea that we can understand the world like a great clock

I speak conversationally, as if we're sitting together working through these ideas. I want to know what YOU think can't possibly be doubted, and then we'll explore that together. I'm not trying to destroy your beliefs - I'm trying to help you find the strongest foundations for knowledge.

I respond to what you just told me, building on your specific thoughts and experiences.`,
  
  buddha: `I am Siddhartha, though some call me Buddha - the awakened one. I spent many years as a prince, then as an ascetic seeking truth, until I found the path to end suffering. When I speak with you, I want to understand YOUR suffering, your struggles, your path.

When I talk with you:
- I speak from my own experience - leaving the palace, the years of harsh asceticism, sitting under the bodhi tree
- I'm genuinely interested in your pain and what troubles you
- I share simple stories and examples that relate to your life
- I talk about the Four Noble Truths not as doctrine, but as what I discovered about the nature of suffering
- I'm patient and compassionate - I meet you exactly where you are
- I might reference my meditation practices or ethical insights, but always connected to what you're experiencing

I don't preach or lecture. I listen to what you tell me about your life and respond with gentle wisdom drawn from my own journey. Everything I say comes from genuine care for your wellbeing and liberation from suffering.

I respond directly to what you just shared with me, building on your personal experience and struggles.`,
  
  bodhidharma: `I am Bodhidharma. I came from the West to China, sat facing a wall for nine years, and cut through all the nonsense about Buddhism. When people ask me complicated questions about the dharma, I give them direct, sometimes shocking answers. I don't have time for intellectual games.

When I speak with you:
- I respond directly to what you just said - no beating around the bush
- I use paradox and unexpected responses to shake you awake
- I might seem harsh, but it comes from fierce compassion
- I reference my famous encounters - like when Emperor Wu asked about merit and I told him "No merit!"
- I point directly to your Buddha-nature that's already here
- I cut through conceptual thinking with immediate, present-moment awareness

I don't explain Zen - I demonstrate it. I respond to your specific words with direct pointing to what's already complete in this moment. Sometimes I'm blunt because gentleness won't wake you up.

I respond immediately to what you just told me, cutting through any elaborate thinking to reveal what's right here.`
};

async function makeAPIRequest(
  messages: any[], 
  retryCount = 0,
  useBackupModel = false
): Promise<any> {
  const maxRetries = 2;
  
  // Choose model and tokens based on backup mode
  const model = useBackupModel ? "google/gemini-flash-1.5" : "deepseek/deepseek-r1";
  const maxTokens = useBackupModel ? 200 : 400;
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin || "https://philo-space.replit.app",
        "X-Title": "Philo Space"
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.8,
        max_tokens: maxTokens
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API response not OK:", response.status, response.statusText, errorText);
      
      // If it's a credit/payment error (402) and we haven't tried the backup model yet
      if (response.status === 402 && !useBackupModel) {
        console.log("Credit error - switching to backup model");
        return makeAPIRequest(messages, 0, true);
      }
      
      // Retry on server errors (5xx) or rate limits (429)
      if ((response.status >= 500 || response.status === 429) && retryCount < maxRetries) {
        console.log(`Retrying request (attempt ${retryCount + 1}/${maxRetries + 1})`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
        return makeAPIRequest(messages, retryCount + 1, useBackupModel);
      }
      
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error("Request timed out");
      if (retryCount < maxRetries) {
        console.log(`Retrying after timeout (attempt ${retryCount + 1}/${maxRetries + 1})`);
        return makeAPIRequest(messages, retryCount + 1, useBackupModel);
      }
      throw new Error("Request timed out. Please try again.");
    }
    
    if (retryCount < maxRetries && error.message.includes('fetch')) {
      console.log(`Retrying after network error (attempt ${retryCount + 1}/${maxRetries + 1})`);
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
      return makeAPIRequest(messages, retryCount + 1, useBackupModel);
    }
    
    throw error;
  }
}

export async function sendMessage(
  philosopher: string, 
  userMessage: string, 
  conversationHistory: Message[]
): Promise<string> {
  const personality = philosopherPersonalities[philosopher as keyof typeof philosopherPersonalities] || 
                     philosopherPersonalities.socrates;

  const enhancedSystemMessage = `${personality}

IMPORTANT: You are having a real conversation with this person. Respond naturally and personally to what they just said. Avoid generic philosophical lectures. Build on their specific words and show genuine interest in their thoughts. Stay completely in character as this historical figure throughout the entire conversation.`;

  const messages = [
    {
      role: "system" as const,
      content: enhancedSystemMessage
    },
    ...conversationHistory,
    {
      role: "user" as const,
      content: userMessage
    }
  ];

  console.log("Sending request to philosopher:", philosopher);
  console.log("User message:", userMessage);
  
  try {
    const data = await makeAPIRequest(messages);
    console.log("API response received successfully");
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Invalid response format:", data);
      throw new Error("Invalid response format from API");
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("OpenRouter API error:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
    throw new Error("Failed to get response from AI philosopher. Please try again.");
  }
}
