import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MoreVertical, Edit, Share, Trash2, ArrowLeft } from "lucide-react";
import DialogueBubble from "@/components/dialogue-bubble";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface Note {
  id: string;
  content: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function Journal() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");

  // Load notes from localStorage on component mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('philoSpace_notes');
    if (savedNotes) {
      const parsedNotes = JSON.parse(savedNotes);
      setNotes(parsedNotes.map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt)
      })));
    }
  }, []);

  // Auto-save functionality - debounced to prevent duplicates
  useEffect(() => {
    if (noteContent.trim() && isWriting && !currentNote) {
      const saveTimeout = setTimeout(() => {
        handleSaveNote();
      }, 3000); // Auto-save after 3 seconds of inactivity for new notes only

      return () => clearTimeout(saveTimeout);
    }
  }, [noteContent]);

  const generateNoteTitle = (content: string): string => {
    const firstLine = content.split('\n')[0].trim();
    if (firstLine.length > 50) {
      return firstLine.substring(0, 50) + "...";
    }
    return firstLine || "Untitled Note";
  };

  const handleNewNote = () => {
    setCurrentNote(null);
    setNoteContent("");
    setNoteTitle("");
    setIsWriting(true);
  };

  const handleSaveNote = () => {
    if (!noteContent.trim()) return;

    const now = new Date();
    const title = noteTitle || generateNoteTitle(noteContent);
    
    if (currentNote) {
      // Update existing note
      const updatedNotes = notes.map(note => 
        note.id === currentNote.id 
          ? { ...note, content: noteContent, title, updatedAt: now }
          : note
      );
      setNotes(updatedNotes);
      localStorage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
    } else {
      // Create new note
      const newNote: Note = {
        id: Date.now().toString(),
        content: noteContent,
        title,
        createdAt: now,
        updatedAt: now
      };
      const updatedNotes = [newNote, ...notes];
      setNotes(updatedNotes);
      localStorage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
    }
  };

  const handleCloseEditor = () => {
    if (noteContent.trim()) {
      handleSaveNote();
    }
    setIsWriting(false);
    setCurrentNote(null);
    setNoteContent("");
    setNoteTitle("");
  };

  const handleEditNote = (note: Note) => {
    setCurrentNote(note);
    setNoteContent(note.content);
    setNoteTitle(note.title);
    setIsWriting(true);
  };

  const handleDeleteNote = (noteId: string) => {
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    localStorage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
  };

  const handleShareNote = (note: Note) => {
    if (navigator.share) {
      navigator.share({
        title: note.title,
        text: note.content,
      });
    } else {
      navigator.clipboard.writeText(note.content);
      // You could add a toast notification here
    }
  };

  // Full-page note editor
  if (isWriting) {
    return (
      <div className="min-h-screen cosmic-bg flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800">
          <Button
            variant="ghost"
            onClick={handleCloseEditor}
            className="text-gray-400 hover:text-cyan-500 p-2"
            data-testid="button-close-editor"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h2 className="text-lg font-semibold text-cyan-500" data-testid="title-note-editor">
            {currentNote ? 'Edit Note' : 'New Note'}
          </h2>
          <div className="w-8"></div>
        </header>

        {/* Editor */}
        <main className="flex-1 p-6 pb-24">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Title input */}
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title (optional)"
              className="w-full bg-transparent border-b border-gray-700 text-xl font-semibold text-white placeholder:text-gray-500 focus:border-cyan-500 focus:outline-none py-3"
              data-testid="input-note-title"
            />

            {/* Content textarea */}
            <Textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your philosophical speculation, insights, or notes here..."
              className="min-h-[500px] bg-transparent border-gray-700 text-white placeholder:text-gray-400 text-lg leading-relaxed resize-none focus:border-cyan-500"
              data-testid="input-note-content"
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      {/* Header */}
      <header className="text-center py-8 px-6">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-journal">
          Your Philosophical Journal
        </h2>
        <p className="text-gray-400" data-testid="text-journal-subtitle">
          Record your insights and reflections
        </p>
      </header>

      {/* Notes List */}
      <main className="flex-1 p-6 pb-32">
        <div className="max-w-4xl mx-auto">
          {notes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <DialogueBubble>
                <p className="text-gray-300 text-center py-12" data-testid="text-journal-placeholder">
                  Your philosophical journey entries will appear here...
                </p>
              </DialogueBubble>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {notes.map((note, index) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-gray-800/40 rounded-xl border border-gray-700/50 p-6 hover:border-cyan-500/30 transition-colors"
                  data-testid={`note-${note.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-cyan-400 flex-1">
                      {note.title}
                    </h3>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-white p-2"
                          data-testid={`note-menu-${note.id}`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent 
                        align="end" 
                        className="bg-gray-800 border-gray-700"
                      >
                        <DropdownMenuItem 
                          onClick={() => handleEditNote(note)}
                          className="text-gray-300 hover:text-white focus:text-white"
                          data-testid={`edit-note-${note.id}`}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleShareNote(note)}
                          className="text-gray-300 hover:text-white focus:text-white"
                          data-testid={`share-note-${note.id}`}
                        >
                          <Share className="w-4 h-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteNote(note.id)}
                          className="text-red-400 hover:text-red-300 focus:text-red-300"
                          data-testid={`delete-note-${note.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <p className="text-gray-300 leading-relaxed mb-3 line-clamp-3">
                    {note.content}
                  </p>
                  
                  <div className="text-xs text-gray-500">
                    Created: {note.createdAt.toLocaleDateString()} at {note.createdAt.toLocaleTimeString()}
                    {note.updatedAt > note.createdAt && (
                      <span className="ml-2">
                        • Updated: {note.updatedAt.toLocaleDateString()} at {note.updatedAt.toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating Add Button - Above Navigation */}
      <div className="fixed bottom-20 right-6 z-40">
        <Button
          onClick={handleNewNote}
          className="w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
          data-testid="button-add-note"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}