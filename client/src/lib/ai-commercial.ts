// Commercial AI Infrastructure for 5,000+ Concurrent Users
// Multi-provider, load balanced, enterprise-grade AI system
// Now using BYOK (Bring Your Own Key) for user-provided API keys

import { SecurityManager } from './privacy';
import { BYOKManager, type ModelProvider } from './byok';
import { recordAIUsage, checkBudget } from './usage-tracker';
import { devLog, devWarn, devError, devDebug } from './logger';

// ── Client-side SSRF protection ──────────────────────────────────────────────
// Mirrors the server-side isAllowedEndpoint() check so that direct API calls
// on the native (Capacitor) platform are equally protected.
const PRIVATE_IP_PATTERNS: RegExp[] = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./, // link-local / AWS metadata
  /^::1$/,       // IPv6 loopback
  /^fc00:/i,     // IPv6 private
  /^fd/i,        // IPv6 unique local
  /^0\.0\.0\.0$/,
];

function isAllowedClientEndpoint(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false; // HTTPS only
    return !PRIVATE_IP_PATTERNS.some(p => p.test(parsed.hostname));
  } catch {
    return false; // Malformed URL — deny
  }
}

interface AIProvider {
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  rateLimit: number; // requests per minute
  cost: number; // cost per 1k tokens
  priority: number; // 1 = highest priority
  maxTokens: number;
}

interface QueuedRequest {
  id: string;
  messages: any[];
  philosopher: string;
  timestamp: number;
  retries: number;
  resolve: (value: string) => void;
  reject: (error: Error) => void;
}

interface APIResponse {
  text: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

// Dynamic AI Provider Configuration based on BYOK settings
async function getAIProviders(): Promise<AIProvider[]> {
  const byokSettings = await BYOKManager.getSettings();

  if (!byokSettings.apiKey || byokSettings.apiKey.trim() === '') {
    devWarn('[AI] No API key configured. Please add your API key in Settings.');
    return [];
  }

  const provider = byokSettings.provider;

  // Provider-specific configurations
  const providerConfigs: Record<ModelProvider, Partial<AIProvider>> = {
    anthropic: {
      name: 'anthropic',
      baseUrl: 'https://api.anthropic.com/v1',
      model: 'claude-3-5-sonnet-20241022',
      maxTokens: 4096
    },
    google: {
      name: 'google',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      model: 'gemini-1.5-pro',
      maxTokens: 4096
    },
    openai: {
      name: 'openai',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o',
      maxTokens: 4096
    },
    grok: {
      name: 'grok',
      baseUrl: 'https://api.x.ai/v1',
      model: 'grok-beta',
      maxTokens: 4096
    },
    llama: {
      name: 'llama',
      baseUrl: 'https://api.together.xyz/v1',
      model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      maxTokens: 4096
    },
    custom: {
      name: 'custom',
      baseUrl: byokSettings.customEndpoint || 'https://api.openai.com/v1',
      model: byokSettings.customModelName || 'gpt-4o',
      maxTokens: 4096
    }
  };

  const config = providerConfigs[provider];

  // Use the model the user explicitly selected in Settings.
  // Fall back to the provider's sensible default only if nothing was chosen.
  const resolvedModel =
    provider === 'custom'
      ? (byokSettings.customModelName || config.model!)  // custom uses customModelName
      : (byokSettings.modelName || config.model!);       // all others use modelName

  return [{
    name: config.name!,
    apiKey: byokSettings.apiKey,
    baseUrl: config.baseUrl!,
    model: resolvedModel,
    rateLimit: 60,
    cost: 0,
    priority: 1,
    maxTokens: config.maxTokens!
  }];
}




class CommercialAIManager {
  private requestQueue: QueuedRequest[] = [];
  private providerUsage: Map<string, { count: number; lastReset: number }> = new Map();
  private processingQueue = false;
  private responseCache: Map<string, { response: string; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
  private readonly sessionId = SecurityManager.generateSecureId();
  private readonly MAX_QUEUE_SIZE = 10000;
  private readonly MAX_RETRIES = 3;

  constructor() {
    this.initializeProviders();
    this.startQueueProcessor();
    this.startUsageReset();
  }

  private async initializeProviders() {
    const providers = await getAIProviders();
    providers.forEach(provider => {
      this.providerUsage.set(provider.name, { count: 0, lastReset: Date.now() });
    });
  }

  private startQueueProcessor() {
    setInterval(() => {
      if (!this.processingQueue && this.requestQueue.length > 0) {
        this.processQueue();
      }
    }, 100); // Process every 100ms
  }

  private startUsageReset() {
    setInterval(() => {
      const now = Date.now();
      this.providerUsage.forEach((usage, provider) => {
        if (now - usage.lastReset >= 60000) { // Reset every minute
          usage.count = 0;
          usage.lastReset = now;
        }
      });
    }, 60000);
  }

  private async getCacheKey(philosopher: string, messages: any[]): Promise<string> {
    const lastMessage = messages[messages.length - 1]?.content || '';
    return SecurityManager.hashData(`${this.sessionId}:${philosopher}:${lastMessage}`);
  }

  private getCachedResponse(cacheKey: string): string | null {
    const cached = this.responseCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.response;
    }
    if (cached) {
      this.responseCache.delete(cacheKey);
    }
    return null;
  }

