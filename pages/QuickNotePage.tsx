import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import QuickNoteForm from '../components/quicknote/QuickNoteForm';
import NoteGrid from '../components/quicknote/NoteGrid';
import { useAppContext } from '../contexts/AppContext';

// Note type definition
export interface Note {
  id: number;
  title: string;
  content: string;
  color: string;
  createdAt: string; // ISO Date String
  isCompleted: boolean;
}

// Pre-defined colors for notes
const NOTE_COLORS = [
  'bg-yellow-200',
  'bg-blue-200',
  'bg-green-200',
  'bg-pink-200',
  'bg-purple-200',
  'bg-red-200',
];

const QuickNotePage: React.FC = () => {
  const { t } = useAppContext();
  const [notes, setNotes] = useState<Note[]>([]);
  // State for the creation form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newColor, setNewColor] = useState(NOTE_COLORS[0]);

  // State for in-place editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');

  // Load notes from localStorage on component mount.
  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem('quickNotes');
      if (savedNotes) {
        const parsedNotes: Note[] = JSON.parse(savedNotes);
        const migratedNotes = parsedNotes.map(note => ({
          ...note,
          createdAt: note.createdAt || new Date().toISOString(),
          isCompleted: note.isCompleted || false,
        })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        setNotes(migratedNotes);
      }
    } catch (error) {
      console.error("Could not load notes from localStorage", error);
      setNotes([]);
    }
  }, []);

  // Save notes to localStorage whenever the notes list changes.
  useEffect(() => {
    localStorage.setItem('quickNotes', JSON.stringify(notes));
  }, [notes]);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      alert(t('noteValidation'));
      return;
    }

    const newNote: Note = {
      id: Date.now(),
      title: newTitle,
      content: newContent,
      color: newColor,
      createdAt: new Date().toISOString(),
      isCompleted: false,
    };
    
    setNotes([newNote, ...notes]);

    // Reset form
    setNewTitle('');
    setNewContent('');
    setNewColor(NOTE_COLORS[0]);
  };

  const handleStartEditing = (note: Note) => {
    if (note.isCompleted) return; // Prevent editing completed notes
    setEditingId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  };

  const handleCancelEditing = () => {
    setEditingId(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleSaveEditing = () => {
    if (editingId === null) return;
    setNotes(notes.map(n =>
      n.id === editingId ? { ...n, title: editingTitle, content: editingContent } : n
    ));
    handleCancelEditing();
  };
  
  const handleToggleComplete = (id: number) => {
    setNotes(notes.map(n =>
      n.id === id ? { ...n, isCompleted: !n.isCompleted } : n
    ));
  };
  
  const handleDeleteNote = (id: number) => {
    if (window.confirm(t('deleteConfirm'))) {
      setNotes(notes.filter(note => note.id !== id));
      if (id === editingId) {
        handleCancelEditing();
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <QuickNoteForm
            newTitle={newTitle}
            setNewTitle={setNewTitle}
            newContent={newContent}
            setNewContent={setNewContent}
            newColor={newColor}
            setNewColor={setNewColor}
            handleCreateNote={handleCreateNote}
            NOTE_COLORS={NOTE_COLORS}
        />
        <NoteGrid
            notes={notes}
            editingId={editingId}
            editingTitle={editingTitle}
            setEditingTitle={setEditingTitle}
            editingContent={editingContent}
            setEditingContent={setEditingContent}
            handleStartEditing={handleStartEditing}
            handleCancelEditing={handleCancelEditing}
            handleSaveEditing={handleSaveEditing}
            handleToggleComplete={handleToggleComplete}
            handleDeleteNote={handleDeleteNote}
        />
      </div>
    </div>
  );
};

export default QuickNotePage;