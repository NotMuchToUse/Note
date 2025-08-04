import React from 'react';
import { useAppContext } from '../contexts/AppContext';

const LanguageSwitcher: React.FC = () => {
    const { lang, setLang } = useAppContext();

    const toggleLang = () => {
        setLang(lang === 'en' ? 'vi' : 'en');
    };

    return (
        <button
            onClick={toggleLang}
            className="p-2 w-10 h-10 flex items-center justify-center font-semibold text-sm rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors active:scale-95"
            aria-label="Toggle language"
        >
            {lang.toUpperCase()}
        </button>
    );
};

export default LanguageSwitcher;