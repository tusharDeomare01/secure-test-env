'use client';

import { useEffect } from 'react';
import { useTestSession } from '@/contexts/TestSessionContext';
import { useEnforcement } from '@/contexts/EnforcementContext';
import { useEventLogger } from '@/hooks/useEventLogger';
import { useClipboardGuard } from '@/hooks/useClipboardGuard';
import { useFullscreenGuard } from '@/hooks/useFullscreenGuard';
import { useTabFocusGuard } from '@/hooks/useTabFocusGuard';
import { useBeforeUnload } from '@/hooks/useBeforeUnload';
import { FullscreenOverlay } from './FullscreenOverlay';

export function TestGuardProvider({ children }: { children: React.ReactNode }) {
  const { attemptId, status } = useTestSession();
  const { isFullscreen, setIsFullscreen, incrementViolation } = useEnforcement();

  const logger = useEventLogger(attemptId);

  const isActive = status === 'in_progress';

  // Only activate guards during active test
  useClipboardGuard(logger, incrementViolation);
  useFullscreenGuard(logger, setIsFullscreen, incrementViolation);
  useTabFocusGuard(logger, incrementViolation);
  useBeforeUnload(logger);

  // Log test start
  useEffect(() => {
    if (attemptId && isActive) {
      logger.log({ eventType: 'test_start', metadata: {} });
    }
  }, [attemptId, isActive, logger]);

  return (
    <>
      {!isFullscreen && isActive && <FullscreenOverlay />}
      {children}
    </>
  );
}
