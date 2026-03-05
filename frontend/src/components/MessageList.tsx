import { useEffect, useRef } from 'react';
import { useChatStore } from '../store/chatStore';

export const MessageList: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { messages } = useChatStore();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
        <div className="text-6xl mb-4">💬</div>
        <p className="text-lg mb-2">No messages yet</p>
        <p className="text-sm">Start a conversation with the AI assistant</p>
        <p className="text-xs mt-4 text-gray-600">
          Tip: Click ⚙️ Settings to configure your NVIDIA API key
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`message message-${msg.role} ${msg.streaming ? 'streaming' : ''}`}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-sm">
              {msg.role === 'user' ? '👤' : '🤖'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-300 mb-1">
                {msg.role === 'user' ? 'You' : 'AI Assistant'}
              </div>
              <div className="text-white whitespace-pre-wrap break-words">
                {msg.content}
                {msg.streaming && (
                  <span className="inline-flex ml-1">
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};