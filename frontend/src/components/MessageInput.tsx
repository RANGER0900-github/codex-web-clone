import React, { useState, useRef, KeyboardEvent } from 'react';

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSend, disabled }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !disabled) {
      onSend(value.trim());
      setValue('');
      // Focus back on input after sending
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="message-input p-4 border-t border-gray-700 bg-gray-800"
    >
      <div className="flex gap-3 max-w-4xl mx-auto">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Connecting...' : 'Type your message...'}
          disabled={disabled}
          className="flex-1 px-4 py-3 bg-gray-900 border border-gray-600 rounded-lg
                     text-white placeholder-gray-500
                     focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                     disabled:bg-gray-800 disabled:cursor-not-allowed
                     transition-colors"
          autoFocus
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg
                     hover:bg-blue-700 active:bg-blue-800
                     disabled:bg-gray-600 disabled:cursor-not-allowed
                     transition-colors duration-150"
        >
          Send
        </button>
      </div>
      <div className="text-center mt-2 text-xs text-gray-500 max-w-4xl mx-auto">
        Press Enter to send, Shift+Enter for new line
      </div>
    </form>
  );
};