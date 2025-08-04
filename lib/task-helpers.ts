import { TaskItem } from '../components/tasknote/types';

export const traverse = (nodes: TaskItem[], callback: (node: TaskItem, parents: TaskItem[]) => void) => {
    const walk = (currentNodes: TaskItem[], parents: TaskItem[]) => {
        for (const node of currentNodes) {
            callback(node, parents);
            if (node.children) {
                walk(node.children, [...parents, node]);
            }
        }
    };
    walk(nodes, []);
};

export const findNodeAndParents = (nodes: TaskItem[], nodeId: string): { node: TaskItem, parents: TaskItem[] } | null => {
    let result: { node: TaskItem, parents: TaskItem[] } | null = null;
    const walk = (currentNodes: TaskItem[], parents: TaskItem[]) => {
        for (const node of currentNodes) {
            if (node.id === nodeId) {
                result = { node, parents };
                return;
            }
            if (node.children) {
                walk(node.children, [...parents, node]);
            }
            if (result) return;
        }
    };
    walk(nodes, []);
    return result;
};

export const isNodeLocked = (nodes: TaskItem[], nodeId: string | null): boolean => {
    if (!nodeId) return true;
    const result = findNodeAndParents(nodes, nodeId);
    if (!result) return true;
    if (result.node.isCompleted) return true;
    return result.parents.some(parent => parent.isCompleted);
};


export const updateNode = (nodes: TaskItem[], nodeId: string, updates: Partial<TaskItem>): TaskItem[] => {
    return nodes.map(node => {
        if (node.id === nodeId) {
            return { ...node, ...updates };
        }
        if (node.children) {
            return { ...node, children: updateNode(node.children, nodeId, updates) };
        }
        return node;
    });
};

export const deleteNode = (nodes: TaskItem[], nodeId: string): TaskItem[] => {
    return nodes.filter(node => node.id !== nodeId).map(node => {
        if (node.children) {
            return { ...node, children: deleteNode(node.children, nodeId) };
        }
        return node;
    });
};

export const addNode = (nodes: TaskItem[], parentId: string | null, newNode: TaskItem): TaskItem[] => {
    if (parentId === null) {
        return [...nodes, newNode];
    }
    return nodes.map(node => {
        if (node.id === parentId) {
            return { ...node, isExpanded: true, children: [...node.children, newNode] };
        }
        if (node.children) {
            return { ...node, children: addNode(node.children, parentId, newNode) };
        }
        return node;
    });
};

export const toggleCompleteRecursive = (nodes: TaskItem[], nodeId: string, isCompleted: boolean): TaskItem[] => {
    let targetNode: TaskItem | null = null;
    traverse(nodes, (node) => { if (node.id === nodeId) targetNode = node; });

    if (!targetNode) return nodes;

    const idsToToggle = new Set<string>();
    traverse([targetNode], (node) => idsToToggle.add(node.id));

    let newNodes = [...nodes];
    idsToToggle.forEach(id => {
        newNodes = updateNode(newNodes, id, { isCompleted });
    });
    return newNodes;
};
