import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";
import { MoreVertical, Share, Trash2, MessageCircle, ArrowLeft, Search } from "lucide-react";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import DialogueBubble from "@/components/dialogue-bubble";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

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

export default function Library() {
  const [selectedDialogue, setSelectedDialogue] = useState<SavedDialogue | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();
  const { goBack } = useNavigationHistory();

  // Load dialogues from both database and localStorage
  const { data: dbDialogues = [], isLoading } = useQuery({
    queryKey: ['/api/dialogues'],
    queryFn: async () => {
      const response = await fetch('/api/dialogues');
      if (!response.ok) {
        throw new Error('Failed to fetch dialogues');
      }
      return response.json();
    }
  });

  // Also get localStorage dialogues and merge them
  const [localDialogues, setLocalDialogues] = useState<SavedDialogue[]>([]);

  useEffect(() => {
    const savedDialogues = localStorage.getItem('philoSpace_dialogues');
    if (savedDialogues) {
      const parsedDialogues = JSON.parse(savedDialogues);
      setLocalDialogues(parsedDialogues.map((dialogue: any) => ({
        ...dialogue,
        createdAt: new Date(dialogue.createdAt),
        updatedAt: new Date(dialogue.updatedAt)
      })));
    }
  }, []);

  // Combine and deduplicate dialogues from both sources
  const dialogues = [...dbDialogues, ...localDialogues].reduce((acc: SavedDialogue[], dialogue) => {
    const existing = acc.find(d => d.id === dialogue.id);
    if (!existing) {
      acc.push({
        id: dialogue.id,
        philosopherName: dialogue.philosopherName || dialogue.philosopher,
        philosopherId: dialogue.philosopherId || dialogue.philosopher,
        section: dialogue.section || 'Other',
        messages: dialogue.messages || [],
        createdAt: new Date(dialogue.createdAt),
        updatedAt: new Date(dialogue.updatedAt)
      });
    }
    return acc;
  }, []).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  // Filter dialogues based on search query
  const filteredDialogues = dialogues.filter(dialogue => 
    dialogue.philosopherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dialogue.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dialogue.messages.some(message => 
      message.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const deleteDialogueMutation = useMutation({
    mutationFn: async (dialogueId: string) => {
      const response = await fetch(`/api/dialogues/${dialogueId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Failed to delete dialogue');
      }
      return response.json();
    },
    onSuccess: (_, dialogueId) => {
      // Update localStorage
      const savedDialogues = JSON.parse(localStorage.getItem('philoSpace_dialogues') || '[]');
      const updatedDialogues = savedDialogues.filter((d: any) => d.id !== dialogueId);
      localStorage.setItem('philoSpace_dialogues', JSON.stringify(updatedDialogues));
      setLocalDialogues(updatedDialogues);
      
      // Refresh database query
      queryClient.invalidateQueries({ queryKey: ['/api/dialogues'] });
    }
  });

  const handleDeleteDialogue = (dialogueId: string) => {
    deleteDialogueMutation.mutate(dialogueId);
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
      // You could add a toast notification here
    }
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

  // Dialogue viewer
  if (selectedDialogue) {
    return (
      <div className="min-h-screen cosmic-bg flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <Button
            variant="ghost"
            onClick={() => setSelectedDialogue(null)}
            className="text-gray-400 hover:text-cyan-500 p-2"
            data-testid="button-back-to-library"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-cyan-500" data-testid="title-dialogue-viewer">
              {selectedDialogue.philosopherName}
            </h2>
            <p className="text-sm text-gray-400">{selectedDialogue.section} Section</p>
          </div>
          <div className="w-8"></div>
        </header>

        {/* Messages */}
        <main className="flex-1 p-6 pb-24 overflow-y-auto">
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
                    <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center ${
                      message.role === 'user' 
                        ? 'bg-gradient-to-br from-gray-600 to-gray-700' 
                        : `bg-gradient-to-br from-${getSectionColor(selectedDialogue.section)}-500 to-${getSectionColor(selectedDialogue.section)}-600`
                    }`}>
                      <span className="text-white font-bold text-sm">
                        {message.role === 'user' ? 'Y' : selectedDialogue.philosopherName.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className={`font-semibold mb-2 ${
                        message.role === 'user' ? 'text-gray-300' : `text-${getSectionColor(selectedDialogue.section)}-500`
                      }`}>
                        {message.role === 'user' ? 'You' : selectedDialogue.philosopherName}
                      </h4>
                      <div className="text-gray-300 leading-relaxed space-y-4" data-testid={`message-${index}`}>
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
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      {/* Header */}
      <header className="text-center py-8 px-6">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-library">
          Wisdom Library
        </h2>
        <p className="text-gray-400 mb-6" data-testid="text-library-subtitle">
          Your saved dialogues from philosophical journeys
        </p>
        
        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dialogues by philosopher or content..."
              className="w-full bg-gray-800/40 border border-gray-700/50 rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:border-cyan-500 focus:outline-none transition-colors"
              data-testid="input-search-dialogues"
            />
          </div>
        </div>
      </header>

      {/* Dialogues List */}
      <main className="flex-1 p-6 pb-24">
        <div className="max-w-4xl mx-auto">
          {filteredDialogues.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <DialogueBubble>
                <p className="text-gray-300 text-center py-12" data-testid="text-library-placeholder">
                  {searchQuery ? 'No dialogues found matching your search...' : 'Your philosophical dialogues will appear here as you interact with thinkers...'}
                </p>
              </DialogueBubble>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {filteredDialogues.map((dialogue, index) => (
                <motion.div
                  key={dialogue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-gray-800/40 rounded-xl border border-gray-700/50 p-6 hover:border-cyan-500/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedDialogue(dialogue)}
                  data-testid={`dialogue-${dialogue.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className={`w-10 h-10 bg-gradient-to-br from-${getSectionColor(dialogue.section)}-500 to-${getSectionColor(dialogue.section)}-600 rounded-full flex items-center justify-center`}>
                        <MessageCircle className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-cyan-400">
                          {dialogue.philosopherName}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {dialogue.section} Section • {dialogue.messages.length} messages
                        </p>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-white p-2"
                          data-testid={`dialogue-menu-${dialogue.id}`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent 
                        align="end" 
                        className="bg-gray-800 border-gray-700"
                      >
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareDialogue(dialogue);
                          }}
                          className="text-gray-300 hover:text-white focus:text-white"
                          data-testid={`share-dialogue-${dialogue.id}`}
                        >
                          <Share className="w-4 h-4 mr-2" />
                          Share
                        </DropdownMenuItem>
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
                  
                  <div className="text-sm text-gray-400 mb-3">
                    Last message: {dialogue.messages.length > 0 && 
                      dialogue.messages[dialogue.messages.length - 1].content.substring(0, 100) + 
                      (dialogue.messages[dialogue.messages.length - 1].content.length > 100 ? '...' : '')
                    }
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Started: {dialogue.createdAt.toLocaleDateString()} at {dialogue.createdAt.toLocaleTimeString()}
                    {dialogue.updatedAt > dialogue.createdAt && (
                      <span className="ml-2">
                        • Last updated: {dialogue.updatedAt.toLocaleDateString()} at {dialogue.updatedAt.toLocaleTimeString()}
                      </span>
                    )}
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