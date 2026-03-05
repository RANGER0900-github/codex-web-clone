import { useEffect, useRef } from 'react';
import { Message } from '../types';

interface MessageListProps {
  messages: Message[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="message-list flex-1 overflow-y-auto"
    >
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-gray-500">
          <p className="text-lg mb-2">No messages yet</p>
          <p className="text-sm">Start a conversation with the AI assistant</p>
        </div>
      )}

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
                {msg.content || msg.streaming ? (
                  <>
                    {msg.content}
                    {msg.streaming && (
                      <span className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </span>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};