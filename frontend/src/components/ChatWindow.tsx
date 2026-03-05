import { useWebSocket } from '../hooks/useWebSocket';
import { useChatStore } from '../store/chatStore';
import { MessageInput } from './MessageInput';
import { MessageList } from './MessageList';
import { AgentStatus } from './AgentStatus';

export const ChatWindow: React.FC = () => {
  const { send, isConnected } = useWebSocket('ws://localhost:3000/ws');
  const { addMessage, messages } = useChatStore();

  const handleSendMessage = (content: string) => {
    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content,
      timestamp: Date.now(),
    };
    addMessage(userMessage);

    // Send to WebSocket
    send(JSON.stringify({ type: 'chat', message: content }));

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
        <MessageList messages={messages} />
        <MessageInput
          onSend={handleSendMessage}
          disabled={!isConnected}
        />
      </div>
      <aside className="w-72 border-l border-gray-700 bg-gray-800/50">
        <AgentStatus />
      </aside>
    </div>
  );
};