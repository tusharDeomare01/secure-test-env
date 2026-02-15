import { cn } from '@/lib/utils';
import { Clock } from 'lucide-react';

interface TimerDisplayProps {
  formattedTime: string;
  remainingMs: number;
  isExpired: boolean;
}

export function TimerDisplay({
  formattedTime,
  remainingMs,
  isExpired,
}: TimerDisplayProps) {
  const isWarning = remainingMs < 5 * 60 * 1000 && remainingMs > 1 * 60 * 1000;
  const isCritical = remainingMs <= 1 * 60 * 1000;

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-lg font-bold transition-colors',
        {
          'bg-gray-100 text-gray-800': !isWarning && !isCritical && !isExpired,
          'bg-yellow-100 text-yellow-800 animate-pulse': isWarning,
          'bg-red-100 text-red-800 animate-pulse': isCritical || isExpired,
        }
      )}
    >
      <Clock className="h-5 w-5" />
      <span>{isExpired ? '00:00' : formattedTime}</span>
    </div>
  );
}
