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
  type: 'chat' | 'ai-chunk' | 'ai-complete' | 'ai-response' | 'ai-thinking' | 'task-progress' | 'task-complete' | 'error' | 'connected' | 'pong' | 'ping';
  message?: string;
  data?: string;
  error?: string;
  taskId?: string;
  status?: string;
  progress?: number;
}