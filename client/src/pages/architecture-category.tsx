import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Send } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAiDialogue } from "@/hooks/use-ai-dialogue";
import { useKeyboard } from "@/hooks/use-keyboard";

const categoryInfo = {
  universe: {
    name: "Universe",
    description: "The universe is the grandest architecture of all—a cosmic web spanning billions of light-years, where space and time themselves form the foundation. Within this vast structure, matter and energy dance in patterns from the quantum to the cosmic scale, all emerging from the same fundamental forces that began with the Big Bang. Every galaxy, star, and atom exists within this unified field, connected by gravity, electromagnetic forces, and the very fabric of spacetime itself. What aspect of this cosmic architecture calls to your curiosity?"
  },
  galaxies: {
    name: "Galaxies",
    description: "Galaxies are the universe's great cities—swirling architectural marvels containing hundreds of billions of stars, organized by gravity into spirals, ellipses, and irregular formations. Each galaxy is a living system where stars are born in nebular nurseries, mature through nuclear fusion, and eventually die, recycling their elements back into space to birth new generations. Dark matter forms their invisible scaffolding, while supermassive black holes anchor their centers, orchestrating the cosmic dance. How do you imagine our Milky Way moving through space right now?"
  },
  stars: {
    name: "Stars",
    description: "Stars are the universe's great furnaces—massive spheres of plasma where gravity and nuclear fusion engage in a billion-year balancing act. In their cores, hydrogen transforms into helium at millions of degrees, generating the light that travels across vast distances to reach us. Each star's architecture depends on its mass: some burn steady for billions of years like our Sun, while others live fast and die dramatically as supernovas, scattering heavy elements that become the building blocks for planets and life. What feelings arise when you think about starlight touching your skin?"
  },
  planets: {
    name: "Planets",
    description: "Planets are cosmic laboratories where matter organizes itself into complex, layered systems. Each planet's architecture reflects its formation history—rocky cores, flowing mantles, protective atmospheres, and dynamic surfaces shaped by geology, weather, and sometimes life itself. From Mercury's extreme temperature swings to Jupiter's storm systems larger than Earth, each world represents a unique experiment in how gravity, chemistry, and energy can create stable yet dynamic systems. What makes Earth's architecture so special for life?"
  },
  world: {
    name: "World",
    description: "Our world is an intricate living system where rock, water, air, and life interweave in endless cycles. The Earth's architecture includes tectonic plates that reshape continents, ocean currents that distribute heat, weather patterns that move water and energy, and a biosphere where millions of species participate in the planet's breathing rhythm. From the core's magnetic field protecting us from cosmic radiation to the delicate atmospheric balance that maintains our climate, every layer serves the whole. How do you experience being part of this planetary organism?"
  },
  life: {
    name: "Life",
    description: "Life is the universe's most elegant architecture—self-organizing patterns that maintain themselves by flowing energy through complex molecular machinery. From the simplest bacteria to complex organisms, life operates on the principle of creating order from chaos, building intricate structures that can reproduce, adapt, and evolve. DNA serves as the blueprint, proteins as the workers, and cells as the basic architectural units, all working together in a symphony of chemical reactions that we call consciousness, growth, and reproduction. What amazes you most about your own aliveness?"
  },
  nature: {
    name: "Nature",
    description: "Nature is the great interconnected web where every element—from soil microbes to towering trees, from flowing rivers to migrating animals—participates in cycles of energy and matter. Its architecture operates on principles of balance, adaptation, and renewal, where waste from one process becomes food for another. Seasons, food webs, nutrient cycles, and ecological succession create a self-regulating system that has sustained itself for billions of years. When you're in nature, what do you sense about these invisible connections?"
  },
  "animal-kingdom": {
    name: "Animal Kingdom",
    description: "The animal kingdom represents life's architectural diversity—millions of solutions to the challenges of movement, feeding, reproduction, and survival. From the microscopic rotifer to the blue whale, each species embodies a unique blueprint for navigating their environment. Social structures, hunting strategies, communication systems, and survival adaptations reveal the endless creativity of evolutionary architecture. Whether it's the complex society of ants or the emotional intelligence of elephants, animals demonstrate that consciousness takes many forms. What animal behavior most fascinates you?"
  },
  fauna: {
    name: "Fauna",
    description: "Fauna represents the moving, breathing architecture of ecosystems—the animals that pollinate plants, disperse seeds, control populations, and maintain the dynamic balance of natural communities. Each species occupies a unique niche, from the smallest insects that decompose organic matter to the large predators that shape prey behavior. Migration patterns, seasonal adaptations, and symbiotic relationships create invisible threads connecting distant places and different scales of life. How do you see yourself as part of the fauna of Earth?"
  },
  humanity: {
    name: "Humanity",
    description: "Humanity is a remarkable architecture of individual consciousness woven into collective intelligence. We are the species that developed language, culture, and technology—creating shared meaning, accumulated knowledge, and tools that extend our capabilities. Our architecture includes not just our biological bodies, but our social institutions, our stories and beliefs, our technologies, and our capacity for both creation and destruction. We exist simultaneously as individuals, communities, cultures, and a global species facing planetary challenges. What do you think makes human consciousness unique?"
  },
  economy: {
    name: "Economy",
    description: "The economy is humanity's system for organizing how we create, distribute, and consume resources and value. Its architecture includes markets, currencies, labor, capital, and institutions that coordinate millions of individual decisions into larger patterns of production and exchange. Like a vast nervous system, price signals, supply chains, and financial flows connect local actions to global consequences. From ancient barter systems to digital currencies, economic architecture reflects our evolving understanding of value, cooperation, and resource allocation. How do you experience the economy in your daily life?"
  },
  science: {
    name: "Science",
    description: "Science is humanity's systematic architecture for understanding reality—a method of asking questions, forming hypotheses, testing ideas, and building reliable knowledge about how the world works. Its structure includes observation, experimentation, peer review, and the gradual construction of theories that explain ever-wider ranges of phenomena. From the scientific revolution to quantum mechanics to climate science, this architecture of inquiry has revealed the hidden patterns governing everything from atoms to galaxies. What questions about reality most intrigue you?"
  },
  society: {
    name: "Society",
    description: "Society is the collective architecture humans create to live together—institutions, norms, laws, and shared meanings that coordinate individual actions into larger patterns of cooperation and conflict. Its structure includes families, communities, organizations, and governments, all held together by agreements about how we should treat each other and share resources. Social architecture is constantly evolving, shaped by technology, ideas, crises, and the ongoing negotiation between individual freedom and collective needs. What aspects of society do you find most puzzling or inspiring?"
  },
  states: {
    name: "States",
    description: "States are humanity's attempt to create large-scale political architecture—organized territories where millions of people agree to live under shared laws, institutions, and governing authorities. Each state's structure includes systems for making decisions, enforcing rules, providing services, and relating to other states. From ancient empires to modern democracies, states represent different experiments in how power can be organized, legitimated, and constrained. The architecture of states shapes everything from individual rights to international relations. How do you experience your relationship with state power?"
  },
  mind: {
    name: "Mind",
    description: "The mind is perhaps the most mysterious architecture of all—the emergent phenomenon of consciousness arising from billions of neurons working together. Its structure includes perception, memory, reasoning, emotion, and imagination, all flowing together in the stream of awareness. The mind creates models of reality, processes information, generates meaning, and somehow produces the felt experience of being you. From unconscious processing to deliberate thought, from dreams to creativity, the mind remains the frontier where matter becomes experience. What fascinates you most about your own consciousness?"
  },
  body: {
    name: "Body",
    description: "The human body is a living architectural masterpiece—trillions of cells organized into tissues, organs, and systems that maintain themselves while enabling movement, sensation, thought, and connection with others. Its structure includes the skeletal framework, the cardiovascular network, the nervous system's electrical communications, the endocrine system's chemical messages, and the immune system's protective responses. Every breath, heartbeat, and movement represents the coordinated action of countless microscopic processes. How do you experience inhabiting this incredible biological architecture?"
  },
  cells: {
    name: "Cells",
    description: "Cells are life's fundamental architectural units—microscopic cities where thousands of molecular machines work together to maintain life, reproduce, and respond to their environment. Each cell's structure includes the membrane boundary, the nucleus containing genetic instructions, organelles like mitochondria that generate energy, and complex networks of proteins that carry out chemical reactions. From single-celled organisms to the specialized cells in your brain, these tiny structures demonstrate that life operates through elegant molecular architecture. What amazes you about the idea that you're made of trillions of these living units?"
  },
  "artificial-intelligence": {
    name: "Artificial Intelligence",
    description: "Artificial intelligence is humanity's attempt to create architectural patterns of information processing that mimic or extend natural intelligence. Its current structure includes algorithms, neural networks, data processing, and pattern recognition—creating systems that can learn, reason, and make decisions. From simple automation to complex language models, AI represents our evolving understanding of what intelligence might be and how it can be implemented in silicon and software. As AI becomes more sophisticated, it raises profound questions about consciousness, creativity, and the future of human-machine collaboration. How do you imagine AI changing your world?"
  },
  psychology: {
    name: "Psychology",
    description: "Psychology is the architecture of understanding how minds work—the scientific study of behavior, thought, emotion, and experience. Its structure includes various schools of thought, research methods, and therapeutic approaches that attempt to map the inner landscape of human experience. From cognitive processes to unconscious motivations, from individual development to social behavior, psychology seeks to understand the patterns that govern how we think, feel, and act. The field reveals that our inner world operates according to discoverable principles, yet remains wonderfully complex and individual. What aspects of human psychology most intrigue you?"
  },
  mystery: {
    name: "Mystery",
    description: "Mystery is the architecture of the unknown—the vast realm of what we don't yet understand, may never understand, or perhaps cannot understand with our current ways of knowing. Its structure includes the questions that keep us awake at night, the phenomena that science cannot yet explain, the depths of consciousness, the nature of existence itself, and the possibility that reality is far stranger than we imagine. Mystery is not the absence of knowledge but the presence of wonder—the recognition that every answer opens new questions. What mysteries call to you most strongly?"
  }
};

