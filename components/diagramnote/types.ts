export type DiagramNodeType = 'FOLDER' | 'DIAGRAM';
export type Tool = 'select' | 'pan' | 'note' | 'color';
export type AnchorPosition = 'top' | 'right' | 'bottom' | 'left';
export type ResizeDirection = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top' | 'bottom' | 'left' | 'right';

export interface DiagramElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  content: string;
  createdAt: string;
  backgroundColor: string;
  borderColor: string;
}

export interface Connection {
  id: string;
  fromNodeId: string;
  fromAnchor: AnchorPosition;
  toNodeId: string;
  toAnchor: AnchorPosition;
}

export interface DiagramContent {
  elements: DiagramElement[];
  connections: Connection[];
}

export interface DiagramNode {
  id: string;
  name: string;
  type: DiagramNodeType;
  isExpanded: boolean;
  children: DiagramNode[];
  content: DiagramContent;
}

export type CreatingState = { parentId: string | null; type: DiagramNodeType } | null;

export interface CanvasHandle {
  updateElementColor: (elementId: string, colorName: string) => void;
}
