import React, { useState, useEffect, useRef } from 'react';
import { DiagramElement, AnchorPosition, ResizeDirection } from './types';
import { useAppContext } from '../../contexts/AppContext';
import { defaultDarkColors, defaultLightColors } from '../../lib/color-helpers';

interface DiagramNodeProps {
    element: DiagramElement;
    isSelected: boolean;
    onSelect: (id: string | null) => void;
    onInteraction: (type: 'move' | 'resize' | 'connect' | 'contextmenu', element: DiagramElement, e: React.MouseEvent, extra?: any) => void;
    onUpdate: (updates: Partial<DiagramElement>) => void;
    onDelete: () => void;
}

const DiagramNodeComponent: React.FC<DiagramNodeProps> = ({ element, isSelected, onSelect, onInteraction, onUpdate, onDelete }) => {
    const { t, theme } = useAppContext();
    const [title, setTitle] = useState(element.title);
    const [content, setContent] = useState(element.content);
    const [isHovered, setIsHovered] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        setTitle(element.title);
        setContent(element.content);
    }, [element.title, element.content]);
    
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [content]);

    const handleBlur = (field: 'title' | 'content', value: string) => {
        if (element[field] !== value) {
            onUpdate({ [field]: value });
        }
    };
    
    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    };

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onInteraction('contextmenu', element, e);
    };

    const anchors: AnchorPosition[] = ['top', 'right', 'bottom', 'left'];
    const resizeHandles: ResizeDirection[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];

    const getDynamicBackgroundColor = () => {
        const defaultLightBg = defaultLightColors.background;
        const defaultDarkBg = defaultDarkColors.background;
        if (element.backgroundColor === defaultLightBg || element.backgroundColor === defaultDarkBg) {
            return theme === 'dark' ? defaultDarkBg : defaultLightBg;
        }
        return element.backgroundColor;
    };

    const getDynamicBorderColor = () => {
        const defaultLightBorder = defaultLightColors.border;
        const defaultDarkBorder = defaultDarkColors.border;
        if (element.borderColor === defaultLightBorder || element.borderColor === defaultDarkBorder) {
            return theme === 'dark' ? defaultDarkBorder : defaultLightBorder;
        }
        return element.borderColor;
    };

    const isDefaultColor =
        element.backgroundColor === defaultLightColors.background ||
        element.backgroundColor === defaultDarkColors.background;

    const forceBlackText = theme === 'dark' && !isDefaultColor;

    const finalBackgroundColor = getDynamicBackgroundColor();
    const finalBorderColor = getDynamicBorderColor();

    return (
        <div
            data-element-id={element.id}
            className={`absolute flex flex-col rounded-lg shadow-lg will-change-transform ${forceBlackText ? 'text-black' : ''} ${isSelected ? 'shadow-indigo-400/50 ring-2 ring-indigo-500 z-20' : 'hover:shadow-indigo-300/30 z-10'}`}
            style={{
                transform: `translate(${element.x}px, ${element.y}px)`,
                width: element.width,
                height: element.height,
                backgroundColor: finalBackgroundColor,
                border: `2px solid ${finalBorderColor}`,
                cursor: 'move',
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onMouseDown={(e) => { onSelect(element.id); onInteraction('move', element, e); }}
            onContextMenu={handleContextMenu}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-2 border-b" style={{ borderColor: finalBorderColor, cursor: 'grab' }}>
                <span className="text-xs opacity-70 w-1/3 truncate">{new Date(element.createdAt).toLocaleDateString(t('locale'), { month: 'short', day: 'numeric'})}</span>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={(e) => handleBlur('title', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                    onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                    className="flex-grow font-bold text-center bg-transparent focus:outline-none focus:bg-white/10 dark:focus:bg-black/10 rounded-sm"
                />
                <div className="w-1/3 flex justify-end">
                    <button onClick={handleDeleteClick} onMouseDown={e => e.stopPropagation()} className="p-1 rounded-full hover:bg-red-500/20 text-red-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-grow p-2 overflow-hidden">
                <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onBlur={(e) => handleBlur('content', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                    maxLength={1000}
                    placeholder={t('diagramNodeContentPlaceholder')}
                    className={`w-full h-full bg-transparent resize-none focus:outline-none text-sm ${forceBlackText ? 'placeholder:text-gray-700' : 'dark:placeholder:text-gray-400'}`}
                />
            </div>
            <div className="text-right px-2 pb-1 text-xs opacity-50">{content.length}/1000</div>
            
            {/* Anchors and Resize Handles appear on hover or selection */}
            {(isSelected || isHovered) && (
                <>
                    {anchors.map(anchor => (
                        <div
                            key={anchor}
                            onMouseDown={(e) => onInteraction('connect', element, e, { anchor })}
                            className="absolute w-4 h-4 bg-blue-500 border-2 border-white dark:border-gray-800 rounded-full cursor-crosshair"
                            style={{
                                top: anchor === 'top' ? -8 : anchor === 'bottom' ? 'auto' : '50%',
                                bottom: anchor === 'bottom' ? -8 : 'auto',
                                left: anchor === 'left' ? -8 : anchor === 'right' ? 'auto' : '50%',
                                right: anchor === 'right' ? -8 : 'auto',
                                transform: 'translate(-50%, -50%)',
                            }}
                        />
                    ))}
                     {resizeHandles.map(dir => (
                        <div
                            key={dir}
                            onMouseDown={(e) => onInteraction('resize', element, e, { direction: dir })}
                            className="absolute w-4 h-4 bg-white border-2 border-indigo-500 rounded-sm"
                            style={{
                                cursor: `${dir.includes('top') ? 'n' : ''}${dir.includes('left') ? 'w' : 'e'}-resize`,
                                top: dir.includes('top') ? -8 : dir.includes('bottom') ? 'auto' : '50%',
                                bottom: dir.includes('bottom') ? -8 : 'auto',
                                left: dir.includes('left') ? -8 : dir.includes('right') ? 'auto' : '50%',
                                right: dir.includes('right') ? -8 : 'auto',
                                transform: 'translate(-50%, -50%)',
                            }}
                        />
                    ))}
                </>
            )}
        </div>
    );
};

export default DiagramNodeComponent;