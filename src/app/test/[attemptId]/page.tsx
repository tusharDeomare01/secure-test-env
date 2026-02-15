'use client';

import { useTestSession } from '@/contexts/TestSessionContext';
import { AssessmentShell } from '@/components/assessment/AssessmentShell';
import { Shield } from 'lucide-react';

export default function TestPage() {
  const { isLoading, error } = useTestSession();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Shield className="mx-auto mb-4 h-12 w-12 animate-pulse text-blue-600" />
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-md rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <h2 className="mb-2 text-xl font-bold text-red-800">Error</h2>
          <p className="mb-4 text-red-600">{error}</p>
          <a
            href="/"
            className="inline-block rounded-lg bg-red-600 px-6 py-2 text-white hover:bg-red-700"
          >
            Return Home
          </a>
        </div>
      </div>
    );
  }

  return <AssessmentShell />;
}