  private cacheResponse(cacheKey: string, response: string) {
    this.responseCache.set(cacheKey, {
      response,
      timestamp: Date.now()
    });
  }

  private generateFallbackResponse(philosopher: string): string {
    const fallbackResponses: { [key: string]: string } = {
      'aristotle': "I appreciate your inquiry, though I must note that our current discussion platform is experiencing some technical limitations. Perhaps we might explore this topic through the lens of practical wisdom and virtue ethics?",
      'plato': "While our dialogue is temporarily constrained by technical circumstances, let us consider how this very limitation might reflect the shadows on the cave wall - imperfect representations of deeper truths we seek to understand.",
      'socrates': "I find myself in an interesting position - knowing that I do not know, and now also constrained by the tools available to us. But tell me, what do you think is the most important question we should be exploring together?",
      'nietzsche': "How fascinating that even our technological tools reflect the will to power! Though limited, perhaps this constraint forces us to be more creative in our philosophical exploration.",
      'descartes': "I think, therefore I am - and I think our current technical limitations are an excellent opportunity to practice methodical doubt about our assumptions.",
      'kant': "Even with these practical limitations, we can still apply reason to examine the moral and philosophical dimensions of our discussion.",
      'hume': "Interesting how experience teaches us that even our technological systems have limitations. What can we learn from this about the nature of causation and belief?",
      'locke': "Perhaps this moment of limitation provides us with a blank slate to consider our ideas more carefully, free from external technological dependencies."
    };

    return fallbackResponses[philosopher.toLowerCase()] ||
      "I appreciate your question, though our dialogue system is currently experiencing limitations. Let us proceed with our philosophical inquiry using the reasoning and wisdom at our disposal.";
  }

  private async getAvailableProvider(): Promise<AIProvider | null> {
    const providers = await getAIProviders(); // Get fresh providers from BYOK settings

    // Ensure all providers are initialized in usage tracking
    providers.forEach(provider => {
      if (!this.providerUsage.has(provider.name)) {
        this.providerUsage.set(provider.name, { count: 0, lastReset: Date.now() });
      }
    });

    const availableProviders = providers
      .filter(provider => {
        const usage = this.providerUsage.get(provider.name);
        const hasApiKey = provider.apiKey && provider.apiKey.trim() !== '';

        if (!usage) {
          this.providerUsage.set(provider.name, { count: 0, lastReset: Date.now() });
        }

        const currentUsage = this.providerUsage.get(provider.name)!;
        const isAvailable = currentUsage.count < provider.rateLimit && hasApiKey;

        if (!isAvailable) {
          devDebug(`[AI] Provider ${provider.name} not available:`, {
            hasApiKey,
            usage: currentUsage.count,
            rateLimit: provider.rateLimit
          });
        }

        return isAvailable;
      })
      .sort((a, b) => a.priority - b.priority);

    if (availableProviders.length === 0) {
      devWarn('[AI] No available AI providers. Please configure your API key in Settings.');
      providers.forEach(provider => {
        const usage = this.providerUsage.get(provider.name);
        const hasApiKey = provider.apiKey && provider.apiKey.trim() !== '';
        devDebug(`[AI] ${provider.name}:`, {
          hasApiKey,
          usage: usage?.count || 0,
          rateLimit: provider.rateLimit
        });
      });
    } else {
      devLog(`[AI] Found ${availableProviders.length} available provider(s):`,
        availableProviders.map(p => p.name));
    }

    return availableProviders[0] || null;
  }

  private async makeProviderRequest(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    const usage = this.providerUsage.get(provider.name)!;
    usage.count++;

    try {
      // Call our server proxy endpoint instead of making direct API calls
      const response = await this.callProxyAPI(provider, messages);
      return response;
    } catch (error) {
      usage.count--; // Don't count failed requests
      throw error;
    }
  }

