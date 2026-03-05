import { useEffect, useState, useRef, useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { WebSocketMessage } from '../types';

export function useWebSocket(url: string) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const { updateLastMessage, setConnected } = useChatStore();

  useEffect(() => {
    const connect = () => {
      console.log('Connecting to WebSocket:', url);
      const ws = new WebSocket(url);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data: WebSocketMessage = JSON.parse(event.data);
          console.log('WebSocket message:', data);

          switch (data.type) {
            case 'ai-response':
        case 'ai-chunk':
              updateLastMessage(data.data || '');
              break;
            case 'ai-complete':
              // Streaming complete
              break;
            case 'task-progress':
              // Handle task progress updates
              break;
            case 'task-complete':
              // Handle task completion
              break;
            default:
              break;
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        setConnected(false);

        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('Attempting to reconnect...');
          connect();
        }, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      wsRef.current = ws;
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [url, updateLastMessage, setConnected]);

  const send = useCallback((message: string) => {
    if (wsRef.current && isConnected) {
      wsRef.current.send(message);
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }, [isConnected]);

  return { send, isConnected };
}