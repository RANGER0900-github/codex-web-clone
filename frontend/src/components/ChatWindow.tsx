import { useState } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { useChatStore } from '../store/chatStore';
import { MessageInput } from './MessageInput';
import { MessageList } from './MessageList';
import { AgentStatus } from './AgentStatus';

export const ChatWindow: React.FC = () => {
  const [showAgents] = useState(true);
  const { send, isConnected } = useWebSocket('ws://localhost:3000/ws');
  const { addMessage, error } = useChatStore();

  const handleSendMessage = (content: string) => {
    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content,
      timestamp: Date.now(),
    };
    addMessage(userMessage);

    // Send to WebSocket - send as JSON with type 'chat' and message content
    send(JSON.stringify({
      type: 'chat',
      message: content,
      content: content
    }));

    // Add assistant placeholder for streaming response
    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant' as const,
      content: '',
      streaming: true,
    };
    addMessage(assistantMessage);
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 flex flex-col">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-900/50 border-b border-red-700 px-4 py-2">
            <div className="flex items-center gap-2 text-red-300">
              <span>⚠️</span>
              <span className="text-sm">{error}</span>
            </div>
          </div>
        )}

        <MessageList />
        <MessageInput
          onSend={handleSendMessage}
          disabled={!isConnected}
        />
      </div>
      {showAgents && (
        <aside className="w-72 border-l border-gray-700 bg-gray-800/50">
          <AgentStatus />
        </aside>
      )}
    </div>
  );
};