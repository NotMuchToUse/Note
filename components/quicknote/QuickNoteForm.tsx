import React from 'react';
import { useAppContext } from '../../contexts/AppContext';

interface QuickNoteFormProps {
    newTitle: string;
    setNewTitle: (title: string) => void;
    newContent: string;
    setNewContent: (content: string) => void;
    newColor: string;
    setNewColor: (color: string) => void;
    handleCreateNote: (e: React.FormEvent) => void;
    NOTE_COLORS: string[];
}

const QuickNoteForm: React.FC<QuickNoteFormProps> = ({
    newTitle, setNewTitle, newContent, setNewContent, newColor, setNewColor, handleCreateNote, NOTE_COLORS
}) => {
    const { t } = useAppContext();
    return (
        <aside className="w-full lg:w-1/3 lg:max-w-md flex-shrink-0 bg-white dark:bg-gray-800 p-6 lg:p-8 shadow-lg z-10 lg:overflow-y-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">{t('quickNoteNewNote')}</h1>
                <p className="text-md text-gray-500 dark:text-gray-400 mt-1">{t('quickNoteNewNoteSubtitle')}</p>
            </header>
            <form onSubmit={handleCreateNote}>
                <div className="mb-4">
                    <label htmlFor="new-title" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">{t('quickNoteTitle')}</label>
                    <input
                        id="new-title"
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder={t('quickNoteTitle')}
                        className="shadow-sm appearance-none border dark:border-gray-600 rounded w-full py-2 px-3 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                    />
                </div>
                <div className="mb-4">
                    <label htmlFor="new-content" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">{t('quickNoteContent')}</label>
                    <textarea
                        id="new-content"
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        placeholder={t('quickNoteContentPlaceholder')}
                        rows={5}
                        maxLength={500}
                        className="shadow-sm appearance-none border dark:border-gray-600 rounded w-full py-2 px-3 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                    ></textarea>
                    <p className="text-right text-xs text-gray-500 dark:text-gray-400 mt-1">{newContent.length}/500</p>
                </div>
                <fieldset className="mb-6">
                    <legend className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">{t('quickNoteColor')}</legend>
                    <div className="flex space-x-2">
                        {NOTE_COLORS.map((bgColor) => (
                            <button
                                type="button"
                                key={bgColor}
                                onClick={() => setNewColor(bgColor)}
                                className={`w-8 h-8 rounded-full ${bgColor} border-2 transition-all duration-200 ${newColor === bgColor ? 'border-indigo-600 ring-2 ring-offset-1 ring-indigo-500' : 'border-transparent'}`}
                                aria-label={`Select color ${bgColor.split('-')[1]}`}
                            ></button>
                        ))}
                    </div>
                </fieldset>
                <div className="flex items-center justify-end">
                    <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors"
                    >
                        {t('quickNoteAdd')}
                    </button>
                </div>
            </form>
        </aside>
    );
};

export default QuickNoteForm;