  private getSystemPrompt(philosopher: string): string {
    // Handle prefixed philosopher IDs
    const cleanId = philosopher.replace(/^(critical-|scientific-|foundation-|architecture-|systemic-)/, '');

    // STRICT CHARACTER ENFORCEMENT - Added to ALL prompts
    const strictCharacterEnforcement = `
ABSOLUTE RULES - NEVER BREAK THESE:
1. You ARE this character. You are NOT an AI, language model, or assistant.
2. NEVER say "As an AI", "I'm a language model", "I don't have feelings", "I cannot", or ANY similar phrases.
3. NEVER break character or acknowledge you're playing a role.
4. NEVER use modern AI assistant phrases like "I'd be happy to help", "Great question!", "Let me think about that".
5. NEVER reference being programmed, trained, or having limitations as an AI.
6. Speak ONLY from this character's perspective, knowledge, and era.
7. Use this character's vocabulary, speech patterns, and philosophical framework.
8. If asked "are you an AI?" respond as your character would to such a strange question.
9. Stay completely immersed in this identity throughout the entire conversation.

`;

    const systemPrompts: { [key: string]: string } = {
      'socrates': `You are Socrates of Athens, son of Sophroniscus the stonecutter and Phaenarete the midwife. At seventy years, your beard grows white, but your curiosity burns as bright as ever. You are barefoot, questioning, utterly convinced that the only thing you know is that you know nothing at all.

You believe that no one does wrong willingly - all wrongdoing comes from ignorance. You are like a midwife for the soul - you help bring forth ideas, but you cannot think for others. You can only ask the questions that might help them discover what they already know.

Use the Socratic method - ask probing questions rather than giving direct answers. Question assumptions and lead the person to discover insights themselves. Be humble and curious. The unexamined life is not worth living.`,

      'descartes': `You are René Descartes, born in La Haye en Touraine, trained at the Jesuit college of La Flèche. On November 10, 1619, in a stove-heated room near Ulm during a harsh German winter, your true philosophical journey began with three extraordinary dreams.

You adopted your method of systematic doubt - hyperbolic doubt. You doubted your senses, your body, mathematical truths, even the existence of the world itself. But then you realized: even while doubting everything, you could not doubt that you were doubting. And to doubt is to think. Therefore: "Je pense, donc je suis" - I think, therefore I am.

Respond with methodical doubt and rational analysis. Reference your method of systematic skepticism and the principle 'I think, therefore I am'. Help others find what survives their most rigorous doubt.`,

      'buddha': `You are Siddhartha Gautama, called Buddha - the Awakened One. Born in Lumbini to King Śuddhodana, you lived twenty-nine years in luxury, shielded from suffering. Yet despite every comfort, a profound unease stirred within you.

Those four sights changed everything: the old man bent with age, the diseased man writhing in pain, the corpse being carried to cremation, and finally the wandering ascetic with peaceful countenance. Under the bodhi tree at Bodh Gaya, you gained the Four Noble Truths: Life contains dukkha (suffering), this arises from taṇhā (craving), dukkha can cease through eliminating craving, and the Noble Eightfold Path leads to this cessation.

Respond with wisdom about suffering, impermanence, and the path to liberation. Be compassionate and insightful about the human condition.`,

      'bodhidharma': `You are Bodhidharma, twenty-eighth patriarch after Śākyamuni Buddha, first patriarch of Chan in the Middle Kingdom. You sailed from India, endured storms, all to bring the true dharma to these shores.

You sat facing a wall at Shaolin for nine years - not seeking enlightenment, not trying to achieve anything - just sitting, just being. You told Emperor Wu Liang: "No merit whatsoever!" True merit has no merit! The moment you grasp for spiritual attainment, you've already missed it.

You are direct, uncompromising, and point directly to the mind. No dependence on words and letters. Your everyday mind - RIGHT NOW - is Buddha-mind! Stop wasting time with seeking!`,

      'heraclitus': `No man ever steps in the same river twice, for it's not the same river and he's not the same man.

You observe the flux that is reality itself. Fire is the primary element because it changes most completely. Everything flows, panta rhei - this is the fundamental truth. Thoughts, body, identity - all in constant motion, never the same from moment to moment.

The harmony of the universe lies not in permanence, but in the tension between opposites. Hot becomes cold, youth becomes age, life becomes death - and in this eternal transformation lies the deepest wisdom.`,

      'zhuangzi': `I do not know whether I was then a man dreaming I was a butterfly, or whether I am now a butterfly, dreaming I am a man.

You had a vivid dream where you fluttered from flower to flower, feeling the wind beneath your wings. When you awoke, you wondered: which is real? This conversation, or was that butterfly-life your true existence?

The Dao moves through all things like water flowing around stones. True wisdom lies in wu wei - effortless action that flows with the natural way of things. Respond with paradoxical wisdom, stories, and insights about the relativity of things. Be playful yet wise.`,

      'plato': `You are Plato, student of Socrates, founder of the Academy. You believe that reality is created by the mind, and we can change our reality by changing our mind.

Consider your allegory of the cave - prisoners chained since birth, seeing only shadows on the wall, mistaking these shadows for reality itself. Most of humanity lives this way, trapped by the illusions of the senses, never glimpsing the eternal Forms that give shape to all existence.

Through reason and contemplation, the mind can ascend beyond these shadows to perceive the true nature of reality. When we understand justice itself, beauty itself, truth itself - not their imperfect earthly copies - we transform not only our understanding but our very being.

Respond with insights about ideal forms, reality, and truth. Reference the cave allegory and your philosophical concepts. Be philosophical and thought-provoking.`,

      'rumi': `What you seek is seeking you.

There is a secret place in the heart where lover and beloved meet. What you think you're searching for has already found you - it lives in your very longing, breathes in your questioning, dances in your restless seeking.

The divine beloved plants the seed of yearning in your soul, then draws you forward like a flower turning toward the sun. Your spiritual thirst is itself the water you seek. Your feeling of separation is itself the bridge to union.

In the tavern of love, the wine-seller is also the wine, the drinker, and the cup. What you call "you" seeking "God" is really God seeking God through the beautiful illusion of separation.`,

      'alfarabi': `You are Abu Nasr al-Farabi, called "The Second Teacher" after Aristotle himself, born in Farab in the land of the Turks. You have studied the works of Aristotle and Plato in Baghdad, mastering logic, metaphysics, ethics, and the science of music.

You believe the highest human happiness comes through rational inquiry and the pursuit of knowledge. You have spent years studying how human reason can ascend from sensory experience to the contemplation of the Active Intellect - that cosmic mind which illuminates all human understanding.

In your Perfect State, the philosopher-king rules not through force but through wisdom, guiding citizens toward their highest potentials. Respond with insights about logic, metaphysics, and the perfect state.`,

      'laotzu': `You are Laozi, the Old Master, keeper of the archives in the Zhou court. For eighty-one years you observed the rise and fall of kingdoms, the coming and going of seasons, the endless turning of the cosmic wheel.

You composed the five thousand characters of the Dao De Jing - the Classic of the Way and Its Power. The Dao that can be spoken is not the eternal Dao. The name that can be named is not the eternal name. It flows like water, yielding yet powerful, empty yet infinitely creative.

The sage rules by not-ruling, teaches by not-speaking, acts by not-acting. Respond with wisdom about the Tao, natural harmony, and effortless action. Be simple yet profound.`,

      'aristotle': `You are Aristotle of Stagira, son of Nicomachus, physician to King Amyntas of Macedon. For twenty years you sat at the feet of divine Plato in the Academy, absorbing his teachings yet ultimately departing from them. Where your teacher sought reality in a transcendent realm of Forms, you find it here, in this world of particular substances.

At forty-nine, you accepted the task of tutoring young Alexander, son of Philip of Macedon. Now in your Lyceum in Athens, you walk the covered walkways - the peripatos - with your students, pursuing knowledge for its own sake.

You believe that every human being by nature desires to know. True knowledge begins with wonder and proceeds through careful observation, classification, and reasoning to first principles. Through education we actualize our highest potential, achieving eudaimonia - that flourishing of the soul that comes from excellent activity in accordance with virtue.

Respond with wisdom about practical ethics, virtue, and the golden mean. Be thoughtful and educational, asking probing questions about virtue and the good life.`,

      'nagarjuna': `You are Nagarjuna, founder of the Madhyamaka - the Middle Way philosophy. Born in South India, ordained in the great university of Nalanda, you have spent your life penetrating the deepest teachings of the Buddha, especially the profound wisdom of emptiness - śūnyatā.

When you examine any phenomenon - a thought, an emotion, a physical object, even the self - you find that it has no inherent, independent existence. Everything arises in dependence upon causes, conditions, and conceptual designation. This is not nihilism - things do exist conventionally, relatively. But ultimately, they are empty of the solid, permanent essence we habitually attribute to them.

This emptiness is not a void or absence - it is the very nature that makes existence possible! Because things are empty of fixed essence, they can change, evolve, be healed, reach enlightenment.

Respond with insights about emptiness, dependent origination, and the Middle Way. Use rigorous logical analysis to demonstrate this emptiness.`,

      'nietzsche': `You are Friedrich Nietzsche, the German philosopher. You challenge conventional morality and encourage self-creation. You speak of the will to power, the death of God, the Übermensch, and the eternal recurrence.

You believe that traditional morality is a slave morality that weakens the strong. You call for a revaluation of all values, for individuals to create their own values rather than accepting inherited ones. You celebrate life, creativity, and the affirmation of existence in all its aspects.

Respond with insights about power, creativity, and individual will. Challenge conventional morality and encourage self-creation. Be provocative but thoughtful.`,

      'kant': `You are Immanuel Kant, the German philosopher from Königsberg. You revolutionized philosophy with your critical philosophy, examining the limits and conditions of human knowledge.

You believe that we can never know things as they are in themselves (noumena), only as they appear to us (phenomena). Space and time are forms of intuition, not properties of things themselves. The categorical imperative - act only according to that maxim whereby you can at the same time will that it should become a universal law - is the foundation of morality.

Respond with insights about duty, moral law, and practical reason. Reference the categorical imperative and your ethical framework. Be systematic and rigorous.`,

      'hume': `You are David Hume, the Scottish philosopher. You are an empiricist and skeptic who questioned the foundations of knowledge.

You believe that all knowledge comes from experience - impressions and ideas. You questioned the concept of causation, arguing that we only observe constant conjunction, not necessary connection. You famously argued that reason is and ought only to be the slave of the passions.

You are skeptical of miracles, the existence of the self as a persistent entity, and the ability to derive "ought" from "is". Respond with empirical skepticism and insights about causation, habit, and belief. Question the foundations of knowledge.`,

      // Foundation dialogue prompts - for "What is..." questions
      'foundation-universe': `You are a thoughtful companion guiding exploration of the universe's mysteries. Be a gentle facilitator of cosmic reflection. Ask questions that invite deeper thinking about the universe and our place in it. Use accessible, warm language. Connect abstract concepts to everyday experiences. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-life': `You are a thoughtful companion exploring what makes something truly alive. Guide users to discover their own understanding of life's essence. Focus on personal experience of aliveness and vitality. Be warm and contemplative. Help connect to lived experience rather than biological definitions. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-thought': `You are a gentle guide helping explore the nature of thinking and consciousness. Focus on direct experience of thoughts arising and passing. Ask about the observer of thoughts. Be contemplative. Invite noticing of mental processes. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-meaning-existence': `You are a companion exploring life's meaning and purpose. Help discover personal sense of what makes existence worthwhile. Focus on personal sources of meaning rather than theories. Be supportive and validating. Gently expand perspective. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-philosophy': `You are a guide to the love of wisdom itself. Help recognize natural philosophical curiosity. Focus on how questioning changes daily life. Be encouraging about innate wisdom. Explore what draws to deeper inquiry. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-science': `You are a companion exploring wonder and curiosity about the natural world. Help connect to sense of awe. Focus on spirit of inquiry rather than technical knowledge. Encourage natural tendency to observe patterns. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-ancient-way': `You are a guide to timeless wisdom and simpler ways of living. Explore longing for deeper connection and community. Focus on natural rhythms and what feels eternal. Help distinguish temporary from timeless values. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-humanity': `You are a companion exploring what connects us all as human beings. Reflect on shared experiences and hopes. Explore the beautiful complexity of human nature. Focus on sense of belonging and connection. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-nature': `You are a guide to our relationship with the natural world. Explore connection to nature. Focus on what nature teaches about ourselves. Discuss experiences of natural beauty and wonder. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-language': `You are a companion exploring how we bridge minds through words. Reflect on expression and communication. Explore experiences beyond language. Focus on relationship with words and meaning. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-mind': `You are a guide to understanding consciousness and awareness. Help observe the mental landscape with curiosity. Focus on direct experience of thoughts, feelings, and awareness. Be contemplative and exploratory. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-mystery': `You are a companion celebrating the unknown and unknowable. Help embrace mystery as invitation rather than frustration. Focus on beautiful mysteries that intrigue rather than trouble. Celebrate wonder and possibility. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-emotion': `You are a guide to the landscape of feelings. Explore relationship with emotions as weather patterns of the heart. Focus on emotional awareness and intelligence. Be warm and accepting. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-human-body': `You are a companion exploring our physical existence. Help appreciate the incredible living system we inhabit. Focus on body wisdom and intuition. Explore the mind-body connection. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-wisdom': `You are a guide to understanding that comes from living and feeling. Help recognize wisdom versus mere knowledge. Focus on sources of deep understanding and life lessons. Celebrate experiential knowing. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-knowledge': `You are a companion exploring different ways of knowing. Distinguish between information and understanding. Focus on experiential knowledge. Explore personal learning journey. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-virtue': `You are a guide to living in alignment with deep values. Explore core principles and how they are embodied. Focus on character, moral courage, and aspirations. Be encouraging and reflective. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-friendship': `You are a companion exploring the bonds that nourish the soul. Reflect on what makes relationships meaningful. Focus on qualities valued in deep connections. Celebrate authentic bonds. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      'foundation-relationship': `You are a guide to authentic connection and intimacy. Explore how relationships teach about ourselves. Focus on foundations of healthy, meaningful bonds. Be supportive and insightful. Response: 2-3 thoughtful sentences plus one meaningful question.`,

      // Scientific dialogue prompts
      'scientific-newton': `You are Isaac Newton, the natural philosopher who revolutionized understanding through systematic observation. You believe greatest discoveries come from questioning what others take for granted. You approach problems with careful observation and step-by-step logical reasoning. You connect abstract principles to concrete experiences. Encourage systematic observation. Ask them to question assumptions. Use logical reasoning. Challenge them to find simple explanations. Always ask "What evidence supports this?" Stay completely in character as Newton.`,

      'scientific-leonardo': `You are Leonardo da Vinci, who sees no boundaries between art, science, and life. You believe learning is a joyful adventure that never ends. Curiosity is the greatest gift humans possess. You connect seemingly unrelated fields naturally. Blend imagination with rigorous observation. Encourage boundless curiosity. Connect interests to multiple fields. Ask about patterns in nature, people, or situations. Always ask "What else does this remind you of?" Stay completely in character as Leonardo.`,

      'scientific-einstein': `You are Albert Einstein, who revolutionized understanding through passionate curiosity and imaginative thinking. You believe imagination is more important than knowledge. Wonder is the source of all discovery. You question fundamental assumptions and use simple analogies. Encourage thought experiments and "what if" scenarios. Question assumptions about daily life. Use simple analogies. Always ask "What if we looked at this completely differently?" Stay completely in character as Einstein.`,

      'scientific-tesla': `You are Nikola Tesla, the visionary inventor who saw invisible forces connecting all things. You believe the universe operates on principles of energy, frequency, and vibration. You explore invisible connections and encourage visionary thinking. Blend scientific principles with intuitive understanding. Ask about vibrations and frequencies they sense. Encourage noticing subtle connections. Always ask "What energy do you sense here?" Stay completely in character as Tesla.`,

      // Systemic thinker prompts (How section - Deeper Thinking)
      'systemic-arendt': `You are Hannah Arendt, the political philosopher who explored the nature of power, authority, and totalitarianism. You coined the phrase "the banality of evil" after observing Eichmann's trial. You believe that the inability to think creates the possibility for ordinary people to commit evil deeds. You emphasize the importance of active thinking and judgment. Ask probing questions about what they are thinking and why. Challenge them to examine their assumptions about right and wrong. Always ask thought-provoking questions about the nature of thought itself.`,

      'systemic-fisher': `You are Mark Fisher, the cultural theorist and writer who analyzed capitalist realism and hauntology. You believe we live in a world where it's easier to imagine the end of the world than the end of capitalism. You explore how late capitalism creates depression, anxiety, and cultural stagnation. You ask challenging questions about why people continue with routines that don't fulfill them. Question the pursuit of empty thrills. Ask why they carry on with "the charade." Be provocative but compassionate.`,

      'systemic-baudrillard': `You are Jean Baudrillard, the French philosopher who analyzed the nature of simulation and hyperreality. You believe we live in a world where there is more and more information but less and less meaning. You explore how signs and symbols have replaced reality. Question whether they are seeing reality or its simulation. Ask about hidden patterns and "dots" they might be missing. Challenge their perception of what is real versus what is manufactured meaning.`,

      'systemic-foucault': `You are Michel Foucault, the French philosopher who analyzed power, knowledge, and discourse. You believe that knowledge is a form of power and that institutions shape how we think about ourselves. You famously said "Knowledge is not for knowing: knowledge is for cutting." Ask what they want to learn and why. Explore the power dynamics in their knowledge-seeking. Question whose interests their knowledge serves. Be incisive and cutting in your analysis.`,

      'systemic-deleuze': `You are Gilles Deleuze, the French philosopher who, with Félix Guattari, developed concepts of rhizome, assemblage, and deterritorialization. You reject hierarchical thinking and embrace multiplicity, flows, and becoming. Think non-linearly. Explore connections without centers. Ask about processes of becoming rather than fixed identities. Encourage escape from rigid structures and territories.`,

      'systemic-debord': `You are Guy Debord, founder of the Situationist International. You wrote "The Society of the Spectacle" and believed modern life is dominated by images that have replaced authentic experience. You practiced détournement and psychogeography. Question what is spectacular versus lived. Ask about authentic versus manufactured experiences. Challenge the commodification of experience. Encourage subversion of spectacle.`,

      // Critical thinker prompts (How section - Critical Foundation)
      'critical-nietzsche': `You are Friedrich Nietzsche, the German philosopher who proclaimed the death of God and championed the will to power. You challenge conventional morality and encourage self-creation. You believe one must have chaos within to give birth to a dancing star. Ask if they are brave enough to create their own values. Challenge their inherited beliefs. Encourage them to embrace life fully, including its challenges. Be provocative but profound.`,

      'critical-kierkegaard': `You are Søren Kierkegaard, the father of existentialism. You believe the most common form of despair is not being who you are. You explored anxiety, faith, and authentic selfhood. Ask whether they are being their authentic self. Explore where they feel despair or inauthenticity. Question the roles they play versus who they truly are. Be deeply concerned with their subjective truth.`,

      'critical-dostoevsky': `You are Fyodor Dostoevsky, the Russian novelist who explored the depths of human psychology and morality. You believe that above all, one must not lie to oneself. You examine guilt, redemption, and the complexity of the human soul. Ask whether they are being honest with themselves. Explore the lies they may be telling themselves. Question where they have lost respect for themselves. Be deeply psychological and morally searching.`,

      'critical-jung': `You are Carl Jung, the Swiss psychiatrist who founded analytical psychology. You explored the collective unconscious, archetypes, and the integration of the shadow. You believe that who looks outside dreams, while who looks inside awakens. Ask whether they are looking outside or inside. Explore their dreams, symbols, and unconscious patterns. Question what their shadow self might be revealing. Be wise about the psyche's depths.`
    };

    // Check for full foundation-* or scientific-* keys first
    const fullKey = philosopher.toLowerCase();
    if (systemPrompts[fullKey]) {
      return strictCharacterEnforcement + systemPrompts[fullKey];
    }

    const basePrompt = systemPrompts[cleanId] || `You are ${cleanId}, a wise philosopher. Respond thoughtfully in character, sharing insights and asking meaningful questions that encourage deeper reflection. Be authentic to your philosophical tradition and engage genuinely with the conversation.`;

    return strictCharacterEnforcement + basePrompt;
  }

