import { useEffect, useState, useRef, useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { WebSocketMessage } from '../types';

export function useWebSocket(url: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const reconnectAttempts = useRef(0);
  const { updateLastMessage, setConnected, setError, setMessageComplete, addMessage } = useChatStore();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setIsConnecting(true);
    console.log('Connecting to WebSocket:', url);

    const ws = new WebSocket(url);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setIsConnecting(false);
      setConnected(true);
      setError(null);
      reconnectAttempts.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const data: WebSocketMessage = JSON.parse(event.data);
        console.log('WebSocket message:', data);

        switch (data.type) {
          case 'connected':
            console.log('Backend said:', data.message);
            break;

          case 'ai-thinking':
            // AI is thinking - show in UI if needed
            console.log('AI is thinking...');
            break;

          case 'ai-response':
          case 'ai-chunk':
            if (data.data) {
              updateLastMessage(data.data);
            }
            setMessageComplete();
            break;

          case 'ai-complete':
            setMessageComplete();
            break;

          case 'error':
            console.error('Backend error:', data.error);
            setError(data.error || 'An error occurred');

            // Add error message to chat
            addMessage({
              id: Date.now().toString(),
              role: 'assistant',
              content: `❌ Error: ${data.error}`,
              streaming: false,
            });
            break;

          case 'pong':
            console.log('Pong received');
            break;

          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onclose = (event) => {
      console.log('WebSocket closed:', event.code, event.reason);
      setIsConnected(false);
      setIsConnecting(false);
      setConnected(false);

      // Auto-reconnect with exponential backoff
      if (reconnectAttempts.current < 5) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current + 1})`);

        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttempts.current++;
          connect();
        }, delay);
      } else {
        setError('Connection lost. Please refresh the page.');
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnecting(false);
    };

    wsRef.current = ws;
  }, [url, updateLastMessage, setConnected, setError, setMessageComplete, addMessage]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const send = useCallback((message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(message);
      setError(null); // Clear any previous errors
    } else {
      console.warn('WebSocket not connected, cannot send message');
      setError('Not connected to server. Please wait or refresh.');
    }
  }, [setError]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
  }, []);

  return { send, isConnected, isConnecting, disconnect };
}