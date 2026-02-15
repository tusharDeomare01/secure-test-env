'use client';

import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { EventLogger } from './useEventLogger';

export function useTabFocusGuard(
  logger: EventLogger,
  incrementViolation: (type: string) => void
) {
  const blurTimestampRef = useRef<number | null>(null);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        blurTimestampRef.current = Date.now();
        logger.log({
          eventType: 'tab_hidden',
          metadata: { visibilityState: document.visibilityState },
        });
        incrementViolation('tab_hidden');
      } else {
        const awayDuration = blurTimestampRef.current
          ? Date.now() - blurTimestampRef.current
          : 0;
        blurTimestampRef.current = null;
        logger.log({
          eventType: 'tab_visible',
          metadata: {
            visibilityState: document.visibilityState,
            awayDurationMs: awayDuration,
          },
        });
        toast.error(
          `Tab switch detected! You were away for ${Math.round(awayDuration / 1000)}s.`,
          { id: 'tab-switch', duration: 3000 }
        );
      }
    };

    const handleBlur = () => {
      if (blurTimestampRef.current === null) {
        blurTimestampRef.current = Date.now();
      }
      logger.log({
        eventType: 'window_blur',
        metadata: {},
      });
    };

    const handleFocus = () => {
      const awayDuration = blurTimestampRef.current
        ? Date.now() - blurTimestampRef.current
        : 0;
      blurTimestampRef.current = null;
      logger.log({
        eventType: 'window_focus',
        metadata: { awayDurationMs: awayDuration },
      });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [logger, incrementViolation]);
}