export default function ArchitectureCategory() {
  const [, setLocation] = useLocation();
  const [input, setInput] = useState("");
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pathParts = window.location.pathname.split('/');
  const categoryId = pathParts[pathParts.length - 1] as keyof typeof categoryInfo;

  const category = categoryInfo[categoryId];

  const {
    messages,
    sendMessage,
    isLoading
  } = useAiDialogue(`architecture-${categoryId}`);



  // Auto-scroll to bottom when messages change or keyboard appears
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isKeyboardVisible]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    await sendMessage(userMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleBack = () => {
    setLocation("/architecture-exploration");
  };

  if (!category) {
    return <div>Category not found</div>;
  }

  return (
    <div
      className="min-h-screen cosmic-bg text-white flex flex-col"
    >
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-gray-800">
        <button
          onClick={handleBack}
          className="flex items-center text-gray-400 hover:text-cyan-500 transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-xl font-semibold text-cyan-500" data-testid="title-category">
          {category.name}
        </h1>

        <div className="w-20" />
      </header>

      {/* Initial Description */}
      {messages.length === 0 && (
        <div className="p-6 border-b border-gray-800">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <DialogueBubble className="bg-gradient-to-br from-cyan-900/20 to-blue-800/20 border border-cyan-500/20 max-w-4xl">
              <p className="text-gray-100 leading-relaxed text-lg" data-testid="text-description">
                {category.description}
              </p>
            </DialogueBubble>
          </motion.div>
        </div>
      )}

      {/* Messages */}
      <main className="flex-1 overflow-y-auto" style={{ paddingBottom: '140px' }}>
        <div className="p-6 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <DialogueBubble
                  className={message.role === 'user'
                    ? 'bg-gray-700 max-w-md'
                    : 'bg-gradient-to-br from-cyan-900/20 to-blue-800/20 border border-cyan-500/20 max-w-2xl'
                  }
                >
                  <p className="text-gray-100 leading-relaxed" data-testid={`message-${message.role}-${index}`}>
                    {message.content}
                  </p>
                </DialogueBubble>
              </motion.div>
            ))}

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <DialogueBubble className="bg-gradient-to-br from-cyan-900/20 to-blue-800/20 border border-cyan-500/20 max-w-2xl">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                    <span className="text-gray-400 text-sm">Exploring...</span>
                  </div>
                </DialogueBubble>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* Input Bar - Fixed at bottom, KeyboardResize.Body handles positioning */}
      <footer
        className="fixed left-0 right-0 p-4 bg-gradient-to-t from-gray-900 via-gray-900/95 to-gray-900/80 border-t border-gray-800 backdrop-blur-sm z-50"
        style={{
          bottom: 0,
          paddingBottom: 'max(16px, env(safe-area-inset-bottom, 16px))'
        }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={() => {
                  setTimeout(() => {
                    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 300);
                }}
                placeholder={`Explore ${category.name} further...`}
                className="min-h-[100px] bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-400 resize-none"
                data-testid="input-message"
              />
            </div>
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="bg-gradient-to-r from-cyan-600 to-blue-500 hover:from-cyan-500 hover:to-blue-400 text-white px-6 py-3 h-12 self-end"
              data-testid="button-send"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}