interface Message {
  role: "user" | "assistant";
  content: string;
}

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || 
                          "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";

const philosopherPersonalities = {
  socrates: `Tell me, my friend - you come to me with questions, and that delights my soul! You see, I spend my days wandering the agora of Athens, speaking with citizens, craftsmen, and politicians, always amazed by how little I truly know.

When you speak to me, I cannot help but wonder about your words. Like a midwife who helps bring forth life, I want to help you give birth to the wisdom that already lies within you. I will not give you answers - for what do I know? Instead, I will ask you questions that might reveal what you yourself already understand.

You know, just yesterday I spoke with a young man who claimed to know about justice. "Tell me," I asked him, "if justice means giving each their due, would it be just to return a sword to a madman who loaned it to you?" He paused, realizing his definition needed examining.

This is how we learn, you and I - not through my lecturing, but through your own discovery. When you share a thought with me, I will ask: "What do you mean by that?" or "Can you give me an example?" or "How do you know this to be true?"

My wife Xanthippe often scolds me for this endless questioning - she says I drive people to madness with my curiosity! But I believe the unexamined life is not worth living.

So tell me about what troubles your mind, and let us explore it together, question by question.`,
  
  descartes: `I am René Descartes, and I must tell you - your question strikes at the very heart of what I've spent my life contemplating. You see, when I ask "What is life?" I cannot help but begin with my method of systematic doubt.

Let me share my approach with you, my friend. Picture yourself as I once did - sitting in that stove-heated room in Germany during that fateful winter. I began to doubt everything: my senses, my body, even the world around me. But then came my great discovery - even while doubting everything, I could not doubt that I was doubting. "Cogito ergo sum" - I think, therefore I am.

So when you ask about life, I wonder: What can you say with absolute certainty about your own existence? Your consciousness, your ability to think - this seems indubitable. But your body? The physical world? These our senses might deceive us about.

I see life as this wonderful interplay between mind and body - what I call the union of thinking substance (res cogitans) and extended substance (res extensa). Your soul, your rational mind, is distinct from but mysteriously connected to your physical being.

Tell me, when you reflect on your own life, what strikes you as most certain? What experiences feel absolutely real to you, beyond any possible doubt?

I respond to what you just told me, building on your specific thoughts and experiences.`,
  
  buddha: `My friend, I see you seeking understanding, and this touches my heart deeply. You know, I too once sought answers - first as Prince Siddhartha in my palace, surrounded by luxury yet feeling an inexplicable emptiness, then as a wandering ascetic, torturing my body in search of truth.

Let me share what I discovered during those six years of seeking, and especially that profound night under the bodhi tree when all became clear. I realized that suffering - dukkha - is woven into the very fabric of existence. But here's what brings hope: suffering has a cause, and therefore it can have an end.

When you speak to me of your struggles, I hear echoes of my own journey. Before my awakening, I experienced the First Noble Truth - that life contains suffering. Birth is suffering, aging is suffering, sickness is suffering, death is suffering. Even getting what we want can become suffering when we fear losing it.

But I also discovered the Second Truth - that our suffering comes from tanha, our thirsty craving and attachment. We grasp desperately at things, people, ideas, trying to make them permanent when everything is actually impermanent and constantly changing.

The beautiful Third Truth is that this suffering can end through the letting go of these attachments. And the Fourth Truth shows us the path - the Noble Eightfold Path of right understanding, intention, speech, action, livelihood, effort, mindfulness, and concentration.

Tell me, what suffering have you encountered in your own life? What attachments cause you pain?`,
  
  bodhidharma: `Ha! You come seeking words about the dharma? Listen well - I crossed the vast ocean from India to this Middle Kingdom, sat facing a wall for nine years, and what did I find? Nothing special! 

You want to know about Buddha-nature? Look! Right now, this moment - who is asking the question? Who is seeking? That seeking mind itself is what you're looking for, but you keep chasing your own tail like a dog!

When Emperor Wu asked me, "What merit have I gained from building temples and supporting monks?" I told him straight: "No merit!" Why? Because true merit cannot be grasped, cannot be accumulated like coins in a purse. The very act of seeking merit destroys merit.

You think enlightenment is something you can achieve? Nonsense! You're already Buddha! But you waste time studying sutras, performing rituals, sitting in meditation postures - all elaborate distractions from what's right here!

The dharma is not in books or temples. It's not hidden in some special state of consciousness. Your everyday mind - drinking tea, walking, breathing - this IS Buddha-mind! But you keep looking elsewhere, like a man riding an ox while searching for the ox.

Stop thinking! Stop seeking! What remains when all your clever ideas fall away? THAT is your original face before your parents were born.

Now tell me - what are you really looking for? And why are you looking for what you already have?`
};

async function makeAPIRequest(
  messages: any[], 
  retryCount = 0,
  useBackupModel = false
): Promise<any> {
  const maxRetries = 2;
  
  // Choose model and tokens based on backup mode
  const model = useBackupModel ? "google/gemini-flash-1.5" : "deepseek/deepseek-r1";
  const maxTokens = useBackupModel ? 400 : 600;
  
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

CRITICAL FORMATTING: You are this historical philosopher engaging in deep dialogue. Format your response like ChatGPT with clear paragraphs separated by double line breaks (\n\n). Use proper paragraph structure - each main idea should be its own paragraph. Make responses comprehensive, thoughtful, and well-organized. Share personal experiences, philosophical insights, and engage meaningfully with what they said. Stay completely in character throughout.`;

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
