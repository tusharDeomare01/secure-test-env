'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { EventLogger } from './useEventLogger';

interface TimerState {
  remainingMs: number;
  isRunning: boolean;
  isExpired: boolean;
}

export function useTimer(
  durationMinutes: number,
  logger: EventLogger,
  onExpire: () => void
) {
  const [state, setState] = useState<TimerState>(() => {
    // Recover from refresh
    if (typeof window !== 'undefined') {
      const savedRemaining = sessionStorage.getItem('timer_remaining');
      const savedLastTick = sessionStorage.getItem('timer_lastTick');
      if (savedRemaining && savedLastTick) {
        const elapsed = Date.now() - parseInt(savedLastTick, 10);
        const adjusted = Math.max(0, parseInt(savedRemaining, 10) - elapsed);
        return {
          remainingMs: adjusted,
          isRunning: true,
          isExpired: adjusted <= 0,
        };
      }
    }
    return {
      remainingMs: durationMinutes * 60 * 1000,
      isRunning: false,
      isExpired: false,
    };
  });

  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  const hasLoggedStartRef = useRef(false);

  const start = useCallback(() => {
    if (state.isRunning) return;
    if (!hasLoggedStartRef.current) {
      logger.log({ eventType: 'timer_start', metadata: { durationMinutes } });
      hasLoggedStartRef.current = true;
    }
    setState((prev) => ({ ...prev, isRunning: true }));
  }, [state.isRunning, logger, durationMinutes]);

  useEffect(() => {
    if (!state.isRunning || state.isExpired) return;

    const interval = setInterval(() => {
      setState((prev) => {
        const newRemaining = prev.remainingMs - 1000;
        if (newRemaining <= 0) {
          logger.log({ eventType: 'timer_expire', metadata: {} });
          setTimeout(() => onExpireRef.current(), 0);
          return { remainingMs: 0, isRunning: false, isExpired: true };
        }
        return { ...prev, remainingMs: newRemaining };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isRunning, state.isExpired, logger]);

  // Persist remaining time to sessionStorage
  useEffect(() => {
    if (state.isRunning && typeof window !== 'undefined') {
      sessionStorage.setItem('timer_remaining', String(state.remainingMs));
      sessionStorage.setItem('timer_lastTick', String(Date.now()));
    }
  }, [state.remainingMs, state.isRunning]);

  // Handle expired state on recovery
  useEffect(() => {
    if (state.isExpired && state.remainingMs <= 0) {
      onExpireRef.current();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const minutes = Math.floor(state.remainingMs / 60000);
  const seconds = Math.floor((state.remainingMs % 60000) / 1000);

  return {
    minutes,
    seconds,
    remainingMs: state.remainingMs,
    isRunning: state.isRunning,
    isExpired: state.isExpired,
    start,
    formattedTime: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  };
}
