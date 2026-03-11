import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MoreVertical, Edit, Share, Trash2, ArrowLeft, Save, Search, Type, Undo, Redo, Check } from "lucide-react";
import { useNavigationHistory } from "@/hooks/use-navigation-history";
import { useKeyboard } from "@/hooks/use-keyboard";
import DialogueBubble from "@/components/dialogue-bubble";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { PrivacyManager, SecurityManager } from "@/lib/privacy";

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
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { goBack } = useNavigationHistory();
  const { isVisible: isKeyboardVisible, keyboardHeight } = useKeyboard();
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  // Load notes from secure storage on component mount and remove duplicates
  useEffect(() => {
    const storage = PrivacyManager.getSecureStorage();
    const savedNotes = storage.getItem('philoSpace_notes');
    if (savedNotes) {
      const parsedNotes = JSON.parse(savedNotes);

      // Remove duplicate notes based on content
      const uniqueNotes = parsedNotes.filter((note: any, index: number, arr: any[]) =>
        arr.findIndex(n => n.content.trim() === note.content.trim()) === index
      );

      const formattedNotes = uniqueNotes.map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt)
      }));

      setNotes(formattedNotes);

      // Save cleaned notes back to secure storage if duplicates were found
      if (uniqueNotes.length !== parsedNotes.length) {
        const storage = PrivacyManager.getSecureStorage();
        storage.setItem('philoSpace_notes', JSON.stringify(uniqueNotes));
      }
    }
  }, []);

  // Keyboard shortcut for saving
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's' && isWriting) {
        e.preventDefault();
        handleSaveNote();
      }
    };

    if (isWriting) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isWriting, noteContent, noteTitle, currentNote]);

  // Scroll textarea into view when keyboard becomes visible
  useEffect(() => {
    if (isKeyboardVisible && isWriting && textareaRef.current) {
      // Small delay to allow keyboard animation to complete
      const timer = setTimeout(() => {
        textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isKeyboardVisible, isWriting]);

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
      const storage = PrivacyManager.getSecureStorage(); storage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
      setCurrentNote({ ...currentNote, content: noteContent, title, updatedAt: now });
      setSaveMessage("Note updated successfully!");
    } else {
      // Create new note - check for duplicates by content
      const isDuplicate = notes.some(note => note.content.trim() === noteContent.trim());
      if (isDuplicate) {
        setSaveMessage("This note already exists!");
        return;
      }

      const newNote: Note = {
        id: Date.now().toString(),
        content: noteContent,
        title,
        createdAt: now,
        updatedAt: now
      };
      const updatedNotes = [newNote, ...notes];
      setNotes(updatedNotes);
      const storage = PrivacyManager.getSecureStorage(); storage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
      setCurrentNote(newNote);
      setSaveMessage("Note saved successfully!");
    }

    // Clear save message after 3 seconds
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleCloseEditor = () => {
    setIsWriting(false);
    setCurrentNote(null);
    setNoteContent("");
    setNoteTitle("");
    // Don't use navigation history for closing editor as it's an internal state change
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
    const storage = PrivacyManager.getSecureStorage(); storage.setItem('philoSpace_notes', JSON.stringify(updatedNotes));
  };

  const handleShareNote = (note: Note) => {
    if (navigator.share) {
      navigator.share({
        title: note.title,
        text: note.content,
      });
    } else {
      navigator.clipboard.writeText(note.content);
      setSaveMessage("Note copied to clipboard!");
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  // Text formatting functions
  const handleFormatText = () => {
    // Toggle basic formatting - bold for selected text
    const textarea = document.querySelector('[data-testid="input-note-content"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = noteContent.substring(start, end);

      if (selectedText) {
        const beforeText = noteContent.substring(0, start);
        const afterText = noteContent.substring(end);
        const formattedText = `**${selectedText}**`;

        setNoteContent(beforeText + formattedText + afterText);
      }
    }
  };

  // Undo/Redo state management
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);

  const handleUndo = () => {
    if (undoStack.length > 0) {
      const previousContent = undoStack[undoStack.length - 1];
      setRedoStack([...redoStack, noteContent]);
      setUndoStack(undoStack.slice(0, -1));
      setNoteContent(previousContent);
    }
  };

  const handleRedo = () => {
    if (redoStack.length > 0) {
      const nextContent = redoStack[redoStack.length - 1];
      setUndoStack([...undoStack, noteContent]);
      setRedoStack(redoStack.slice(0, -1));
      setNoteContent(nextContent);
    }
  };

  // Track content changes for undo/redo
  const handleContentChange = (newContent: string) => {
    // Add current content to undo stack before changing
    if (newContent !== noteContent && noteContent !== '') {
      setUndoStack(prev => [...prev, noteContent]);
      setRedoStack([]); // Clear redo stack when new change is made
    }
    setNoteContent(newContent);
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Full-page note editor
  if (isWriting) {
    const formatTimestamp = (date: Date) => {
      const now = new Date();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${month}-${day} ${hours}:${minutes}`;
    };

    return (
      <div className="editor-page-container">
        {/* Minimal Header */}
        <header className="editor-header">
          <Button
            variant="ghost"
            onClick={handleCloseEditor}
            className="text-gray-400 hover:text-cyan-500 p-2"
            data-testid="button-close-editor"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>

          <div className="text-center">
            {currentNote && (
              <p className="text-sm text-gray-400" data-testid="text-edit-timestamp">
                Edited: {formatTimestamp(currentNote.updatedAt)}
              </p>
            )}
          </div>

          <div className="w-10"></div>
        </header>

        {/* Editor Content - Uses editor-content class for proper scrolling and safe areas */}
        <main className="editor-content">
          <div className="h-full max-w-4xl mx-auto flex flex-col space-y-4">
            {/* Title input */}
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Title"
              className="w-full bg-transparent border-none text-xl font-medium text-white placeholder:text-gray-500 focus:outline-none py-2 flex-shrink-0"
              data-testid="input-note-title"
            />

            {/* Content textarea */}
            <div className="flex-1 min-h-0">
              <Textarea
                ref={textareaRef}
                value={noteContent}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Write your thoughts..."
                className="w-full h-full bg-transparent border-none text-white placeholder:text-gray-500 text-base leading-relaxed resize-none focus:outline-none p-0"
                data-testid="input-note-content"
                style={{
                  minHeight: 'calc(100vh - 200px)'
                }}
              />
            </div>
          </div>
        </main>

        {/* Bottom Toolbar - Uses editor-footer class for proper positioning */}
        <footer className="editor-footer">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                onClick={handleFormatText}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-cyan-500 p-2"
                data-testid="button-format-text"
              >
                <Type className="w-5 h-5" />
              </Button>
              <Button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-cyan-500 disabled:opacity-30 disabled:cursor-not-allowed p-2"
                data-testid="button-undo"
              >
                <Undo className="w-5 h-5" />
              </Button>
              <Button
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-cyan-500 disabled:opacity-30 disabled:cursor-not-allowed p-2"
                data-testid="button-redo"
              >
                <Redo className="w-5 h-5" />
              </Button>
            </div>

            <Button
              onClick={handleSaveNote}
              disabled={!noteContent.trim()}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-cyan-500 disabled:opacity-30 disabled:cursor-not-allowed p-2"
              data-testid="button-save-note"
            >
              <Check className="w-5 h-5" />
            </Button>
          </div>

          {/* Save status message */}
          {saveMessage && (
            <div className="text-center mt-2">
              <div className="text-green-400 text-sm font-medium">
                {saveMessage}
              </div>
            </div>
          )}
        </footer>
      </div>
    );
  }

  return (
    <div className="page-container flex flex-col">
      {/* Header */}
      <header className="text-center py-8 px-6">
        <h2 className="text-2xl font-semibold text-cyan-500 mb-2" data-testid="title-journal">
          Your Philosophical Journal
        </h2>
        <p className="text-gray-400 mb-6" data-testid="text-journal-subtitle">
          Record your insights and reflections
        </p>

        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your notes..."
              className="w-full bg-gray-800/40 border border-gray-700/50 rounded-lg pl-10 pr-4 py-3 text-white placeholder:text-gray-400 focus:border-cyan-500 focus:outline-none transition-colors"
              data-testid="input-search-notes"
            />
          </div>
        </div>
      </header>

      {/* Notes List */}
      <main className="flex-1 p-6 pb-32">
        <div className="max-w-4xl mx-auto">
          {filteredNotes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <DialogueBubble>
                <p className="text-gray-300 text-center py-12" data-testid="text-journal-placeholder">
                  {searchQuery ? 'No notes found matching your search...' : 'Your philosophical journey entries will appear here...'}
                </p>
              </DialogueBubble>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {filteredNotes.map((note, index) => (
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