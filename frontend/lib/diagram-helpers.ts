import { DiagramNode } from '../components/diagramnote/types';

export const findNodeAndParents = (nodes: DiagramNode[], nodeId: string): { node: DiagramNode, parents: DiagramNode[] } | null => {
    let result: { node: DiagramNode, parents: DiagramNode[] } | null = null;
    const walk = (currentNodes: DiagramNode[], parents: DiagramNode[]) => {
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

export const updateNode = (nodes: DiagramNode[], nodeId: string, updates: Partial<DiagramNode>): DiagramNode[] => {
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

export const deleteNode = (nodes: DiagramNode[], nodeId: string): DiagramNode[] => {
    return nodes.filter(node => node.id !== nodeId).map(node => {
        if (node.children) {
            return { ...node, children: deleteNode(node.children, nodeId) };
        }
        return node;
    });
};

export const addNode = (nodes: DiagramNode[], parentId: string | null, newNode: DiagramNode): DiagramNode[] => {
    if (parentId === null) {
        return [...nodes, newNode];
    }
    return nodes.map(node => {
        if (node.id === parentId) {
            return { ...node, isExpanded: true, children: [...(node.children || []), newNode] };
        }
        if (node.children) {
            return { ...node, children: addNode(node.children, parentId, newNode) };
        }
        return node;
    });
};