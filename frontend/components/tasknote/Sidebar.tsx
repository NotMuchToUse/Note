

import React from 'react';
import { TaskItem, CreatingState, NodeType } from './types';
import { FolderIcon, TaskIcon, ChevronDownIcon, ChevronRightIcon, PencilIcon, TrashIcon, CheckCircleIcon, XIcon } from './Icons';
import { useAppContext } from '../../contexts/AppContext';

interface TreeNodeProps {
    node: TaskItem;
    level: number;
    activeNodeId: string | null;
    editingNodeId: string | null;
    creatingState: CreatingState;
    editInputRef: React.RefObject<HTMLInputElement>;
    setActiveNodeId: (id: string) => void;
    handleUpdateNode: (id: string, updates: Partial<TaskItem>) => void;
    handleDeleteItem: (id: string) => void;
    handleToggleComplete: (id: string) => void;
    setEditingNodeId: (id: string | null) => void;
    renderCreatorInput: (level: number) => React.ReactNode;
}

const TreeNode: React.FC<TreeNodeProps> = (props) => {
    const { node, level, ...passThroughProps } = props;
    const {
        activeNodeId, editingNodeId, creatingState, editInputRef,
        setActiveNodeId, handleUpdateNode, handleDeleteItem,
        handleToggleComplete, setEditingNodeId, renderCreatorInput
    } = passThroughProps;

    const isEditingName = editingNodeId === node.id;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleUpdateNode(node.id, { name: e.currentTarget.value });
            setEditingNodeId(null);
        } else if (e.key === 'Escape') {
            setEditingNodeId(null);
        }
    };

    return (
        <div className="flex flex-col">
            <div
                className={`flex items-center group w-full pr-2 rounded-md transition-colors duration-150 ${activeNodeId === node.id ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                style={{ paddingLeft: `${level * 1.25}rem` }}
                onClick={() => { if (!isEditingName) { setActiveNodeId(node.id); } }}
            >
                <div className="flex items-center flex-grow py-1 cursor-pointer truncate">
                    {node.type === 'FOLDER' ? (
                        <button onClick={(e) => { e.stopPropagation(); handleUpdateNode(node.id, { isExpanded: !node.isExpanded }); }} className="mr-1 p-0.5 rounded hover:bg-gray-300 dark:hover:bg-gray-600">
                            {node.isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                        </button>
                    ) : (<span className="w-5 mr-1 flex-shrink-0"></span>)}
                    <span className="mr-2 text-indigo-600 dark:text-indigo-400 flex-shrink-0">{node.type === 'FOLDER' ? <FolderIcon /> : <TaskIcon />}</span>

                    {isEditingName ? (
                        <input
                            ref={editInputRef} type="text" defaultValue={node.name}
                            className="bg-white dark:bg-gray-600 text-sm w-full outline-none ring-1 ring-indigo-500 rounded px-1"
                            onBlur={(e) => { handleUpdateNode(node.id, { name: e.target.value }); setEditingNodeId(null); }}
                            onKeyDown={handleKeyDown}
                        />
                    ) : (<span className={`text-sm truncate ${node.isCompleted ? 'line-through text-gray-500 dark:text-gray-400' : ''}`}>{node.name}</span>)}
                </div>

                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button onClick={(e) => { e.stopPropagation(); setEditingNodeId(node.id) }} className="p-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600" aria-label="Edit"><PencilIcon /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteItem(node.id) }} className="p-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600 text-red-500" aria-label="Delete"><TrashIcon /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleToggleComplete(node.id) }} className={`p-1 rounded hover:bg-gray-300 dark:hover:bg-gray-600 ${node.isCompleted ? 'text-green-500' : 'text-gray-400'}`} aria-label="Complete"><CheckCircleIcon completed={node.isCompleted} /></button>
                </div>
            </div>

            {node.isExpanded && node.children && (
                <>
                    {node.children.map(child => <TreeNode key={child.id} {...passThroughProps} node={child} level={level + 1} />)}
                    {creatingState && creatingState.parentId === node.id && renderCreatorInput(level + 1)}
                </>
            )}
        </div>
    );
};


interface SidebarProps extends Omit<TreeNodeProps, 'node' | 'level' | 'setIsRichTextEditing'> {
    nodes: TaskItem[];
    handleAddItem: (type: NodeType) => void;
    isMobileOpen: boolean;
    setMobileOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = (props) => {
    const { nodes, handleAddItem, renderCreatorInput, creatingState, isMobileOpen, setMobileOpen, setActiveNodeId } = props;
    const { t } = useAppContext();

    const handleNodeClick = (id: string) => {
        setActiveNodeId(id);
        if (isMobileOpen) {
            setMobileOpen(false);
        }
    }
    
    return (
        <>
        {isMobileOpen && <div className="fixed inset-0 bg-black/30 z-20 md:hidden" onClick={() => setMobileOpen(false)}></div>}
        <aside className={`fixed inset-y-0 left-0 z-30 w-72 transform transition-transform duration-300 ease-in-out bg-gray-100 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 p-2 flex flex-col md:relative md:w-72 md:translate-x-0 md:flex-shrink-0 ${isMobileOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'}`}>
            <div className="flex items-center justify-between p-2 mb-2 flex-shrink-0">
                <h2 className="text-lg font-bold">{t('taskNoteProjects')}</h2>
                <div className="flex items-center space-x-1">
                    <button onClick={() => handleAddItem('FOLDER')} className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-95" aria-label={t('taskNoteAddFolder')}><FolderIcon /></button>
                    <button onClick={() => handleAddItem('TASK')} className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-95" aria-label={t('taskNoteAddTask')}><TaskIcon /></button>
                    <button onClick={() => setMobileOpen(false)} className="md:hidden p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 active:scale-95" aria-label="Close menu"><XIcon /></button>
                </div>
            </div>
            <div className="flex-grow overflow-y-auto pr-1">
                {nodes.map(node => <TreeNode key={node.id} {...props} node={node} level={0} setActiveNodeId={handleNodeClick} />)}
                {creatingState && creatingState.parentId === null && renderCreatorInput(0)}
                {nodes.length === 0 && !creatingState && (<p className="text-sm text-gray-500 text-center px-2 py-4">{t('taskNoteCreateFirst')}</p>)}
            </div>
        </aside>
        </>
    );
};

export default Sidebar;