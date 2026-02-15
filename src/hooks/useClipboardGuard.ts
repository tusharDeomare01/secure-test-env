'use client';

import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { EventLogger } from './useEventLogger';
import { ProctorEventType } from '@/types/events';

export function useClipboardGuard(
  logger: EventLogger,
  incrementViolation: (type: string) => void
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMeta = e.ctrlKey || e.metaKey;
      if (isMeta && ['c', 'v', 'x'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();

        const eventMap: Record<string, ProctorEventType> = {
          c: 'copy_attempt',
          v: 'paste_attempt',
          x: 'cut_attempt',
        };
        const actionMap: Record<string, string> = {
          c: 'Copy',
          v: 'Paste',
          x: 'Cut',
        };
        const eventType = eventMap[e.key.toLowerCase()];
        const action = actionMap[e.key.toLowerCase()];

        logger.log({
          eventType,
          metadata: {
            key: e.key,
            target: (e.target as HTMLElement)?.tagName,
          },
        });
        incrementViolation(eventType);
        toast.error(`${action} is disabled during the assessment.`, {
          id: `clipboard-${eventType}`,
          duration: 2000,
        });
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logger.log({
        eventType: 'right_click_attempt',
        metadata: { x: e.clientX, y: e.clientY },
      });
      incrementViolation('right_click_attempt');
      toast.error('Right-click is disabled during the assessment.', {
        id: 'clipboard-contextmenu',
        duration: 2000,
      });
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
    };
    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
    };
    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    // Disable text selection globally, but re-enable for form fields
    document.body.style.userSelect = 'none';
    const style = document.createElement('style');
    style.id = 'clipboard-guard-styles';
    style.textContent =
      'input, textarea, [contenteditable] { user-select: text !important; -webkit-user-select: text !important; }';
    document.head.appendChild(style);

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('copy', handleCopy, true);
    document.addEventListener('paste', handlePaste, true);
    document.addEventListener('cut', handleCut, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('copy', handleCopy, true);
      document.removeEventListener('paste', handlePaste, true);
      document.removeEventListener('cut', handleCut, true);
      document.body.style.userSelect = '';
      const existingStyle = document.getElementById('clipboard-guard-styles');
      if (existingStyle) existingStyle.remove();
    };
  }, [logger, incrementViolation]);
}
