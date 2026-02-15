'use client';

import { useEffect, useCallback } from 'react';
import { EventLogger } from './useEventLogger';

export function useFullscreenGuard(
  logger: EventLogger,
  setIsFullscreen: (val: boolean) => void,
  incrementViolation: (type: string) => void
) {
  const enterFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
  }, []);

  useEffect(() => {
    enterFullscreen();

    const handleFullscreenChange = () => {
      const isFs = !!document.fullscreenElement;
      setIsFullscreen(isFs);

      if (!isFs) {
        logger.log({
          eventType: 'fullscreen_exit',
          metadata: {},
        });
        incrementViolation('fullscreen_exit');
      } else {
        logger.log({
          eventType: 'fullscreen_enter',
          metadata: {},
        });
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    setIsFullscreen(!!document.fullscreenElement);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [enterFullscreen, logger, setIsFullscreen, incrementViolation]);

  return { enterFullscreen };
}
