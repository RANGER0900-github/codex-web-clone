import { create } from 'zustand';
import { Message, TaskStatus } from '../types';

interface ChatStore {
  messages: Message[];
  tasks: TaskStatus[];
  isConnected: boolean;
  error: string | null;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  clearMessages: () => void;
  setConnected: (connected: boolean) => void;
  addTask: (task: TaskStatus) => void;
  updateTask: (taskId: string, status: TaskStatus['status']) => void;
  setError: (error: string | null) => void;
  setMessageComplete: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  tasks: [],
  isConnected: false,
  error: null,

  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
    error: null, // Clear error on new message
  })),

  updateLastMessage: (content) => set((state) => ({
    messages: state.messages.map((msg, idx) =>
      idx === state.messages.length - 1
        ? { ...msg, content: msg.content + content, streaming: false }
        : msg
    )
  })),

  clearMessages: () => set({ messages: [], error: null }),

  setConnected: (connected) => set({ isConnected: connected }),

  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, task]
  })),

  updateTask: (taskId, status) => set((state) => ({
    tasks: state.tasks.map(t =>
      t.id === taskId ? { ...t, status } : t
    )
  })),

  setError: (error) => set({ error }),

  setMessageComplete: () => set((state) => ({
    messages: state.messages.map((msg, idx) =>
      idx === state.messages.length - 1
        ? { ...msg, streaming: false }
        : msg
    )
  })),
}));