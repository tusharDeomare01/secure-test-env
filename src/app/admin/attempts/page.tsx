'use client';

import { useState, useEffect } from 'react';
import { Shield, Eye, AlertTriangle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface AttemptSummary {
  _id: string;
  candidateName: string;
  status: string;
  durationMinutes: number;
  startedAt: string | null;
  submittedAt: string | null;
  isLocked: boolean;
  violationSummary: {
    totalViolations: number;
    copyAttempts: number;
    pasteAttempts: number;
    cutAttempts: number;
    rightClickAttempts: number;
    fullscreenExits: number;
    tabSwitches: number;
  };
  createdAt: string;
}

export default function AdminAttemptsPage() {
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAttempts() {
      try {
        const res = await fetch('/api/attempts');
        const data = await res.json();
        setAttempts(data);
      } catch (err) {
        console.error('Failed to fetch attempts:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAttempts();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'submitted':
        return 'bg-green-100 text-green-800';
      case 'auto_submitted':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'submitted':
        return 'Submitted';
      case 'auto_submitted':
        return 'Auto-Submitted';
      case 'not_started':
        return 'Not Started';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
          </div>
          <a
            href="/"
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            Back to Home
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            All Attempts ({attempts.length})
          </h2>
          <button
            onClick={() => window.location.reload()}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading attempts...</p>
          </div>
        ) : attempts.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <Shield className="mx-auto mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">No attempts yet</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Violations</th>
                  <th className="px-4 py-3">Started</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Locked</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {attempts.map((attempt) => (
                  <tr key={attempt._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {attempt.candidateName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(attempt.status)}`}
                      >
                        {getStatusLabel(attempt.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {attempt.violationSummary.totalViolations > 0 && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                        <span
                          className={
                            attempt.violationSummary.totalViolations > 0
                              ? 'font-medium text-red-700'
                              : 'text-gray-500'
                          }
                        >
                          {attempt.violationSummary.totalViolations}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {attempt.startedAt
                        ? formatDate(attempt.startedAt)
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {attempt.submittedAt
                        ? formatDate(attempt.submittedAt)
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {attempt.isLocked ? (
                        <span className="text-xs text-green-600 font-medium">
                          Locked
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Open</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`/admin/attempts/${attempt._id}`}
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        <Eye className="h-4 w-4" />
                        View Logs
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
