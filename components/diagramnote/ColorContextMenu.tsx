import React, { useRef, useEffect } from 'react';
import { diagramColorThemes } from '../../lib/color-helpers';
import { useAppContext } from '../../contexts/AppContext';

interface ColorContextMenuProps {
    x: number;
    y: number;
    onSelect: (colorName: string) => void;
    onClose: () => void;
    recentColors: string[];
}

const ColorContextMenu: React.FC<ColorContextMenuProps> = ({ x, y, onSelect, onClose, recentColors }) => {
    const { t } = useAppContext();
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const handleSelect = (colorName: string) => {
        onSelect(colorName);
        onClose();
    };

    return (
        <div
            ref={menuRef}
            className="absolute z-50 bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-2.5 border border-gray-200 dark:border-gray-700 flex flex-col gap-3"
            style={{ 
                top: y, 
                left: x,
                // Adjust position if it overflows the viewport
                transform: `translate(${window.innerWidth - x < 200 ? '-100%' : '0'}, ${window.innerHeight - y < 250 ? '-100%' : '0'})`
            }}
            onContextMenu={(e) => e.preventDefault()} // Prevent chaining context menus
        >
            {recentColors && recentColors.length > 0 && (
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1 mb-1.5">{t('recentColors')}</h4>
                    <div className="grid grid-cols-6 gap-2">
                        {recentColors.map(name => {
                            const color = diagramColorThemes[name];
                            if (!color) return null;
                            return (
                                <button
                                    key={`recent-${name}`}
                                    onClick={() => handleSelect(name)}
                                    className="w-7 h-7 rounded-md hover:ring-2 ring-offset-2 dark:ring-offset-gray-800 ring-indigo-500 transition-all"
                                    style={{ backgroundColor: color.background }}
                                    title={name.charAt(0).toUpperCase() + name.slice(1)}
                                />
                            )
                        })}
                    </div>
                </div>
            )}
             <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1 mb-1.5">{t('themeColors')}</h4>
                <div className="grid grid-cols-6 gap-2">
                    <button
                        onClick={() => handleSelect('default')}
                        className="w-7 h-7 rounded-md flex items-center justify-center bg-gray-200 dark:bg-gray-600 hover:ring-2 ring-offset-2 dark:ring-offset-gray-800 ring-indigo-500 transition-all"
                        title="Default"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                    {Object.entries(diagramColorThemes).map(([name, { background }]) => (
                        <button
                            key={name}
                            onClick={() => handleSelect(name)}
                            className="w-7 h-7 rounded-md hover:ring-2 ring-offset-2 dark:ring-offset-gray-800 ring-indigo-500 transition-all"
                            style={{ backgroundColor: background }}
                            title={name.charAt(0).toUpperCase() + name.slice(1)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ColorContextMenu;
