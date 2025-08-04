import React, { useRef, useEffect } from 'react';
import { Note } from '../../pages/QuickNotePage';
import { useAppContext } from '../../contexts/AppContext';

interface NoteCardProps {
    note: Note;
    editingId: number | null;
    editingTitle: string;
    setEditingTitle: (title: string) => void;
    editingContent: string;
    setEditingContent: (content: string) => void;
    handleStartEditing: (note: Note) => void;
    handleCancelEditing: () => void;
    handleSaveEditing: () => void;
    handleToggleComplete: (id: number) => void;
    handleDeleteNote: (id: number) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({
    note,
    editingId,
    editingTitle,
    setEditingTitle,
    editingContent,
    setEditingContent,
    handleStartEditing,
    handleCancelEditing,
    handleSaveEditing,
    handleToggleComplete,
    handleDeleteNote
}) => {
    const { t } = useAppContext();
    const editTextAreaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (editingId === note.id && editTextAreaRef.current) {
            editTextAreaRef.current.style.height = 'auto';
            editTextAreaRef.current.style.height = `${editTextAreaRef.current.scrollHeight}px`;
        }
    }, [editingId, editingContent, note.id]);

    return (
        <div className={`rounded-lg shadow-md flex flex-col ${note.color} break-words transition-shadow hover:shadow-xl ${note.isCompleted ? 'opacity-60' : ''}`}>
            {editingId === note.id ? (
                // EDITING VIEW
                <div className="p-5 flex flex-col h-full">
                    <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="font-bold text-xl text-center mb-2 p-1 bg-transparent border-b-2 border-gray-500/50 focus:outline-none focus:border-indigo-600 text-gray-800"
                        autoFocus
                    />
                    <textarea
                        ref={editTextAreaRef}
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        maxLength={500}
                        className="flex-grow text-gray-700 text-base whitespace-pre-wrap bg-transparent w-full resize-none focus:outline-none p-1 my-2"
                    />
                    <p className="text-right text-xs text-gray-600/80 mt-1">{editingContent.length}/500</p>
                    <div className="flex justify-end items-center mt-4 pt-4 border-t border-black/10">
                        <button onClick={handleCancelEditing} className="font-semibold text-gray-600 hover:text-gray-800 px-3 py-1 rounded-md transition-colors">{t('noteCardCancel')}</button>
                        <button onClick={handleSaveEditing} className="font-semibold bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-1 rounded-md transition-colors ml-2">{t('noteCardSave')}</button>
                    </div>
                </div>
            ) : (
                // DISPLAY VIEW
                <div className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-black/60 font-medium pt-1">
                            {new Date(note.createdAt).toLocaleString(t('locale'), { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button onClick={() => handleToggleComplete(note.id)} className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${note.isCompleted ? 'bg-indigo-500 border-indigo-500' : 'bg-transparent border-gray-500/50 hover:border-indigo-500'}`} aria-label={t('noteCardComplete')}>
                            {note.isCompleted && <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </button>
                    </div>
                    <div
                        className={`flex-grow my-2 ${!note.isCompleted ? 'cursor-pointer' : 'cursor-default'}`}
                        onClick={!note.isCompleted ? () => handleStartEditing(note) : undefined}
                    >
                        <h3 className={`font-bold text-xl mb-2 text-gray-800 text-center ${note.isCompleted ? 'line-through' : ''}`}>{note.title}</h3>
                        <p className={`text-gray-700 text-base whitespace-pre-wrap ${note.isCompleted ? 'line-through' : ''}`}>{note.content}</p>
                    </div>
                    <div className="flex justify-end items-center mt-4 pt-4 border-t border-black/10">
                        <button
                            onClick={!note.isCompleted ? () => handleStartEditing(note) : undefined}
                            className={`p-2 rounded-full transition-colors ${note.isCompleted ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-black/10 text-gray-700'}`}
                            aria-label={t('noteCardEdit')}
                            disabled={note.isCompleted}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                        </button>
                        <button onClick={() => handleDeleteNote(note.id)} className="p-2 rounded-full hover:bg-black/10 transition-colors ml-2" aria-label={t('noteCardDelete')}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NoteCard;