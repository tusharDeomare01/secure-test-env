'use client';

import { useState } from 'react';
import { useTestSession } from '@/contexts/TestSessionContext';
import { useEnforcement } from '@/contexts/EnforcementContext';
import { useEventLogger } from '@/hooks/useEventLogger';
import { useTimer } from '@/hooks/useTimer';
import { QuestionCard } from './QuestionCard';
import { QuestionNavigation } from './QuestionNavigation';
import { TimerDisplay } from '@/components/ui/timer-display';
import { Button } from '@/components/ui/button';
import { Shield, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';

export function AssessmentShell() {
  const {
    attemptId,
    candidateName,
    questions,
    answers,
    currentQuestionIndex,
    status,
    durationMinutes,
    setAnswer,
    setCurrentQuestionIndex,
    submitTest,
    autoSubmitTest,
  } = useTestSession();

  const { totalViolations } = useEnforcement();
  const logger = useEventLogger(attemptId);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  const timer = useTimer(durationMinutes, logger, async () => {
    await logger.flush();
    await autoSubmitTest();
  });

  // Start timer on mount
  if (!timer.isRunning && !timer.isExpired && status === 'in_progress') {
    timer.start();
  }

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerChange = (answer: string) => {
    if (!currentQuestion) return;
    setAnswer(currentQuestion._id, answer);
    logger.log({
      eventType: 'answer_change',
      questionId: currentQuestion._id,
      metadata: {
        questionType: currentQuestion.type,
        hasAnswer: !!answer,
      },
    });
  };

  const handleSubmit = async () => {
    logger.log({ eventType: 'test_submit', metadata: {} });
    await logger.flush();
    await submitTest();
  };

  const answeredCount = questions.filter((q) => !!answers[q._id]).length;

  if (status === 'submitted' || status === 'auto_submitted') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-md rounded-xl border bg-white p-8 text-center shadow-lg">
          <div className="mb-4 flex justify-center">
            <Shield className="h-16 w-16 text-green-500" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900">
            {status === 'auto_submitted'
              ? 'Time Expired - Test Auto-Submitted'
              : 'Test Submitted Successfully'}
          </h2>
          <p className="mb-4 text-gray-600">
            Thank you, {candidateName}. Your assessment has been recorded and locked.
          </p>
          <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
            <p>
              Questions answered: {answeredCount}/{questions.length}
            </p>
            <p>Total violations recorded: {totalViolations}</p>
          </div>
          <a
            href="/"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Return Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-blue-600" />
            <div>
              <h1 className="text-sm font-semibold text-gray-900">
                Secure Assessment
              </h1>
              <p className="text-xs text-gray-500">{candidateName}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {totalViolations > 0 && (
              <div className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-700">
                <AlertTriangle className="h-4 w-4" />
                <span>{totalViolations} violation{totalViolations > 1 ? 's' : ''}</span>
              </div>
            )}
            <TimerDisplay
              formattedTime={timer.formattedTime}
              remainingMs={timer.remainingMs}
              isExpired={timer.isExpired}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
          {/* Question Area */}
          <div>
            {currentQuestion && (
              <QuestionCard
                question={currentQuestion}
                answer={answers[currentQuestion._id] || ''}
                onAnswerChange={handleAnswerChange}
                questionNumber={currentQuestionIndex + 1}
              />
            )}

            {/* Navigation Buttons */}
            <div className="mt-6 flex items-center justify-between">
              <Button
                variant="secondary"
                onClick={() =>
                  setCurrentQuestionIndex(
                    Math.max(0, currentQuestionIndex - 1)
                  )
                }
                disabled={currentQuestionIndex === 0}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              {currentQuestionIndex < questions.length - 1 ? (
                <Button
                  onClick={() =>
                    setCurrentQuestionIndex(currentQuestionIndex + 1)
                  }
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => setShowConfirmSubmit(true)}
                >
                  Submit Test
                </Button>
              )}
            </div>

            {/* Submit Confirmation */}
            {showConfirmSubmit && (
              <div className="mt-4 rounded-xl border border-yellow-200 bg-yellow-50 p-6">
                <h3 className="mb-2 font-semibold text-yellow-800">
                  Confirm Submission
                </h3>
                <p className="mb-4 text-sm text-yellow-700">
                  You have answered {answeredCount} of {questions.length} questions.
                  {answeredCount < questions.length &&
                    ` ${questions.length - answeredCount} question(s) are unanswered.`}{' '}
                  Once submitted, you cannot modify your answers.
                </p>
                <div className="flex gap-3">
                  <Button variant="danger" onClick={handleSubmit}>
                    Confirm Submit
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setShowConfirmSubmit(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <QuestionNavigation
              questions={questions}
              answers={answers}
              currentIndex={currentQuestionIndex}
              onNavigate={setCurrentQuestionIndex}
            />

            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h4 className="mb-2 text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Progress
              </h4>
              <div className="mb-2 h-2 rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all"
                  style={{
                    width: `${questions.length > 0 ? (answeredCount / questions.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-gray-500">
                {answeredCount}/{questions.length} answered
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
