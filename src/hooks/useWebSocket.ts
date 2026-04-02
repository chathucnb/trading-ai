'use client';

import { useEffect, useRef, useCallback } from 'react';
import { usePriceStore } from '@/store/priceStore';
import { useNewsStore } from '@/store/newsStore';
import { useAgentStore } from '@/store/agentStore';
import type { ServerMessage } from '@/types/forex/websocket';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3000/ws';

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const updatePrice = usePriceStore((s) => s.updatePrice);
  const addNewsEvent = useNewsStore((s) => s.addEvent);
  const { addReasoning, updateAgentStatus, addVerifiedSignal } = useAgentStore();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onmessage = (ev) => {
      try {
        const msg: ServerMessage = JSON.parse(ev.data);

        switch (msg.type) {
          case 'PRICE_UPDATE':
            updatePrice(msg.symbol, msg.bid, msg.ask);
            break;
          case 'PING':
            ws.send(JSON.stringify({ type: 'PONG' }));
            break;
          case 'NEWS_EVENT':
            addNewsEvent(msg.data);
            break;
          case 'AGENT_REASONING':
            addReasoning(msg.data);
            break;
          case 'AGENT_STATUS':
            updateAgentStatus(msg.agentName, msg.status);
            break;
          case 'VERIFIED_SIGNAL':
            addVerifiedSignal(msg.data);
            break;
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => {
      reconnectTimer.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();
  }, [updatePrice, addNewsEvent, addReasoning, updateAgentStatus, addVerifiedSignal]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const subscribe = useCallback((pairs: string[]) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'SUBSCRIBE', pairs }));
    }
  }, []);

  return { subscribe };
}
