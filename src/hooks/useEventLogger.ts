'use client';

import { useRef, useCallback, useEffect } from 'react';
import { OfflineStore } from '@/lib/offline-store';
import { ProctorEvent, RawEventInput } from '@/types/events';
import { BATCH_INTERVAL_MS, BATCH_SIZE_LIMIT } from '@/lib/constants';

export interface EventLogger {
  log: (event: RawEventInput) => void;
  flush: () => Promise<void>;
}

async function sendToBackend(attemptId: string, events: ProctorEvent[]) {
  const response = await fetch(`/api/attempts/${attemptId}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events }),
  });
  if (!response.ok) {
    throw new Error(`Event flush failed: ${response.status}`);
  }
}

export function useEventLogger(attemptId: string): EventLogger {
  const bufferRef = useRef<ProctorEvent[]>([]);
  const offlineStoreRef = useRef<OfflineStore | null>(null);
  const attemptIdRef = useRef(attemptId);
  attemptIdRef.current = attemptId;

  useEffect(() => {
    if (!attemptId) return;

    const store = new OfflineStore(attemptId);
    offlineStoreRef.current = store;

    store.init().then(() => {
      store.getAll().then((orphaned) => {
        if (orphaned.length > 0) {
          sendToBackend(attemptId, orphaned)
            .then(() => store.clear())
            .catch(() => {});
        }
      });
    });
  }, [attemptId]);

  const flushInternal = useCallback(async () => {
    if (bufferRef.current.length === 0) return;

    const batch = [...bufferRef.current];
    bufferRef.current = [];

    try {
      await sendToBackend(attemptIdRef.current, batch);
      await offlineStoreRef.current?.clear();
    } catch (error) {
      bufferRef.current = [...batch, ...bufferRef.current];
      console.error('Failed to flush events:', error);
    }
  }, []);

  const log = useCallback(
    (input: RawEventInput) => {
      const event: ProctorEvent = {
        eventType: input.eventType,
        timestamp: new Date().toISOString(),
        attemptId: attemptIdRef.current,
        questionId: input.questionId ?? null,
        metadata: {
          browser:
            typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
          focusState:
            typeof document !== 'undefined' ? document.visibilityState : 'unknown',
          ...(input.metadata || {}),
        },
      };

      bufferRef.current.push(event);
      offlineStoreRef.current?.add(event);

      if (bufferRef.current.length >= BATCH_SIZE_LIMIT) {
        flushInternal();
      }
    },
    [flushInternal]
  );

  useEffect(() => {
    const interval = setInterval(flushInternal, BATCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [flushInternal]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (bufferRef.current.length > 0) {
        const payload = JSON.stringify({ events: bufferRef.current });
        navigator.sendBeacon(
          `/api/attempts/${attemptIdRef.current}/events`,
          payload
        );
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const flush = useCallback(async () => {
    await flushInternal();
  }, [flushInternal]);

  return { log, flush };
}
