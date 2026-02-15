'use client';

import { Question } from '@/types/assessment';

interface QuestionCardProps {
  question: Question;
  answer: string;
  onAnswerChange: (answer: string) => void;
  questionNumber: number;
}

export function QuestionCard({
  question,
  answer,
  onAnswerChange,
  questionNumber,
}: QuestionCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <span className="text-sm font-medium text-blue-600">
          Question {questionNumber}
        </span>
        <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
          {question.type === 'mcq' ? 'Multiple Choice' : 'Written Response'}
        </span>
      </div>

      <h3 className="mb-6 text-lg font-medium text-gray-900">{question.text}</h3>

      {question.type === 'mcq' && question.options ? (
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <label
              key={index}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                answer === option
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name={`question-${question._id}`}
                value={option}
                checked={answer === option}
                onChange={() => onAnswerChange(option)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">{option}</span>
            </label>
          ))}
        </div>
      ) : (
        <textarea
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder="Type your answer here..."
          rows={6}
          className="w-full rounded-lg border border-gray-300 p-4 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 resize-y"
        />
      )}
    </div>
  );
}
