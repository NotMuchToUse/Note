import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/tasknote/Sidebar';
import TaskContent from '../components/tasknote/TaskContent';
import FloatingToolbar from '../components/tasknote/FloatingToolbar';
import { TaskItem, CreatingState, NodeType } from '../components/tasknote/types';
import { findNodeAndParents, isNodeLocked, updateNode, deleteNode, addNode, toggleCompleteRecursive } from '../lib/task-helpers';
import { FolderIcon, TaskIcon, MenuIcon, PlusIcon, XIcon } from '../components/tasknote/Icons';
import { useAppContext } from '../contexts/AppContext';
import { authenticatedFetch } from '../lib/api';
import AuthPrompt from '../components/AuthPrompt';

// Debounce helper function
function debounce<F extends (...args: any[]) => void>(func: F, wait: number): F {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    return function(this: any, ...args: Parameters<F>) {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => {
            func.apply(this, args);
        }, wait);
    } as F;
}

const TaskNotePage: React.FC = () => {
    const { t, user, token } = useAppContext();
    const [nodes, setNodes] = useState<TaskItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [creatingState, setCreatingState] = useState<CreatingState>(null);
    const [recentColors, setRecentColors] = useState<string[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isFabOpen, setIsFabOpen] = useState(false);

    const editInputRef = useRef<HTMLInputElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const toolbarRef = useRef<HTMLDivElement>(null);
    const savedRangeRef = useRef<Range | null>(null);
    
    // API save function
    const saveTaskTree = useMemo(() => {
        return debounce(async (nodesToSave: TaskItem[]) => {
            if (!token) return;
            try {
                await authenticatedFetch('/notes/tasks', token, {
                    method: 'POST',
                    body: JSON.stringify({ nodes: nodesToSave }),
                });
            } catch (err) {
                console.error("Failed to save task tree:", err);
            }
        }, 1000);
    }, [token]);

    // Fetch initial data
    useEffect(() => {
        if (!token) {
            setIsLoading(false);
            return;
        }
        const fetchTree = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const initialNodes = await authenticatedFetch('/notes/tasks', token);
                setNodes(initialNodes);
            } catch (err: any) {
                setError(err.message);
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTree();
    }, [token]);
    
    // Save to backend on change
    useEffect(() => {
        if (!isLoading) {
            saveTaskTree(nodes);
        }
    }, [nodes, isLoading, saveTaskTree]);

    useEffect(() => {
        if (editingNodeId || creatingState) {
            editInputRef.current?.focus();
            editInputRef.current?.select();
        }
    }, [editingNodeId, creatingState]);

    const activeNode = useMemo(() => findNodeAndParents(nodes, activeNodeId!)?.node, [nodes, activeNodeId]);
    const isLocked = useMemo(() => isNodeLocked(nodes, activeNodeId), [nodes, activeNodeId]);
    const isRichTextEditing = activeNode?.type === 'TASK';

    const handleUpdateNode = (nodeId: string, updates: Partial<TaskItem>) => {
        setNodes(prev => updateNode(prev, nodeId, updates));
    };

    const handleContentUpdate = useCallback((newContent: string) => {
        if (!activeNodeId || isLocked) return;
        if(activeNode?.content !== newContent) {
            handleUpdateNode(activeNodeId, { content: newContent });
        }
    }, [activeNodeId, isLocked, activeNode]);


    const handleAddItem = (type: NodeType) => {
        const parentId = (activeNode && activeNode.type === 'FOLDER') ? activeNode.id : findNodeAndParents(nodes, activeNodeId!)?.parents[0]?.id || null;
        setCreatingState({ parentId, type });
        if(toolbarRef.current) toolbarRef.current.style.display = 'none';
        setIsFabOpen(false);
        setIsSidebarOpen(true);
    };
    
    const handleConfirmCreate = (name: string) => {
        if (!creatingState || !name.trim()) {
            setCreatingState(null);
            return;
        }
        const newNode: TaskItem = {
            id: Date.now().toString(), name: name.trim(), type: creatingState.type,
            isCompleted: false, isExpanded: true, children: [], content: '',
            textAlign: 'left'
        };
        setNodes(prev => addNode(prev, creatingState.parentId, newNode));
        setCreatingState(null);
        setActiveNodeId(newNode.id);
    };

    const handleDeleteItem = (nodeId: string) => {
        if (window.confirm(t('deleteConfirm'))) {
            setNodes(prev => deleteNode(prev, nodeId));
            if (activeNodeId === nodeId) {
                setActiveNodeId(null);
            }
        }
    };
    
    const handleToggleComplete = (nodeId: string) => {
        const node = findNodeAndParents(nodes, nodeId)?.node;
        if(!node) return;
        setNodes(prev => toggleCompleteRecursive(prev, nodeId, !node.isCompleted));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, onConfirm: (value: string) => void, onCancel: () => void) => {
        if (e.key === 'Enter') { e.preventDefault(); onConfirm(e.currentTarget.value); }
        else if (e.key === 'Escape') { onCancel(); }
    };

    const handleSelectionChange = useCallback(() => {
        const toolbar = toolbarRef.current;
        if (!toolbar || isLocked || !isRichTextEditing) {
            if (toolbar) toolbar.style.display = 'none';
            return;
        }
    
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && !selection.isCollapsed && contentRef.current?.contains(selection.anchorNode)) {
            savedRangeRef.current = selection.getRangeAt(0).cloneRange();
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            const editorContainer = contentRef.current?.parentElement;
    
            if (editorContainer) {
                const containerRect = editorContainer.getBoundingClientRect();
                toolbar.style.display = 'flex';
    
                const toolbarHeight = toolbar.offsetHeight;
                const toolbarWidth = toolbar.offsetWidth;
                const gap = 10;
    
                let topPos = rect.top - containerRect.top - toolbarHeight - gap;
                if (topPos < 0) {
                    topPos = rect.bottom - containerRect.top + gap;
                }
    
                let leftPos = rect.left - containerRect.left + rect.width / 2 - toolbarWidth / 2;
                
                if (leftPos < gap) leftPos = gap;
                if (leftPos + toolbarWidth > containerRect.width - gap) {
                    leftPos = containerRect.width - toolbarWidth - gap;
                }
    
                toolbar.style.top = `${topPos}px`;
                toolbar.style.left = `${leftPos}px`;
            }
        } else {
            if (toolbar && toolbar.style.display !== 'none') {
                 toolbar.style.display = 'none';
            }
        }
    }, [isLocked, isRichTextEditing, activeNode]);

   const handleRecentColorSelect = (color: string) => {
        setRecentColors(prev => {
            const newColors = [color, ...prev.filter(c => c !== color)];
            return newColors.slice(0, 8);
        });
    };

   const handleFormat = (command: string, value?: string) => {
        if (isLocked || !isRichTextEditing || !contentRef.current) return;

        contentRef.current.focus();
        if (savedRangeRef.current) {
            const selection = window.getSelection();
            if (selection) {
                selection.removeAllRanges();
                selection.addRange(savedRangeRef.current);
            }
        }

        document.execCommand('styleWithCSS', false, 'true');

        if (command === 'transform' && value) {
            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) return;
            const selectedText = selection.toString();
            let transformedText = '';
            
            if (value === 'uppercase') transformedText = selectedText.toUpperCase();
            else if (value === 'sentencecase') transformedText = selectedText.charAt(0).toUpperCase() + selectedText.slice(1);
            else if (value === 'lowercase') transformedText = selectedText.toLowerCase();
            
            if (transformedText) document.execCommand('insertText', false, transformedText);
        } else if (command === 'foreColor' && value) {
            document.execCommand('foreColor', false, value);
            handleRecentColorSelect(value);
        } else if (command === 'fontSize' && value) {
            const span = document.createElement('span');
            span.style.fontSize = value;
            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) return;
            const range = selection.getRangeAt(0);
            try { range.surroundContents(span); } catch (e) { console.error("Could not wrap content.", e); }
        } else {
            document.execCommand(command, false, value);
        }

        if (contentRef.current) handleContentUpdate(contentRef.current.innerHTML);

        if (window.getSelection()?.rangeCount > 0) savedRangeRef.current = window.getSelection()!.getRangeAt(0).cloneRange();
    };
    
    const renderCreatorInput = (level: number) => {
        if (!creatingState) return null;
        return (
            <div className="flex items-center py-1" style={{ paddingLeft: `${level * 1.25}rem` }}>
                <span className="w-5 mr-1"></span>
                <span className="mr-2 text-indigo-600 dark:text-indigo-400">{creatingState.type === 'FOLDER' ? <FolderIcon /> : <TaskIcon />}</span>
                <input
                    ref={editInputRef} type="text" placeholder={creatingState.type === 'FOLDER' ? t('creatorPlaceholderFolder') : t('creatorPlaceholderTask')}
                    className="bg-white dark:bg-gray-700 text-sm w-full outline-none ring-1 ring-indigo-500 rounded px-1"
                    onBlur={(e) => handleConfirmCreate(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, handleConfirmCreate, () => setCreatingState(null))}
                    autoFocus
                />
            </div>
        )
    };
    
    const MobileHeader = () => (
        <div className="md:hidden flex items-center justify-between p-2 border-b dark:border-gray-700 bg-gray-100 dark:bg-gray-900 shadow-sm">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 transition-transform active:scale-95"><MenuIcon /></button>
            <h1 className="font-bold text-lg truncate px-2">{activeNode?.name || t('taskNoteProjects')}</h1>
            <div className="w-10"></div> {/* Spacer to balance title */}
        </div>
    );
    
    const renderContent = () => {
        if (!user) return <div className="flex-1 flex items-center justify-center"><AuthPrompt /></div>;
        if (isLoading) return <div className="flex-1 flex items-center justify-center"><p>Loading tasks...</p></div>;
        if (error) return <div className="flex-1 flex items-center justify-center text-red-500"><p>{error}</p></div>;
        
        return (
            <div className="flex-1 flex flex-row min-h-0">
                <Sidebar
                    nodes={nodes}
                    activeNodeId={activeNodeId}
                    editingNodeId={editingNodeId}
                    creatingState={creatingState}
                    editInputRef={editInputRef}
                    setActiveNodeId={setActiveNodeId}
                    handleUpdateNode={handleUpdateNode}
                    handleDeleteItem={handleDeleteItem}
                    handleToggleComplete={handleToggleComplete}
                    setEditingNodeId={setEditingNodeId}
                    handleAddItem={handleAddItem}
                    renderCreatorInput={renderCreatorInput}
                    isMobileOpen={isSidebarOpen}
                    setMobileOpen={setIsSidebarOpen}
                />
                <main className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-800 relative">
                    <div ref={toolbarRef} style={{ position: 'absolute', display: 'none', zIndex: 30 }}>
                        <FloatingToolbar onFormat={handleFormat} recentColors={recentColors} />
                    </div>
                    <TaskContent
                        activeNode={activeNode}
                        isLocked={isLocked}
                        isRichTextEditing={isRichTextEditing}
                        contentRef={contentRef}
                        toolbarRef={toolbarRef}
                        handleContentUpdate={handleContentUpdate}
                        handleSelectionChange={handleSelectionChange}
                        handleUpdateNode={handleUpdateNode}
                    />
                </main>
                 {/* Floating Action Button */}
                <div className="md:hidden fixed bottom-6 right-6 z-20">
                    <div className="relative">
                        {isFabOpen && (
                             <div className="flex flex-col items-center space-y-3 mb-3">
                                 <button onClick={() => handleAddItem('TASK')} className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full p-3 shadow-lg flex items-center space-x-2 text-sm font-semibold transition-transform active:scale-95">
                                     <TaskIcon />
                                     <span>{t('taskNoteAddTask')}</span>
                                 </button>
                                 <button onClick={() => handleAddItem('FOLDER')} className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full p-3 shadow-lg flex items-center space-x-2 text-sm font-semibold transition-transform active:scale-95">
                                     <FolderIcon />
                                      <span>{t('taskNoteAddFolder')}</span>
                                 </button>
                             </div>
                        )}
                        <button
                            onClick={() => setIsFabOpen(!isFabOpen)}
                            className="bg-indigo-600 text-white rounded-full p-4 shadow-lg transition-transform active:scale-95"
                            aria-label="Add item"
                        >
                            {isFabOpen ? <XIcon /> : <PlusIcon />}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
            <div className="hidden md:block"><Navbar /></div>
            <MobileHeader />
            {renderContent()}
        </div>
    );
};

export default TaskNotePage;