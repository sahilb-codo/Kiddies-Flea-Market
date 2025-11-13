import { useEffect, useRef, useState } from "react";
import { useAuth } from "./useAuth";
import { Capacitor } from "@capacitor/core";
import { getApiBaseUrl } from "@/lib/config";

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export function useWebSocket() {
  const { user } = useAuth();
  const ws = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Determine WebSocket URL based on platform
    let wsUrl: string;
    
    if (Capacitor.isNativePlatform()) {
      // For native apps, use the API base URL
      const baseUrl = getApiBaseUrl();
      const protocol = baseUrl.startsWith('https') ? 'wss:' : 'ws:';
      // Remove http/https and add ws/wss protocol
      const host = baseUrl.replace(/^https?:\/\//, '');
      wsUrl = `${protocol}//${host}/ws`;
    } else {
      // For web, use same origin
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      wsUrl = `${protocol}//${window.location.host}/ws`;
    }
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      setIsConnected(true);
      // Authenticate with the WebSocket server
      ws.current?.send(JSON.stringify({
        type: "auth",
        userId: user.id,
      }));
    };

    ws.current.onclose = () => {
      setIsConnected(false);
    };

    ws.current.onerror = (error) => {
      console.error("WebSocket error:", error);
      setIsConnected(false);
    };

    return () => {
      ws.current?.close();
    };
  }, [user]);

  const sendMessage = (message: WebSocketMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  };

  const onMessage = (callback: (message: WebSocketMessage) => void) => {
    if (ws.current) {
      ws.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          callback(message);
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };
    }
  };

  return {
    isConnected,
    sendMessage,
    onMessage,
  };
}
