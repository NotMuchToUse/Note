import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import QuickNoteForm from '../components/quicknote/QuickNoteForm';
import NoteGrid from '../components/quicknote/NoteGrid';
import { useAppContext } from '../contexts/AppContext';
import { authenticatedFetch } from '../lib/api';
import AuthPrompt from '../components/AuthPrompt';

export interface Note {
  _id: string; // Changed from id: number to _id: string for MongoDB
  id: string; // Keep `id` for compatibility if needed, map from _id
  title: string;
  content: string;
  color: string;
  createdAt: string;
  isCompleted: boolean;
}

const NOTE_COLORS = [
  'bg-yellow-200', 'bg-blue-200', 'bg-green-200',
  'bg-pink-200', 'bg-purple-200', 'bg-red-200',
];

const QuickNotePage: React.FC = () => {
  const { t, user, token } = useAppContext();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newColor, setNewColor] = useState(NOTE_COLORS[0]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');

  const fetchNotes = useCallback(async () => {
    if (!token) {
        setIsLoading(false);
        return;
    };
    setIsLoading(true);
    setError(null);
    try {
        const fetchedNotes = await authenticatedFetch('/notes/quick', token);
        const processedNotes = fetchedNotes.map((n: any) => ({ ...n, id: n._id }));
        setNotes(processedNotes);
    } catch (err: any) {
        setError(err.message);
    } finally {
        setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      alert(t('noteValidation'));
      return;
    }
    if (!token) {
      alert("Please log in to create a note.");
      return;
    }

    try {
      const newNoteData = { title: newTitle, content: newContent, color: newColor };
      const createdNote = await authenticatedFetch('/notes/quick', token, {
        method: 'POST',
        body: JSON.stringify(newNoteData),
      });
      const processedNote = { ...createdNote, id: createdNote._id };
      setNotes([processedNote, ...notes]);
      setNewTitle('');
      setNewContent('');
      setNewColor(NOTE_COLORS[0]);
    } catch (err: any) {
      alert(`Error creating note: ${err.message}`);
    }
  };

  const handleStartEditing = (note: Note) => {
    if (note.isCompleted) return;
    setEditingId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  };

  const handleCancelEditing = () => {
    setEditingId(null);
    setEditingTitle('');
    setEditingContent('');
  };

  const handleSaveEditing = async () => {
    if (editingId === null || !token) return;
    try {
        const updatedData = { title: editingTitle, content: editingContent };
        const updatedNote = await authenticatedFetch(`/notes/quick/${editingId}`, token, {
            method: 'PUT',
            body: JSON.stringify(updatedData),
        });
        setNotes(notes.map(n => n.id === editingId ? { ...n, ...updatedNote, id: updatedNote._id } : n));
        handleCancelEditing();
    } catch (err: any) {
        alert(`Error saving note: ${err.message}`);
    }
  };
  
  const handleToggleComplete = async (id: string) => {
    const noteToToggle = notes.find(n => n.id === id);
    if (!noteToToggle || !token) return;
    try {
        const updatedData = { isCompleted: !noteToToggle.isCompleted };
        const updatedNote = await authenticatedFetch(`/notes/quick/${id}`, token, {
            method: 'PUT',
            body: JSON.stringify(updatedData)
        });
        setNotes(notes.map(n => n.id === id ? { ...n, ...updatedNote, id: updatedNote._id } : n));
    } catch(err: any) {
        alert(`Error updating note: ${err.message}`);
    }
  };
  
  const handleDeleteNote = async (id: string) => {
    if (window.confirm(t('deleteConfirm')) && token) {
        try {
            await authenticatedFetch(`/notes/quick/${id}`, token, { method: 'DELETE' });
            setNotes(notes.filter(note => note.id !== id));
            if (id === editingId) {
                handleCancelEditing();
            }
        } catch(err: any) {
             alert(`Error deleting note: ${err.message}`);
        }
    }
  };

  const renderContent = () => {
    if (!user) {
        return <div className="flex-1 flex items-center justify-center"><AuthPrompt /></div>;
    }
    return (
        <>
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
            {isLoading ? (
                    <div className="flex-1 flex items-center justify-center"><p>Loading notes...</p></div>
            ) : error ? (
                <div className="flex-1 flex items-center justify-center text-red-500"><p>{error}</p></div>
            ) : (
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
            )}
        </>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      <Navbar />
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {renderContent()}
      </div>
    </div>
  );
};

export default QuickNotePage;