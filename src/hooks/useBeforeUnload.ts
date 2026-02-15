'use client';

import { useEffect } from 'react';
import { EventLogger } from './useEventLogger';

export function useBeforeUnload(logger: EventLogger) {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      logger.log({
        eventType: 'page_unload',
        metadata: {},
      });

      e.preventDefault();
      e.returnValue = 'Are you sure you want to leave? Your progress may be lost.';
      return e.returnValue;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [logger]);
}
