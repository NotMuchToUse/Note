import React from 'react';
import { useAppContext } from '../../contexts/AppContext';

interface FloatingToolbarProps {
    onFormat: (command: string, value?: string) => void;
    recentColors: string[];
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ onFormat, recentColors }) => {
    const { t } = useAppContext();
    const handleMouseDown = (e: React.MouseEvent) => e.preventDefault();
    const fontSizes = ["12px", "14px", "16px", "20px", "24px"];
    const themeColors = [
        '#000000', '#EF4444', '#F97316', '#EAB308',
        '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6',
        '#EC4899', '#78716C', '#64748B', '#FFFFFF'
    ];

    const TooltipButton = ({ children, title, onClick }: { children: React.ReactNode, title: string, onClick: () => void }) => (
        <button
            onClick={onClick}
            onMouseDown={handleMouseDown}
            className="p-2 w-full text-left rounded hover:bg-gray-700 flex items-center space-x-2"
            title={title}
        >
            {children}
        </button>
    );

    const ColorButton = ({ color, onSelect }: { color: string, onSelect: (color: string) => void }) => (
        <button
            onMouseDown={(e) => { e.preventDefault(); onSelect(color); }}
            className="w-6 h-6 rounded-full border border-gray-500 hover:scale-110 transition-transform"
            style={{ backgroundColor: color }}
            title={color}
        />
    );

    return (
        <div className="bg-gray-800 text-white rounded-md shadow-lg p-1 flex flex-col space-y-1 w-48" onMouseDown={handleMouseDown}>
            <TooltipButton onClick={() => onFormat('bold')} title="Bold"><><span className="font-bold w-5 text-center">B</span><span>Bold</span></></TooltipButton>
            <TooltipButton onClick={() => onFormat('italic')} title="Italic"><><span className="font-serif italic w-5 text-center">I</span><span>Italic</span></></TooltipButton>
            <TooltipButton onClick={() => onFormat('underline')} title="Underline"><><span className="underline w-5 text-center">U</span><span>Underline</span></></TooltipButton>

            {/* Change Case Selector */}
            <div className="relative group">
                <button onMouseDown={handleMouseDown} className="p-2 w-full text-left rounded hover:bg-gray-700 flex items-center space-x-2">
                    <span className="w-5 text-center font-bold">Aa</span><span>{t('caseChange')}</span>
                </button>
                <div className="absolute left-full top-0 ml-1 bg-gray-700 rounded-md p-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto z-10 w-48">
                    <button onClick={() => onFormat('transform', 'uppercase')} className="block w-full text-left px-3 py-1 hover:bg-gray-600 rounded whitespace-nowrap">{t('caseUppercase')}</button>
                    <button onClick={() => onFormat('transform', 'sentencecase')} className="block w-full text-left px-3 py-1 hover:bg-gray-600 rounded whitespace-nowrap">{t('caseSentence')}</button>
                    <button onClick={() => onFormat('transform', 'lowercase')} className="block w-full text-left px-3 py-1 hover:bg-gray-600 rounded whitespace-nowrap">{t('caseLowercase')}</button>
                </div>
            </div>

            {/* Font Size Selector */}
            <div className="relative group">
                <button onMouseDown={handleMouseDown} className="p-2 w-full text-left rounded hover:bg-gray-700 flex items-center space-x-2">
                    <span className="w-5 text-center">📏</span><span>{t('fontSize')}</span>
                </button>
                <div className="absolute left-full top-0 ml-1 bg-gray-700 rounded-md p-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto z-10">
                    {fontSizes.map(size => (
                        <button key={size} onMouseDown={(e) => { e.preventDefault(); onFormat('fontSize', size); }} className="block w-full text-left px-3 py-1 hover:bg-gray-600 rounded whitespace-nowrap">{size}</button>
                    ))}
                </div>
            </div>

            {/* Color Picker */}
            <div className="relative group">
                <button onMouseDown={handleMouseDown} className="p-2 w-full text-left rounded hover:bg-gray-700 flex items-center space-x-2">
                     <span className="w-5 text-center">🎨</span><span>{t('textColor')}</span>
                </button>
                <div className="absolute left-full top-0 ml-1 bg-gray-700 rounded-md p-2 w-48 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto z-10">
                    {recentColors.length > 0 && (
                        <div className="mb-3">
                            <h4 className="text-xs text-gray-400 font-semibold px-1 mb-2">{t('recentColors')}</h4>
                            <div className="grid grid-cols-4 gap-2">
                                {recentColors.map(color => (
                                    <ColorButton key={`recent-${color}`} color={color} onSelect={(c) => onFormat('foreColor', c)} />
                                ))}
                            </div>
                        </div>
                    )}
                     <div>
                        <h4 className="text-xs text-gray-400 font-semibold px-1 mb-2">{t('themeColors')}</h4>
                        <div className="grid grid-cols-4 gap-2">
                            {themeColors.map(color => (
                               <ColorButton key={color} color={color} onSelect={(c) => onFormat('foreColor', c)} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FloatingToolbar;