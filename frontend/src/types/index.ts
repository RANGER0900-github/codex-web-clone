export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  timestamp?: number;
}

export interface TaskStatus {
  id: string;
  subject: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

export interface WebSocketMessage {
  type: 'chat' | 'ai-chunk' | 'ai-complete' | 'task-progress' | 'task-complete';
  message?: string;
  data?: string;
  taskId?: string;
  status?: string;
  progress?: number;
}