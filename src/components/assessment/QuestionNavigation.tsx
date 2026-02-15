'use client';

import { cn } from '@/lib/utils';
import { Question } from '@/types/assessment';

interface QuestionNavigationProps {
  questions: Question[];
  answers: Record<string, string>;
  currentIndex: number;
  onNavigate: (index: number) => void;
}

export function QuestionNavigation({
  questions,
  answers,
  currentIndex,
  onNavigate,
}: QuestionNavigationProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h4 className="mb-3 text-sm font-semibold text-gray-700 uppercase tracking-wide">
        Questions
      </h4>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, index) => {
          const isAnswered = !!answers[q._id];
          const isCurrent = index === currentIndex;

          return (
            <button
              key={q._id}
              onClick={() => onNavigate(index)}
              className={cn(
                'flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors',
                {
                  'bg-blue-600 text-white': isCurrent,
                  'bg-green-100 text-green-800 hover:bg-green-200':
                    isAnswered && !isCurrent,
                  'bg-gray-100 text-gray-600 hover:bg-gray-200':
                    !isAnswered && !isCurrent,
                }
              )}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      <div className="mt-4 space-y-1 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded bg-blue-600" />
          Current
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded bg-green-100" />
          Answered
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded bg-gray-100" />
          Unanswered
        </div>
      </div>
    </div>
  );
}
