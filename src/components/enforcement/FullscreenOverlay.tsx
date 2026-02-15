'use client';

import { Maximize2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function FullscreenOverlay() {
  const handleEnterFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="mx-4 max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl">
        <div className="mb-4 flex justify-center">
          <div className="rounded-full bg-yellow-100 p-4">
            <AlertTriangle className="h-10 w-10 text-yellow-600" />
          </div>
        </div>
        <h2 className="mb-2 text-xl font-bold text-gray-900">
          Fullscreen Required
        </h2>
        <p className="mb-6 text-gray-600">
          You must be in fullscreen mode to continue your assessment. This is
          required to maintain the integrity of the test environment.
        </p>
        <Button
          onClick={handleEnterFullscreen}
          size="lg"
          className="w-full"
        >
          <Maximize2 className="mr-2 h-5 w-5" />
          Return to Fullscreen
        </Button>
        <p className="mt-4 text-xs text-gray-400">
          This action has been logged for review.
        </p>
      </div>
    </div>
  );
}
