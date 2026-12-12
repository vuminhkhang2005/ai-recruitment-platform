import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Client, StompSubscription } from '@stomp/stompjs';
import { isJwtExpired, refreshAccessToken, tokens } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { MessageDto, NotificationItem, ReadReceiptDto } from '../lib/types';

function safeUnsubscribe(client: Client | null, sub: StompSubscription | null | undefined) {
  if (!sub || !client || !client.connected) return;
  try {
    sub.unsubscribe();
  } catch {
    // Socket already closed during reconnect/logout
  }
}

interface RealtimeContextValue {
  connected: boolean;
  subscribeToThread: (
    applicationId: number,
    onMessage: (msg: MessageDto) => void,
    onReadReceipt?: (receipt: ReadReceiptDto) => void
  ) => () => void;
  subscribeToUserMessages: (
    onMessage: (msg: MessageDto) => void,
    onReadReceipt?: (receipt: ReadReceiptDto) => void
  ) => () => void;
  subscribeToNotifications: (onNotification: (notif: NotificationItem) => void) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue>({
  connected: false,
  subscribeToThread: () => () => {},
  subscribeToUserMessages: () => () => {},
  subscribeToNotifications: () => () => {},
});

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    const token = tokens.access;
    if (!token || !userId) {
      if (clientRef.current) {
        void clientRef.current.deactivate();
        clientRef.current = null;
      }
      setConnected(false);
      return;
    }

    let cancelled = false;
    let activeClient: Client | null = null;

    const connect = async () => {
      // Lazy-load @stomp/stompjs only for authenticated sessions
      const { Client: StompClient } = await import('@stomp/stompjs');
      if (cancelled) return;

      const loc = window.location;
      const protocol = loc.protocol === 'https:' ? 'wss:' : 'ws:';
      const brokerURL = `${protocol}//${loc.host}/ws`;

      let failedAttempts = 0;

      const client = new StompClient({
        brokerURL,
        reconnectDelay: 5000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
        beforeConnect: async () => {
          let current = tokens.access;
          if (current && (isJwtExpired(current) || failedAttempts >= 2)) {
            const refreshed = await refreshAccessToken();
            current = refreshed ? tokens.access : null;
            failedAttempts = 0;
          }
          if (!current) {
            void client.deactivate();
            return;
          }
          client.connectHeaders = { Authorization: `Bearer ${current}` };
        },
        onConnect: () => {
          failedAttempts = 0;
          if (!cancelled) setConnected(true);
        },
        onDisconnect: () => {
          if (!cancelled) setConnected(false);
        },
        onWebSocketClose: () => {
          if (!client.connected) failedAttempts += 1;
          if (!cancelled) setConnected(false);
        },
        onStompError: (frame) => {
          failedAttempts += 1;
          console.warn('STOMP protocol error:', frame.headers['message']);
        },
      });

      activeClient = client;
      clientRef.current = client;
      client.activate();
    };

    void connect();

    return () => {
      cancelled = true;
      if (activeClient) {
        void activeClient.deactivate();
      }
      if (clientRef.current === activeClient) {
        clientRef.current = null;
      }
      setConnected(false);
    };
  }, [userId]);

  const subscribeToThread = useCallback(
    (
      applicationId: number,
      onMessage: (msg: MessageDto) => void,
      onReadReceipt?: (receipt: ReadReceiptDto) => void
    ) => {
      const client = clientRef.current;
      if (!client || !connected || !client.connected) return () => {};

      const msgSub = client.subscribe(`/topic/applications/${applicationId}`, (frame) => {
        try {
          const data = JSON.parse(frame.body);
          onMessage(data);
        } catch (e) {
          console.error('Failed to parse incoming message:', e);
        }
      });

      const readSub = onReadReceipt
        ? client.subscribe(`/topic/applications/${applicationId}/read`, (frame) => {
            try {
              const data = JSON.parse(frame.body);
              onReadReceipt(data);
            } catch (e) {
              console.error('Failed to parse read receipt:', e);
            }
          })
        : null;

      return () => {
        safeUnsubscribe(client, msgSub);
        safeUnsubscribe(client, readSub);
      };
    },
    [connected]
  );

  const subscribeToUserMessages = useCallback(
    (
      onMessage: (msg: MessageDto) => void,
      onReadReceipt?: (receipt: ReadReceiptDto) => void
    ) => {
      const client = clientRef.current;
      if (!client || !connected || !client.connected) return () => {};

      const msgSub = client.subscribe('/user/queue/messages', (frame) => {
        try {
          const data = JSON.parse(frame.body);
          onMessage(data);
        } catch (e) {
          console.error('Failed to parse user queue message:', e);
        }
      });

      const readSub = onReadReceipt
        ? client.subscribe('/user/queue/messages-read', (frame) => {
            try {
              const data = JSON.parse(frame.body);
              onReadReceipt(data);
            } catch (e) {
              console.error('Failed to parse user queue read receipt:', e);
            }
          })
        : null;

      return () => {
        safeUnsubscribe(client, msgSub);
        safeUnsubscribe(client, readSub);
      };
    },
    [connected]
  );

  const subscribeToNotifications = useCallback(
    (onNotification: (notif: NotificationItem) => void) => {
      const client = clientRef.current;
      if (!client || !connected || !client.connected) return () => {};

      const sub = client.subscribe('/user/queue/notifications', (frame) => {
        try {
          const data = JSON.parse(frame.body);
          onNotification(data);
        } catch (e) {
          console.error('Failed to parse incoming notification:', e);
        }
      });

      return () => safeUnsubscribe(client, sub);
    },
    [connected]
  );

  const value = useMemo(
    () => ({ connected, subscribeToThread, subscribeToUserMessages, subscribeToNotifications }),
    [connected, subscribeToThread, subscribeToUserMessages, subscribeToNotifications]
  );

  return (
    <RealtimeContext.Provider value={value}>
      {children}
    </RealtimeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useRealtime = () => useContext(RealtimeContext);
