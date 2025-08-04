import React from 'react';
import { useAppContext } from '../contexts/AppContext';
import { SunIcon, MoonIcon } from './tasknote/Icons';

const ThemeSwitcher: React.FC = () => {
    const { theme, setTheme } = useAppContext();

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors active:scale-95"
            aria-label="Toggle theme"
        >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>
    );
};

export default ThemeSwitcher;