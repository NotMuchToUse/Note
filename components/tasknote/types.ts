export type NodeType = 'FOLDER' | 'TASK';

export interface TaskItem {
  id: string;
  name: string;
  type: NodeType;
  isCompleted: boolean;
  isExpanded: boolean;
  children: TaskItem[];
  content: string;
  textAlign?: 'left' | 'center' | 'right';
}

export type CreatingState = { parentId: string | null; type: NodeType } | null;