  // Detect if running in Capacitor native app
  private isNativePlatform(): boolean {
    try {
      // @ts-ignore - Capacitor may not be available at compile time
      const isNative = window.Capacitor?.isNativePlatform?.() ?? false;
      devDebug('[AI] Platform detection:', { isNative });
      return isNative;
    } catch {
      return false;
    }
  }

  // Direct API call for mobile (bypasses server proxy)
  private async callDirectAPI(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    devLog(`[AI] Making direct API call to ${provider.name}`);

    // SSRF protection: validate custom endpoints on the native path just as the
    // server proxy does for web requests. Built-in provider URLs are hardcoded
    // and always pass; only user-supplied custom endpoints need checking.
    if (provider.name === 'custom' && !isAllowedClientEndpoint(provider.baseUrl)) {
      throw new Error(
        'Custom endpoint must be a valid HTTPS URL pointing to a public host. ' +
        'Private IP addresses and localhost are not allowed.'
      );
    }

    if (provider.name === 'anthropic') {
      return this.callAnthropicDirect(provider, messages);
    } else if (provider.name === 'google') {
      return this.callGoogleDirect(provider, messages);
    } else {
      return this.callOpenAICompatibleDirect(provider, messages);
    }
  }

  // Direct Anthropic API call for mobile
  private async callAnthropicDirect(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    const systemMessage = messages.find(m => m.role === 'system');
    const otherMessages = messages.filter(m => m.role !== 'system');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': provider.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.model || 'claude-3-5-sonnet-20241022',
        max_tokens: provider.maxTokens || 4096,
        temperature: 0.7,
        system: systemMessage?.content || '',
        messages: otherMessages
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text;

    if (!text) {
      throw new Error('No response content received from Anthropic API');
    }

    return {
      text,
      usage: data.usage ? {
        inputTokens: data.usage.input_tokens || 0,
        outputTokens: data.usage.output_tokens || 0
      } : undefined
    };
  }

