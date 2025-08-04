import React from 'react';
import { SquareIcon, HandIcon, CursorArrowIcon } from './Icons';
import { Tool } from './types';
import { useAppContext } from '../../contexts/AppContext';

interface DiagramToolbarProps {
    activeTool: Tool;
    setActiveTool: (tool: Tool) => void;
}

const ToolbarButton = ({ children, title, isActive, onClick }: { children: React.ReactNode; title: string, isActive: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={`p-3 rounded-lg shadow-md transition-all duration-200 active:scale-95 ${isActive ? 'bg-indigo-600 text-white scale-110' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 hover:text-indigo-700 dark:hover:text-indigo-300'}`}
        title={title}
    >
        {children}
    </button>
);

const DiagramToolbar: React.FC<DiagramToolbarProps> = ({ activeTool, setActiveTool }) => {
    const { t } = useAppContext();
    
    return (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-3 bg-gray-100/50 dark:bg-gray-900/50 backdrop-blur-sm p-2 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <ToolbarButton title={t('diagramToolSelect')} isActive={activeTool === 'select'} onClick={() => setActiveTool('select')}><CursorArrowIcon /></ToolbarButton>
            <ToolbarButton title={t('diagramToolPan')} isActive={activeTool === 'pan'} onClick={() => setActiveTool('pan')}><HandIcon /></ToolbarButton>
            <ToolbarButton title={t('diagramToolAddNote')} isActive={activeTool === 'note'} onClick={() => setActiveTool('note')}><SquareIcon /></ToolbarButton>
        </div>
    );
};

export default DiagramToolbar;