import React from 'react';
import { TaskItem } from './types';
import { AlignLeftIcon, AlignCenterIcon, AlignRightIcon, LockClosedIcon, EditPencilIcon } from './Icons';
import { useAppContext } from '../../contexts/AppContext';

interface TaskContentProps {
    activeNode: TaskItem | null;
    isLocked: boolean;
    isRichTextEditing: boolean;
    contentRef: React.RefObject<HTMLDivElement>;
    toolbarRef: React.RefObject<HTMLDivElement>;
    handleContentUpdate: (newContent: string) => void;
    handleSelectionChange: () => void;
    handleUpdateNode: (nodeId: string, updates: Partial<TaskItem>) => void;
}

const TaskContent: React.FC<TaskContentProps> = ({
    activeNode, isLocked, isRichTextEditing, contentRef, toolbarRef,
    handleContentUpdate, handleSelectionChange, handleUpdateNode
}) => {
    const { t } = useAppContext();

    if (!activeNode) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <h2 className="mt-4 text-2xl font-semibold text-gray-800 dark:text-gray-100">{t('taskNoteWelcome')}</h2>
                <p className="mt-2 text-gray-500 dark:text-gray-400">{t('taskNoteWelcomeDesc')}</p>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center justify-between border-b dark:border-gray-700 pb-4 mb-4 gap-4">
                <h1 className={`text-3xl font-extrabold text-gray-900 dark:text-gray-100 truncate ${isLocked ? 'text-gray-500 dark:text-gray-400' : ''}`}>{activeNode.name}</h1>
                <div className="flex items-center space-x-2 flex-shrink-0">
                    {!isLocked && isRichTextEditing && (
                        <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-700 rounded-md p-1">
                            <button onClick={() => handleUpdateNode(activeNode.id, { textAlign: 'left' })} className={`p-1 rounded ${activeNode.textAlign === 'left' || !activeNode.textAlign ? 'bg-white dark:bg-gray-600 shadow' : 'hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300'}`} title="Align Left"><AlignLeftIcon /></button>
                            <button onClick={() => handleUpdateNode(activeNode.id, { textAlign: 'center' })} className={`p-1 rounded ${activeNode.textAlign === 'center' ? 'bg-white dark:bg-gray-600 shadow' : 'hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300'}`} title="Align Center"><AlignCenterIcon /></button>
                            <button onClick={() => handleUpdateNode(activeNode.id, { textAlign: 'right' })} className={`p-1 rounded ${activeNode.textAlign === 'right' ? 'bg-white dark:bg-gray-600 shadow' : 'hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300'}`} title="Align Right"><AlignRightIcon /></button>
                        </div>
                    )}
                    {isLocked && <div className="flex items-center text-sm text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full"><LockClosedIcon /><span className="ml-1.5">{t('taskHeaderLocked')}</span></div>}
                    {activeNode.type === 'TASK' &&
                      <button
                          className={`p-2 rounded-md transition-colors ${isLocked ? 'text-gray-400 cursor-not-allowed' : 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'}`}
                          disabled={true}
                          aria-label={t('taskHeaderEditOn')}
                          title={t('taskHeaderEditOn')}
                      >
                          <EditPencilIcon />
                      </button>
                    }
                </div>
            </div>
            
            <>
                {isRichTextEditing && (!activeNode.content || activeNode.content === '<br>') && (
                    <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 text-gray-400 pointer-events-none">
                        {t('taskEditorPlaceholder')}
                    </div>
                )}
                <div
                    ref={contentRef}
                    key={activeNode.id}
                    contentEditable={!isLocked && isRichTextEditing}
                    onMouseUp={handleSelectionChange}
                    onKeyUp={handleSelectionChange}
                    onBlur={(e) => {
                        handleContentUpdate(e.currentTarget.innerHTML);
                        const toolbar = toolbarRef.current;
                        if (toolbar && !toolbar.contains(e.relatedTarget as Node)) {
                            toolbar.style.display = 'none';
                        }
                    }}
                    dangerouslySetInnerHTML={{ __html: activeNode.content || '' }}
                    className={`flex-1 w-full text-lg leading-relaxed prose dark:prose-invert max-w-none focus:outline-none transition-all duration-200 ${isLocked ? 'bg-gray-50 dark:bg-gray-700/50 p-4 rounded-md cursor-not-allowed' : ''} ${isRichTextEditing ? 'ring-2 ring-indigo-300 rounded-md p-4' : 'p-4'} text-${activeNode.textAlign || 'left'}`}
                />
            </>
        </div>
    );
};

export default TaskContent;