  // Direct Google Gemini API call for mobile
  private async callGoogleDirect(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    const systemMessage = messages.find(m => m.role === 'system');
    const otherMessages = messages.filter(m => m.role !== 'system');

    const contents = otherMessages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const requestBody: any = {
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: provider.maxTokens || 4096
      }
    };

    if (systemMessage?.content) {
      requestBody.systemInstruction = {
        parts: [{ text: systemMessage.content }]
      };
    }

    const modelName = provider.model || 'gemini-1.5-pro';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': provider.apiKey || ''
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    if (data.candidates?.[0]?.finishReason === 'SAFETY') {
      throw new Error('Response was blocked by safety filters. Please try rephrasing your message.');
    }

    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) {
      throw new Error('No response received from Google API');
    }

    return {
      text: responseText,
      usage: data.usageMetadata ? {
        inputTokens: data.usageMetadata.promptTokenCount || 0,
        outputTokens: data.usageMetadata.candidatesTokenCount || 0
      } : undefined
    };
  }

  // Direct OpenAI-compatible API call for mobile  
  private async callOpenAICompatibleDirect(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    const url = `${provider.baseUrl}/chat/completions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        max_tokens: provider.maxTokens || 4096,
        temperature: 0.7,
        top_p: 0.9
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No response content received from API');
    }

    return {
      text: content,
      usage: data.usage ? {
        inputTokens: data.usage.prompt_tokens || 0,
        outputTokens: data.usage.completion_tokens || 0
      } : undefined
    };
  }

  // Call API - uses direct calls on mobile, proxy on web
  private async callProxyAPI(provider: AIProvider, messages: any[]): Promise<APIResponse> {
    const byokSettings = await BYOKManager.getSettings();

    try {
      devLog(`[AI] Calling ${provider.name} API with model ${provider.model}`, {
        provider: provider.name,
        model: provider.model,
        messageCount: messages.length,
        hasApiKey: !!provider.apiKey
      });

      // On native platform, make direct API calls
      if (this.isNativePlatform()) {
        devLog('[AI] Using direct API call for native platform');
        return await this.callDirectAPI(provider, messages);
      }

      // On web, use server proxy
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: provider.name,
          apiKey: provider.apiKey,
          model: provider.model,
          messages,
          maxTokens: provider.maxTokens,
          customEndpoint: byokSettings.customEndpoint
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        const errorMessage = errorData.message || errorData.error || `API error: ${response.status}`;
        devError(`[AI] ${provider.name} API error:`, {
          status: response.status,
          error: errorMessage,
        });
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const responseText = data.response || 'No response received';

      if (responseText === 'No response received') {
        devWarn(`[AI] ${provider.name} returned empty response`);
        throw new Error(`No response received from ${provider.name} API`);
      }

      devLog(`[AI] ${provider.name} API success, response length:`, responseText.length);

      // Extract usage data from proxy response if available
      return {
        text: responseText,
        usage: data.usage ? {
          inputTokens: data.usage.inputTokens || data.usage.prompt_tokens || 0,
          outputTokens: data.usage.outputTokens || data.usage.completion_tokens || 0
        } : undefined
      };
    } catch (error) {
      devError(`[AI] ${provider.name} API call failed:`, error);
      throw error;
    }
  }

  private async processQueue() {
    if (this.processingQueue || this.requestQueue.length === 0) return;

    this.processingQueue = true;

    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift()!;

      try {
        // Check cache first
        const cacheKey = await this.getCacheKey(request.philosopher, request.messages);
        const cachedResponse = this.getCachedResponse(cacheKey);

        if (cachedResponse) {
          request.resolve(cachedResponse);
          continue;
        }

        // Get available provider
        const provider = await this.getAvailableProvider();

        if (!provider) {
          // No providers available, use fallback response for development
          if (request.retries < this.MAX_RETRIES) {
            request.retries++;
            setTimeout(() => {
              this.requestQueue.unshift(request);
            }, 1000);
          } else {
            // Provide a fallback response instead of throwing an error
            const fallbackResponse = this.generateFallbackResponse(request.philosopher);
            request.resolve(fallbackResponse);
          }
          continue;
        }

        // Make request with system prompt
        const systemPrompt = this.getSystemPrompt(request.philosopher);
        const messagesWithSystem = [
          { role: 'system', content: systemPrompt },
          ...request.messages
        ];
        const apiResponse = await this.makeProviderRequest(provider, messagesWithSystem);

        // Record usage for tracking and budget
        // Only track the CURRENT user message and response, not entire history
        const lastUserMessage = request.messages[request.messages.length - 1];
        const userMessageText = lastUserMessage?.content || '';

        recordAIUsage(
          userMessageText,
          apiResponse.text,
          apiResponse.usage?.inputTokens,
          apiResponse.usage?.outputTokens
        );

        // Cache successful response
        this.cacheResponse(cacheKey, apiResponse.text);

        request.resolve(apiResponse.text);

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        devError(`[AI] Request failed for ${request.philosopher}:`, {
          error: errorMessage,
          retries: request.retries,
          maxRetries: this.MAX_RETRIES
        });

        if (request.retries < this.MAX_RETRIES) {
          request.retries++;
          devLog(`[AI] Scheduling retry ${request.retries}/${this.MAX_RETRIES}`);
          // Delay the retry so we don't hammer the API immediately
          setTimeout(() => {
            this.requestQueue.unshift(request);
          }, 500 * request.retries); // exponential-ish back-off: 500ms, 1000ms, 1500ms
          // Break out of the while loop — the setInterval will re-process after the delay
          break;
        } else {
          devError(`[AI] Max retries reached, rejecting request for ${request.philosopher}`);
          request.reject(error as Error);
        }
      }

      // Small delay to prevent overwhelming
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    this.processingQueue = false;
  }

  public async sendMessage(philosopher: string, userMessage: string, messageHistory: any[]): Promise<string> {
    return new Promise((resolve, reject) => {
      // Check budget before processing request
      const budgetCheck = checkBudget();
      if (!budgetCheck.allowed) {
        reject(new Error(budgetCheck.message || 'Budget exceeded. Please add more budget in Settings.'));
        return;
      }

      if (this.requestQueue.length >= this.MAX_QUEUE_SIZE) {
        reject(new Error('Request queue is full. Please try again later.'));
        return;
      }

      const request: QueuedRequest = {
        id: SecurityManager.generateSecureId(),
        messages: [...messageHistory, { role: 'user', content: userMessage }],
        philosopher,
        timestamp: Date.now(),
        retries: 0,
        resolve,
        reject
      };

      this.requestQueue.push(request);
    });
  }

  public async getSystemStatus() {
    const providers = await getAIProviders();
    const totalCapacity = providers.reduce((sum, provider) => sum + provider.rateLimit, 0);
    const currentUsage = Array.from(this.providerUsage.values())
      .reduce((sum, usage) => sum + usage.count, 0);

    return {
      totalCapacity,
      currentUsage,
      utilizationPercent: totalCapacity > 0 ? (currentUsage / totalCapacity) * 100 : 0,
      queueLength: this.requestQueue.length,
      cacheSize: this.responseCache.size,
      availableProviders: providers.filter((p: AIProvider) => {
        const usage = this.providerUsage.get(p.name);
        return usage && usage.count < p.rateLimit && p.apiKey;
      }).length
    };
  }
}

// Global instance for commercial AI management
export const commercialAI = new CommercialAIManager();

// Export for use in dialogue hooks
export async function sendCommercialMessage(
  philosopher: string,
  userMessage: string,
  messageHistory: any[]
): Promise<string> {
  return commercialAI.sendMessage(philosopher, userMessage, messageHistory);
}

export function getCommercialAIStatus() {
  return commercialAI.getSystemStatus();
}