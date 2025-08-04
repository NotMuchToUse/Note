import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Navbar from '../components/Navbar';
import DiagramSidebar from '../components/diagramnote/DiagramSidebar';
import DiagramCanvas from '../components/diagramnote/DiagramCanvas';
import DiagramToolbar from '../components/diagramnote/DiagramToolbar';
import { DiagramNode, CreatingState, DiagramNodeType, DiagramContent, Tool, CanvasHandle } from '../components/diagramnote/types';
import { findNodeAndParents, updateNode, deleteNode, addNode } from '../lib/diagram-helpers';
import { FolderIcon, DiagramIcon, MenuIcon } from '../components/diagramnote/Icons';
import { useAppContext } from '../contexts/AppContext';
import ColorContextMenu from '../components/diagramnote/ColorContextMenu';
import { diagramColorThemes, defaultLightColors, defaultDarkColors } from '../lib/color-helpers';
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

const DiagramNotePage: React.FC = () => {
    const { t, theme, user, token } = useAppContext();
    const [nodes, setNodes] = useState<DiagramNode[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [creatingState, setCreatingState] = useState<CreatingState>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    const [activeTool, setActiveTool] = useState<Tool>('note');
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
    const [contextMenu, setContextMenu] = useState<{ elementId: string, x: number, y: number } | null>(null);
    const [lastUsedColor, setLastUsedColor] = useState<string>('default');
    const [recentColors, setRecentColors] = useState<string[]>([]);
    
    const editInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<CanvasHandle>(null);
    
    const LOCAL_STORAGE_KEY_COLOR = 'zenith-diagram-last-color';
    const LOCAL_STORAGE_KEY_RECENT_COLORS = 'zenith-diagram-recent-colors';

    const saveDiagramTree = useMemo(() => {
        return debounce(async (nodesToSave: DiagramNode[]) => {
            if (!token) return;
            try {
                await authenticatedFetch('/notes/diagrams', token, {
                    method: 'POST',
                    body: JSON.stringify({ nodes: nodesToSave }),
                });
            } catch (err) {
                console.error("Failed to save diagram tree:", err);
            }
        }, 1000);
    }, [token]);
    
    useEffect(() => {
        if (!token) {
            setIsLoading(false);
            return;
        }
        const fetchTree = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const initialNodes = await authenticatedFetch('/notes/diagrams', token);
                setNodes(initialNodes);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTree();
    }, [token]);

    useEffect(() => {
        if (!isLoading) {
            saveDiagramTree(nodes);
        }
    }, [nodes, isLoading, saveDiagramTree]);

    useEffect(() => {
        try {
            const savedColor = localStorage.getItem(LOCAL_STORAGE_KEY_COLOR);
            if (savedColor) setLastUsedColor(savedColor);
            const savedRecentColors = localStorage.getItem(LOCAL_STORAGE_KEY_RECENT_COLORS);
            if(savedRecentColors) setRecentColors(JSON.parse(savedRecentColors));
        } catch (error) {
            console.error("Failed to load color settings from localStorage", error);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY_COLOR, lastUsedColor);
    }, [lastUsedColor]);

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY_RECENT_COLORS, JSON.stringify(recentColors));
    }, [recentColors]);
    
    useEffect(() => {
        if (editingNodeId || creatingState) {
            editInputRef.current?.focus();
            editInputRef.current?.select();
        }
    }, [editingNodeId, creatingState]);

    const activeDiagramNode = useMemo(() => {
        return activeNodeId ? findNodeAndParents(nodes, activeNodeId)?.node : null;
    }, [nodes, activeNodeId]);

    const diagramContent = useMemo(() => {
        if (activeDiagramNode && activeDiagramNode.type === 'DIAGRAM') {
            return activeDiagramNode.content || { elements: [], connections: [] };
        }
        return null;
    }, [activeDiagramNode]);

    useEffect(() => {
        setSelectedElementId(null);
        setContextMenu(null);
    }, [activeNodeId]);

     useEffect(() => {
        if (diagramContent && diagramContent.elements.length > 0) {
            setActiveTool('select');
        } else {
            setActiveTool('note');
        }
    }, [diagramContent]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || contextMenu) return;
            switch(e.key.toLowerCase()) {
                case 'v': setActiveTool('select'); break;
                case 'h': setActiveTool('pan'); break;
                case 'a': setActiveTool('note'); break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [contextMenu]);

    const handleUpdateSidebarNode = (nodeId: string, updates: Partial<DiagramNode>) => {
        setNodes(prev => updateNode(prev, nodeId, updates));
    };

    const handleDiagramContentChange = useCallback((newContent: DiagramContent) => {
        if (!activeNodeId) return;
        setNodes(prev => updateNode(prev, activeNodeId, { content: newContent }));
    }, [activeNodeId]);


    const handleAddItem = (type: DiagramNodeType) => {
        const currentActiveNodeResult = activeNodeId ? findNodeAndParents(nodes, activeNodeId) : null;
        const currentActiveNode = currentActiveNodeResult?.node;
        const parentId = (currentActiveNode && currentActiveNode.type === 'FOLDER') ? currentActiveNode.id : currentActiveNodeResult?.parents[0]?.id || null;
        setCreatingState({ parentId, type });
        setIsSidebarOpen(true);
    };
    
    const handleConfirmCreate = (name: string) => {
        if (!creatingState || !name.trim()) {
            setCreatingState(null);
            return;
        }
        const newNode: DiagramNode = {
            id: Date.now().toString(), name: name.trim(), type: creatingState.type,
            isExpanded: true, children: [], content: { elements: [], connections: [] }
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
    
     const handleColorSelect = (colorName: string) => {
        if (!contextMenu?.elementId) return;
        canvasRef.current?.updateElementColor(contextMenu.elementId, colorName);
        setLastUsedColor(colorName);
        if (colorName !== 'default') {
            const newRecent = [colorName, ...recentColors.filter(c => c !== colorName)].slice(0, 10);
            setRecentColors(newRecent);
        }
    };

    const renderCreatorInput = (level: number) => {
        if (!creatingState) return null;
        const placeholder = creatingState.type === 'FOLDER' ? t('diagramCreatorPlaceholderFolder') : t('diagramCreatorPlaceholderDiagram');
        return (
            <div className="flex items-center py-1" style={{ paddingLeft: `${level * 1.25}rem` }}>
                <span className="w-5 mr-1"></span>
                <span className="mr-2 text-indigo-600 dark:text-indigo-400">{creatingState.type === 'FOLDER' ? <FolderIcon /> : <DiagramIcon />}</span>
                <input
                    ref={editInputRef} type="text" placeholder={placeholder}
                    className="bg-white dark:bg-gray-700 text-sm w-full outline-none ring-1 ring-indigo-500 rounded px-1"
                    onBlur={(e) => handleConfirmCreate(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleConfirmCreate(e.currentTarget.value);
                        if (e.key === 'Escape') setCreatingState(null);
                    }}
                    autoFocus
                />
            </div>
        )
    };
    
    const MobileHeader = () => (
        <div className="md:hidden flex items-center justify-between p-2 border-b dark:border-gray-700 bg-gray-100 dark:bg-gray-900 shadow-sm">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 transition-transform active:scale-95"><MenuIcon /></button>
            <h1 className="font-bold text-lg truncate px-2">{activeDiagramNode?.name || t('diagramProjects')}</h1>
            <div className="w-10"></div>
        </div>
    );
    
    const renderContent = () => {
        if (!user) return <div className="flex-1 flex items-center justify-center"><AuthPrompt /></div>;
        if (isLoading) return <div className="flex-1 flex items-center justify-center"><p>Loading diagrams...</p></div>;
        if (error) return <div className="flex-1 flex items-center justify-center text-red-500"><p>{error}</p></div>;

        return (
             <div className="flex-1 flex flex-row min-h-0">
                <DiagramSidebar
                    nodes={nodes}
                    activeNodeId={activeNodeId}
                    editingNodeId={editingNodeId}
                    creatingState={creatingState}
                    editInputRef={editInputRef}
                    setActiveNodeId={setActiveNodeId}
                    handleUpdateNode={handleUpdateSidebarNode}
                    handleDeleteItem={handleDeleteItem}
                    setEditingNodeId={setEditingNodeId}
                    handleAddItem={handleAddItem}
                    renderCreatorInput={renderCreatorInput}
                    isMobileOpen={isSidebarOpen}
                    setMobileOpen={setIsSidebarOpen}
                />
                <main className="flex-1 flex flex-col min-h-0 bg-white dark:bg-gray-800 relative">
                   <DiagramCanvas 
                     ref={canvasRef}
                     key={activeNodeId}
                     diagramContent={diagramContent}
                     onContentChange={handleDiagramContentChange}
                     activeTool={activeTool}
                     setActiveTool={setActiveTool}
                     selectedElementId={selectedElementId}
                     setSelectedElementId={setSelectedElementId}
                     setContextMenu={setContextMenu}
                     lastUsedColor={lastUsedColor}
                   />
                   {diagramContent && (
                        <DiagramToolbar 
                            activeTool={activeTool}
                            setActiveTool={setActiveTool}
                        />
                   )}
                   {contextMenu && (
                     <ColorContextMenu
                        x={contextMenu.x}
                        y={contextMenu.y}
                        onSelect={handleColorSelect}
                        onClose={() => setContextMenu(null)}
                        recentColors={recentColors}
                     />
                   )}
                </main>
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

export default DiagramNotePage;