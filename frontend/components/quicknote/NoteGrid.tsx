import React from 'react';
import NoteCard from './NoteCard';
import { Note } from '../../pages/QuickNotePage';
import { useAppContext } from '../../contexts/AppContext';

interface NoteGridProps {
    notes: Note[];
    editingId: string | null;
    editingTitle: string;
    setEditingTitle: (title: string) => void;
    editingContent: string;
    setEditingContent: (content: string) => void;
    handleStartEditing: (note: Note) => void;
    handleCancelEditing: () => void;
    handleSaveEditing: () => void;
    handleToggleComplete: (id: string) => void;
    handleDeleteNote: (id: string) => void;
}

const NoteGrid: React.FC<NoteGridProps> = (props) => {
    const { t } = useAppContext();
    return (
        <main className="flex-1 p-6 lg:p-8 lg:overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                {props.notes.length > 0 ? (
                    props.notes.map((note) => (
                        <NoteCard key={note.id} note={note} {...props} />
                    ))
                ) : (
                    <div className="col-span-full text-center py-20 bg-gray-50/80 dark:bg-gray-800/80 rounded-lg">
                        <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-200">{t('quickNoteNoNotes')}</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">{t('quickNoteNoNotesDesc')}</p>
                    </div>
                )}
            </div>
        </main>
    );
};

export default NoteGrid;