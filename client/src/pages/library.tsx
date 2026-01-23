import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { PrivacyManager } from "@/lib/privacy";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  History,
  GitBranch,
  MoreVertical,
  Share,
  Trash2,
  FileDown,
  MessageCircle,
  Download,
  FileText,
  Users,
  MessageSquare
} from "lucide-react";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from "@/components/ui/dropdown-menu";
import jsPDF from 'jspdf';
import { saveAs } from 'file-saver';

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

interface PhilosopherInfluence {
  philosopher: string;
  section: string;
  ideas: string[];
  concepts: string[];
  themes: string[];
  methods: string[];
  connections: {
    philosopher: string;
    sharedElements: {
      ideas: string[];
      concepts: string[];
      themes: string[];
      methods: string[];
    };
    strength: number;
    connectionType: string;
  }[];
}

export default function Library() {
  const [currentSection, setCurrentSection] = useState<'main' | 'history' | 'dotmap'>('main');
  const [selectedDialogue, setSelectedDialogue] = useState<SavedDialogue | null>(null);
  const { goBack } = useNavigationHistory();

  // Load dialogues from localStorage only - fully independent
  const [isLoading, setIsLoading] = useState(false);

  // Get dialogues from secure localStorage only
  const [dialogues, setDialogues] = useState<SavedDialogue[]>([]);

  useEffect(() => {
    const loadDialogues = () => {
      try {
        const storage = PrivacyManager.getSecureStorage();
        const savedDialogues = storage.getItem('philoSpace_dialogues');
        if (savedDialogues) {
          const parsedDialogues = JSON.parse(savedDialogues);
          const formattedDialogues = parsedDialogues.map((dialogue: any) => ({
            id: dialogue.id,
            philosopherName: dialogue.philosopherName || dialogue.philosopher,
            philosopherId: dialogue.philosopherId || dialogue.philosopher,
            section: dialogue.section || 'Other',
            messages: dialogue.messages || [],
            createdAt: new Date(dialogue.createdAt),
            updatedAt: new Date(dialogue.updatedAt)
          })).sort((a: SavedDialogue, b: SavedDialogue) => b.updatedAt.getTime() - a.updatedAt.getTime());
          setDialogues(formattedDialogues);
        }
      } catch (error) {
        console.error('Failed to load dialogues from secure storage:', error);
        setDialogues([]);
      }
    };
    loadDialogues();
  }, []);

  // Delete dialogue from secure localStorage only
  const deleteDialogue = (dialogueId: string) => {
    try {
      const storage = PrivacyManager.getSecureStorage();
      const savedDialogues = JSON.parse(storage.getItem('philoSpace_dialogues') || '[]');
      const updatedDialogues = savedDialogues.filter((d: any) => d.id !== dialogueId);
      storage.setItem('philoSpace_dialogues', JSON.stringify(updatedDialogues));
      setDialogues(updatedDialogues.map((dialogue: any) => ({
        id: dialogue.id,
        philosopherName: dialogue.philosopherName || dialogue.philosopher,
        philosopherId: dialogue.philosopherId || dialogue.philosopher,
        section: dialogue.section || 'Other',
        messages: dialogue.messages || [],
        createdAt: new Date(dialogue.createdAt),
        updatedAt: new Date(dialogue.updatedAt)
      })).sort((a: SavedDialogue, b: SavedDialogue) => b.updatedAt.getTime() - a.updatedAt.getTime()));
    } catch (error) {
      console.error('Failed to delete dialogue from secure storage:', error);
    }
  };

  const handleDeleteDialogue = (dialogueId: string) => {
    deleteDialogue(dialogueId);
  };

  const [, setLocation] = useLocation();

  const handleBack = () => {
    if (selectedDialogue) {
      setSelectedDialogue(null);
    } else if (currentSection !== 'main') {
      setCurrentSection('main');
    } else {
      goBack();
    }
  };

  // Continue dialogue - navigate to dialogue page with saved messages for continuation
  const handleContinueDialogue = (dialogue: SavedDialogue) => {
    const storage = PrivacyManager.getSecureStorage();

    // Set flag indicating user came from history - for navigation back
    storage.setItem('philoSpace_cameFromHistory', 'true');

    // Save the messages to continue from - the dialogue page will load these
    storage.setItem('philoSpace_continueMessages', JSON.stringify(dialogue.messages));
    storage.setItem('philoSpace_continuePhilosopherId', dialogue.philosopherId);

    // Navigate to the appropriate dialogue page based on the philosopher ID
    const philosopherId = dialogue.philosopherId;

    if (philosopherId.startsWith('foundation-')) {
      setLocation(`/foundation-dialogue/${philosopherId.replace('foundation-', '')}`);
    } else if (philosopherId.startsWith('scientific-')) {
      setLocation(`/scientific-dialogue/${philosopherId.replace('scientific-', '')}`);
    } else if (philosopherId.startsWith('architecture-')) {
      setLocation(`/architecture-dialogue/${philosopherId.replace('architecture-', '')}`);
    } else if (philosopherId.startsWith('systemic-')) {
      setLocation(`/systemic-dialogue/${philosopherId.replace('systemic-', '')}`);
    } else if (philosopherId.startsWith('critical-')) {
      setLocation(`/critical-dialogue/${philosopherId.replace('critical-', '')}`);
    } else if (philosopherId.startsWith('uncertainty-')) {
      setLocation(`/uncertainty-dialogue/${philosopherId}`);
    } else {
      setLocation(`/dialogue/${philosopherId}`);
    }
  };

  const handleShareDialogue = (dialogue: SavedDialogue) => {
    const shareText = `Dialogue with ${dialogue.philosopherName}:\n\n` +
      dialogue.messages.map(msg =>
        `${msg.role === 'user' ? 'You' : dialogue.philosopherName}: ${msg.content}`
      ).join('\n\n');

    if (navigator.share) {
      navigator.share({
        title: `Dialogue with ${dialogue.philosopherName}`,
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
    }
  };

  const exportToDoc = (dialogue: SavedDialogue) => {
    const content = `DIALOGUE WITH ${dialogue.philosopherName.toUpperCase()}\n` +
      `Section: ${dialogue.section}\n` +
      `Date: ${dialogue.createdAt.toLocaleDateString()}\n\n` +
      dialogue.messages.map(msg =>
        `${msg.role === 'user' ? 'YOU' : dialogue.philosopherName.toUpperCase()}:\n${msg.content}\n\n`
      ).join('');

    const blob = new Blob([content], { type: 'text/plain' });
    saveAs(blob, `dialogue-${dialogue.philosopherName}-${dialogue.createdAt.toLocaleDateString()}.txt`);
  };

  const exportToPdf = (dialogue: SavedDialogue) => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = 20;

    // Title
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Dialogue with ${dialogue.philosopherName}`, margin, yPosition);
    yPosition += 10;

    // Metadata
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Section: ${dialogue.section}`, margin, yPosition);
    yPosition += 5;
    pdf.text(`Date: ${dialogue.createdAt.toLocaleDateString()}`, margin, yPosition);
    yPosition += 15;

    // Messages
    dialogue.messages.forEach((message) => {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      const speaker = message.role === 'user' ? 'YOU' : dialogue.philosopherName.toUpperCase();
      pdf.text(speaker + ':', margin, yPosition);
      yPosition += 7;

      pdf.setFont('helvetica', 'normal');
      const lines = pdf.splitTextToSize(message.content, maxWidth);
      lines.forEach((line: string) => {
        if (yPosition > pdf.internal.pageSize.getHeight() - 20) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(line, margin, yPosition);
        yPosition += 5;
      });
      yPosition += 10;
    });

    pdf.save(`dialogue-${dialogue.philosopherName}-${dialogue.createdAt.toLocaleDateString()}.pdf`);
  };

  // Philosophical analysis patterns
  const philosophicalPatterns = {
    ideas: [
      'consciousness', 'existence', 'reality', 'truth', 'knowledge', 'wisdom', 'enlightenment',
      'awareness', 'understanding', 'perception', 'experience', 'intuition', 'insight',
      'freedom', 'choice', 'determinism', 'fate', 'destiny', 'purpose', 'meaning',
      'identity', 'self', 'soul', 'mind', 'spirit', 'being', 'becoming', 'transformation'
    ],
    concepts: [
      'dialectic', 'phenomenology', 'existentialism', 'nihilism', 'absurdism', 'stoicism',
      'empiricism', 'rationalism', 'idealism', 'materialism', 'dualism', 'monism',
      'skepticism', 'pragmatism', 'utilitarianism', 'deontology', 'virtue ethics',
      'metaphysics', 'epistemology', 'ontology', 'ethics', 'aesthetics', 'logic'
    ],
    themes: [
      'suffering', 'happiness', 'justice', 'morality', 'good', 'evil', 'virtue', 'vice',
      'love', 'hate', 'fear', 'courage', 'hope', 'despair', 'faith', 'doubt',
      'life', 'death', 'time', 'space', 'infinity', 'eternity', 'change', 'permanence',
      'order', 'chaos', 'beauty', 'ugliness', 'power', 'weakness', 'authority', 'rebellion'
    ],
    methods: [
      'questioning', 'doubting', 'analyzing', 'synthesizing', 'deconstructing', 'contemplating',
      'meditating', 'reasoning', 'intuiting', 'observing', 'reflecting', 'introspecting',
      'dialoguing', 'debating', 'examining', 'investigating', 'exploring', 'discovering',
      'logical reasoning', 'critical thinking', 'systematic doubt', 'phenomenological reduction',
      'dialectical method', 'socratic method', 'hermeneutics', 'genealogy'
    ]
  };

  // Extract philosophical elements from text
  const extractPhilosophicalElements = (text: string) => {
    const lowerText = text.toLowerCase();
    const result = {
      ideas: [] as string[],
      concepts: [] as string[],
      themes: [] as string[],
      methods: [] as string[]
    };

    // Extract ideas
    philosophicalPatterns.ideas.forEach(idea => {
      if (lowerText.includes(idea)) {
        result.ideas.push(idea);
      }
    });

    // Extract concepts
    philosophicalPatterns.concepts.forEach(concept => {
      if (lowerText.includes(concept)) {
        result.concepts.push(concept);
      }
    });

    // Extract themes
    philosophicalPatterns.themes.forEach(theme => {
      if (lowerText.includes(theme)) {
        result.themes.push(theme);
      }
    });

    // Extract methods
    philosophicalPatterns.methods.forEach(method => {
      if (lowerText.includes(method) || lowerText.includes(method.replace(' ', ''))) {
        result.methods.push(method);
      }
    });

    // Also extract question-based philosophical inquiry
    if (lowerText.includes('what is') || lowerText.includes('why') || lowerText.includes('how')) {
      result.methods.push('philosophical inquiry');
    }

    if (lowerText.includes('think') || lowerText.includes('thought') || lowerText.includes('consider')) {
      result.methods.push('critical thinking');
    }

    return result;
  };

  // Generate philosopher influence connections for DotMap
  const generatePhilosopherInfluences = (): PhilosopherInfluence[] => {
    const philosopherMap = new Map<string, PhilosopherInfluence>();

    dialogues.forEach(dialogue => {
      const key = `${dialogue.philosopherName}-${dialogue.section}`;

      if (!philosopherMap.has(key)) {
        philosopherMap.set(key, {
          philosopher: dialogue.philosopherName,
          section: dialogue.section,
          ideas: [],
          concepts: [],
          themes: [],
          methods: [],
          connections: []
        });
      }

      const influence = philosopherMap.get(key)!;

      // Extract philosophical elements from all messages in the dialogue
      dialogue.messages.forEach(message => {
        const elements = extractPhilosophicalElements(message.content);
        influence.ideas.push(...elements.ideas);
        influence.concepts.push(...elements.concepts);
        influence.themes.push(...elements.themes);
        influence.methods.push(...elements.methods);
      });

      // Remove duplicates
      influence.ideas = Array.from(new Set(influence.ideas));
      influence.concepts = Array.from(new Set(influence.concepts));
      influence.themes = Array.from(new Set(influence.themes));
      influence.methods = Array.from(new Set(influence.methods));
    });

    // Calculate connections between philosophers
    const influences = Array.from(philosopherMap.values());
    influences.forEach(influence => {
      influences.forEach(other => {
        if (influence.philosopher !== other.philosopher) {
          const sharedIdeas = influence.ideas.filter(idea => other.ideas.includes(idea));
          const sharedConcepts = influence.concepts.filter(concept => other.concepts.includes(concept));
          const sharedThemes = influence.themes.filter(theme => other.themes.includes(theme));
          const sharedMethods = influence.methods.filter(method => other.methods.includes(method));

          const totalShared = sharedIdeas.length + sharedConcepts.length + sharedThemes.length + sharedMethods.length;

          if (totalShared > 0) {
            // Determine primary connection type
            let connectionType = 'General';
            if (sharedConcepts.length >= sharedIdeas.length && sharedConcepts.length >= sharedThemes.length && sharedConcepts.length >= sharedMethods.length) {
              connectionType = 'Conceptual';
            } else if (sharedIdeas.length >= sharedThemes.length && sharedIdeas.length >= sharedMethods.length) {
              connectionType = 'Ideological';
            } else if (sharedThemes.length >= sharedMethods.length) {
              connectionType = 'Thematic';
            } else if (sharedMethods.length > 0) {
              connectionType = 'Methodological';
            }

            influence.connections.push({
              philosopher: other.philosopher,
              sharedElements: {
                ideas: sharedIdeas,
                concepts: sharedConcepts,
                themes: sharedThemes,
                methods: sharedMethods
              },
              strength: totalShared,
              connectionType
            });
          }
        }
      });

      // Sort connections by strength
      influence.connections.sort((a, b) => b.strength - a.strength);
      influence.connections = influence.connections.slice(0, 4); // Top 4 connections
    });

    return influences;
  };

  const getSectionColor = (section: string) => {
    switch (section) {
      case 'Why': return 'cyan';
      case 'What': return 'blue';
      case 'How': return 'purple';
      case 'Dot': return 'green';
      default: return 'gray';
    }
  };

  // Main Library Selection
  if (currentSection === 'main') {
    return (
      <div className="min-h-screen cosmic-bg flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-center p-6 border-b border-cosmic-blue/30">
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-library">
            Library
          </h1>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-lg w-full space-y-6"
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-8 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => setCurrentSection('history')}
              data-testid="button-history"
            >
              <div className="flex items-center space-x-4 mb-4">
                <History className="w-8 h-8 text-cosmic-cyan" />
                <h2 className="text-2xl font-bold text-soft-white">History</h2>
              </div>
              <p className="text-cosmic-cyan text-center">
                View all your saved dialogues from Why, What, How, and Dot sections
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-8 backdrop-blur-sm cursor-pointer hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300"
              onClick={() => setCurrentSection('dotmap')}
              data-testid="button-dotmap"
            >
              <div className="flex items-center space-x-4 mb-4">
                <GitBranch className="w-8 h-8 text-cosmic-cyan" />
                <h2 className="text-2xl font-bold text-soft-white">DotMap</h2>
              </div>
              <p className="text-cosmic-cyan text-center">
                Explore how different philosophers influenced thoughts and cross-referenced topics
              </p>
            </motion.div>
          </motion.div>
        </main>
      </div>
    );
  }

  // History Section
  if (currentSection === 'history') {
    // Dialogue viewer
    if (selectedDialogue) {
      return (
        <div className="min-h-screen cosmic-bg flex flex-col">
          {/* Header */}
          <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="text-cosmic-cyan hover:text-cosmic-teal p-2"
              data-testid="button-back-to-history"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-cosmic-cyan" data-testid="title-dialogue-viewer">
                {selectedDialogue.philosopherName}
              </h2>
              <p className="text-sm text-cosmic-cyan/70">{selectedDialogue.section} Section</p>
            </div>
            <div className="w-8"></div>
          </header>

          {/* Messages */}
          <main className="flex-1 p-6 pb-40 overflow-y-auto">
            <div className="max-w-2xl mx-auto space-y-6">
              {selectedDialogue.messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <DialogueBubble>
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${message.role === 'user'
                        ? 'bg-gradient-to-br from-gray-600 to-gray-700'
                        : `bg-gradient-to-br from-${getSectionColor(selectedDialogue.section)}-500 to-${getSectionColor(selectedDialogue.section)}-600`
                        }`}>
                        <span className="text-white font-bold text-sm">
                          {message.role === 'user' ? 'Y' : selectedDialogue.philosopherName.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold mb-2 ${message.role === 'user' ? 'text-soft-white/70' : `text-${getSectionColor(selectedDialogue.section)}-500`
                          }`}>
                          {message.role === 'user' ? 'You' : selectedDialogue.philosopherName}
                        </h4>
                        <div className="text-soft-white/90 leading-relaxed space-y-4" data-testid={`message-${index}`}>
                          {message.content.split('\n\n').map((paragraph, pIndex) => (
                            <p key={pIndex} className="mb-3 last:mb-0">
                              {paragraph.split('\n').map((line, lIndex) => (
                                <span key={lIndex}>
                                  {line}
                                  {lIndex < paragraph.split('\n').length - 1 && <br />}
                                </span>
                              ))}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </DialogueBubble>
                </motion.div>
              ))}
            </div>
          </main>

          {/* Continue Dialogue Button - Fixed above bottom navigation */}
          <div
            className="fixed left-0 right-0 p-4 bg-gradient-to-t from-cosmic-black via-cosmic-black/95 to-transparent"
            style={{
              bottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))',
              paddingBottom: 'env(safe-area-inset-bottom, 0.5rem)'
            }}
          >
            <div className="max-w-2xl mx-auto">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleContinueDialogue(selectedDialogue)}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all duration-300 flex items-center justify-center space-x-3"
                data-testid="button-continue-dialogue"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Continue Dialogue</span>
              </motion.button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen cosmic-bg flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
            data-testid="button-back-to-library"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-history">
            History
          </h1>
          <div className="w-20"></div>
        </header>

        {/* History Content */}
        <main className="flex-1 p-6 pb-24">
          <div className="max-w-4xl mx-auto">
            {dialogues.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <DialogueBubble>
                  <p className="text-soft-white/70 text-center py-12" data-testid="text-history-placeholder">
                    Your philosophical dialogues will appear here as you interact with thinkers...
                  </p>
                </DialogueBubble>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {dialogues.map((dialogue, index) => (
                  <motion.div
                    key={dialogue.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 hover:border-cosmic-cyan/50 hover:bg-cosmic-blue/30 transition-all duration-300 cursor-pointer"
                    onClick={() => setSelectedDialogue(dialogue)}
                    data-testid={`dialogue-${dialogue.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3 flex-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center`} style={{
                          background: `linear-gradient(to bottom right, var(--${getSectionColor(dialogue.section)}-500), var(--${getSectionColor(dialogue.section)}-600))`
                        }}>
                          <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-cosmic-cyan">
                            {dialogue.philosopherName}
                          </h3>
                          <p className="text-sm text-cosmic-cyan/70">
                            {dialogue.section} Section • {dialogue.messages.length} messages
                          </p>
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-cosmic-cyan/70 hover:text-cosmic-cyan p-2"
                            data-testid={`dialogue-menu-${dialogue.id}`}
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="bg-cosmic-blue/90 border-cosmic-cyan/30 backdrop-blur-sm"
                        >
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareDialogue(dialogue);
                            }}
                            className="text-soft-white hover:text-cosmic-cyan focus:text-cosmic-cyan"
                            data-testid={`share-dialogue-${dialogue.id}`}
                          >
                            <Share className="w-4 h-4 mr-2" />
                            Share
                          </DropdownMenuItem>

                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="text-soft-white hover:text-cosmic-cyan focus:text-cosmic-cyan">
                              <FileDown className="w-4 h-4 mr-2" />
                              Export
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="bg-cosmic-blue/90 border-cosmic-cyan/30 backdrop-blur-sm">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  exportToDoc(dialogue);
                                }}
                                className="text-soft-white hover:text-cosmic-cyan focus:text-cosmic-cyan"
                                data-testid={`export-doc-${dialogue.id}`}
                              >
                                <FileText className="w-4 h-4 mr-2" />
                                Doc
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  exportToPdf(dialogue);
                                }}
                                className="text-soft-white hover:text-cosmic-cyan focus:text-cosmic-cyan"
                                data-testid={`export-pdf-${dialogue.id}`}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Pdf
                              </DropdownMenuItem>
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>

                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteDialogue(dialogue.id);
                            }}
                            className="text-red-400 hover:text-red-300 focus:text-red-300"
                            data-testid={`delete-dialogue-${dialogue.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="text-sm text-soft-white/70 mb-3">
                      Last message: {dialogue.messages.length > 0 &&
                        dialogue.messages[dialogue.messages.length - 1].content.substring(0, 100) +
                        (dialogue.messages[dialogue.messages.length - 1].content.length > 100 ? '...' : '')
                      }
                    </div>

                    <div className="text-xs text-cosmic-cyan/50">
                      Started: {dialogue.createdAt.toLocaleDateString()} at {dialogue.createdAt.toLocaleTimeString()}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // DotMap Section
  if (currentSection === 'dotmap') {
    const influences = generatePhilosopherInfluences();

    return (
      <div className="min-h-screen cosmic-bg flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
            data-testid="button-back-to-library"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-dotmap">
            DotMap
          </h1>
          <div className="w-20"></div>
        </header>

        {/* DotMap Content */}
        <main className="flex-1 p-6 pb-24">
          <div className="max-w-6xl mx-auto">
            {influences.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <DialogueBubble>
                  <p className="text-soft-white/70 text-center py-12" data-testid="text-dotmap-placeholder">
                    Philosopher influence connections will appear here based on your saved dialogues...
                  </p>
                </DialogueBubble>
              </motion.div>
            ) : (
              <div className="space-y-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="text-center mb-8"
                >
                  <h2 className="text-2xl font-bold text-cosmic-cyan mb-2">Philosophical Influence Network</h2>
                  <p className="text-soft-white/70">
                    Explore how different philosophers influenced thoughts and cross-referenced topics in your dialogues
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {influences.map((influence, index) => (
                    <motion.div
                      key={`${influence.philosopher}-${influence.section}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      className="bg-cosmic-blue/20 border border-cosmic-cyan/30 rounded-2xl p-6 backdrop-blur-sm"
                      data-testid={`influence-${influence.philosopher}`}
                    >
                      <div className="flex items-center space-x-3 mb-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center`} style={{
                          background: `linear-gradient(to bottom right, var(--${getSectionColor(influence.section)}-500), var(--${getSectionColor(influence.section)}-600))`
                        }}>
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-cosmic-cyan">
                            {influence.philosopher}
                          </h3>
                          <p className="text-sm text-cosmic-cyan/70">{influence.section} Section</p>
                        </div>
                      </div>

                      {influence.connections.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-soft-white/90">Connected to:</h4>
                          {influence.connections.map((connection, connIndex) => (
                            <div
                              key={connIndex}
                              className="bg-cosmic-blue/10 rounded-lg p-4 border border-cosmic-cyan/20"
                            >
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-medium text-cosmic-cyan">
                                  {connection.philosopher}
                                </span>
                                <div className="text-right">
                                  <span className="text-xs text-cosmic-cyan/70 block">
                                    {connection.connectionType}
                                  </span>
                                  <span className="text-xs text-cosmic-cyan/50">
                                    {connection.strength} elements
                                  </span>
                                </div>
                              </div>

                              {connection.sharedElements.ideas.length > 0 && (
                                <div className="mb-2">
                                  <span className="text-xs font-medium text-blue-400">Ideas: </span>
                                  <span className="text-xs text-soft-white/70">
                                    {connection.sharedElements.ideas.slice(0, 3).join(', ')}
                                    {connection.sharedElements.ideas.length > 3 && '...'}
                                  </span>
                                </div>
                              )}

                              {connection.sharedElements.concepts.length > 0 && (
                                <div className="mb-2">
                                  <span className="text-xs font-medium text-purple-400">Concepts: </span>
                                  <span className="text-xs text-soft-white/70">
                                    {connection.sharedElements.concepts.slice(0, 3).join(', ')}
                                    {connection.sharedElements.concepts.length > 3 && '...'}
                                  </span>
                                </div>
                              )}

                              {connection.sharedElements.themes.length > 0 && (
                                <div className="mb-2">
                                  <span className="text-xs font-medium text-green-400">Themes: </span>
                                  <span className="text-xs text-soft-white/70">
                                    {connection.sharedElements.themes.slice(0, 3).join(', ')}
                                    {connection.sharedElements.themes.length > 3 && '...'}
                                  </span>
                                </div>
                              )}

                              {connection.sharedElements.methods.length > 0 && (
                                <div>
                                  <span className="text-xs font-medium text-yellow-400">Methods: </span>
                                  <span className="text-xs text-soft-white/70">
                                    {connection.sharedElements.methods.slice(0, 3).join(', ')}
                                    {connection.sharedElements.methods.length > 3 && '...'}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {influence.connections.length === 0 && (
                        <p className="text-sm text-soft-white/50">
                          No connections found yet. Continue your philosophical journey to discover links!
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return null;
}