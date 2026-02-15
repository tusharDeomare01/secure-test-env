'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { Question, Attempt } from '@/types/assessment';

interface TestSessionContextType {
  attemptId: string;
  candidateName: string;
  questions: Question[];
  answers: Record<string, string>;
  currentQuestionIndex: number;
  status: Attempt['status'];
  durationMinutes: number;
  isLoading: boolean;
  error: string | null;
  setAnswer: (questionId: string, answer: string) => void;
  setCurrentQuestionIndex: (index: number) => void;
  submitTest: () => Promise<void>;
  autoSubmitTest: () => Promise<void>;
}

const TestSessionContext = createContext<TestSessionContextType | null>(null);

export function TestSessionProvider({
  attemptId,
  children,
}: {
  attemptId: string;
  children: ReactNode;
}) {
  const [candidateName, setCandidateName] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [status, setStatus] = useState<Attempt['status']>('in_progress');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;

    async function fetchAttempt() {
      try {
        const res = await fetch(`/api/attempts/${attemptId}`);
        if (!res.ok) throw new Error('Failed to fetch attempt');
        const data = await res.json();

        setCandidateName(data.candidateName);
        setQuestions(data.questions || []);
        setDurationMinutes(data.durationMinutes);
        setStatus(data.status);

        if (data.answers) {
          const answersObj: Record<string, string> = {};
          if (data.answers instanceof Map) {
            data.answers.forEach((val: string, key: string) => {
              answersObj[key] = val;
            });
          } else if (typeof data.answers === 'object') {
            Object.entries(data.answers).forEach(([key, val]) => {
              answersObj[key] = val as string;
            });
          }
          setAnswers(answersObj);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    }

    fetchAttempt();
  }, [attemptId]);

  const setAnswer = useCallback((questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  }, []);

  const submitTest = useCallback(async () => {
    try {
      await fetch(`/api/attempts/${attemptId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, status: 'submitted' }),
      });

      await fetch(`/api/attempts/${attemptId}/lock`, {
        method: 'PATCH',
      });

      setStatus('submitted');

      // Clear timer data
      sessionStorage.removeItem('timer_remaining');
      sessionStorage.removeItem('timer_lastTick');

      // Exit fullscreen
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (err) {
      console.error('Submit failed:', err);
    }
  }, [attemptId, answers]);

  const autoSubmitTest = useCallback(async () => {
    try {
      await fetch(`/api/attempts/${attemptId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, status: 'auto_submitted' }),
      });

      await fetch(`/api/attempts/${attemptId}/lock`, {
        method: 'PATCH',
      });

      setStatus('auto_submitted');

      sessionStorage.removeItem('timer_remaining');
      sessionStorage.removeItem('timer_lastTick');

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (err) {
      console.error('Auto-submit failed:', err);
    }
  }, [attemptId, answers]);

  return (
    <TestSessionContext.Provider
      value={{
        attemptId,
        candidateName,
        questions,
        answers,
        currentQuestionIndex,
        status,
        durationMinutes,
        isLoading,
        error,
        setAnswer,
        setCurrentQuestionIndex,
        submitTest,
        autoSubmitTest,
      }}
    >
      {children}
    </TestSessionContext.Provider>
  );
}

export function useTestSession() {
  const context = useContext(TestSessionContext);
  if (!context) {
    throw new Error('useTestSession must be used within a TestSessionProvider');
  }
  return context;
}
