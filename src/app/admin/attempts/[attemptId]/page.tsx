'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Shield,
  ArrowLeft,
  Copy,
  Scissors,
  ClipboardPaste,
  MousePointer,
  Maximize2,
  MonitorOff,
  Eye,
  Timer,
  FileText,
  Lock,
} from 'lucide-react';
import { formatDate, formatTime } from '@/lib/utils';
import { EVENT_SEVERITY } from '@/lib/constants';
import { ProctorEvent } from '@/types/events';

interface AttemptDetail {
  _id: string;
  candidateName: string;
  status: string;
  durationMinutes: number;
  startedAt: string | null;
  submittedAt: string | null;
  isLocked: boolean;
  lockedAt: string | null;
  violationSummary: {
    totalViolations: number;
    copyAttempts: number;
    pasteAttempts: number;
    cutAttempts: number;
    rightClickAttempts: number;
    fullscreenExits: number;
    tabSwitches: number;
  };
}

const EVENT_ICONS: Record<string, React.ReactNode> = {
  copy_attempt: <Copy className="h-4 w-4" />,
  paste_attempt: <ClipboardPaste className="h-4 w-4" />,
  cut_attempt: <Scissors className="h-4 w-4" />,
  right_click_attempt: <MousePointer className="h-4 w-4" />,
  fullscreen_exit: <MonitorOff className="h-4 w-4" />,
  fullscreen_enter: <Maximize2 className="h-4 w-4" />,
  tab_hidden: <Eye className="h-4 w-4" />,
  tab_visible: <Eye className="h-4 w-4" />,
  window_blur: <Eye className="h-4 w-4" />,
  window_focus: <Eye className="h-4 w-4" />,
  timer_start: <Timer className="h-4 w-4" />,
  timer_expire: <Timer className="h-4 w-4" />,
  test_start: <FileText className="h-4 w-4" />,
  test_submit: <FileText className="h-4 w-4" />,
  test_auto_submit: <FileText className="h-4 w-4" />,
  answer_change: <FileText className="h-4 w-4" />,
  page_unload: <MonitorOff className="h-4 w-4" />,
};

const SEVERITY_COLORS = {
  low: 'bg-gray-100 text-gray-600 border-gray-200',
  medium: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

export default function AttemptDetailPage() {
  const params = useParams();
  const attemptId = params.attemptId as string;

  const [attempt, setAttempt] = useState<AttemptDetail | null>(null);
  const [events, setEvents] = useState<ProctorEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    async function fetchData() {
      try {
        const [attemptRes, eventsRes] = await Promise.all([
          fetch(`/api/attempts/${attemptId}`),
          fetch(`/api/attempts/${attemptId}/events`),
        ]);
        const attemptData = await attemptRes.json();
        const eventsData = await eventsRes.json();
        setAttempt(attemptData);
        setEvents(eventsData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [attemptId]);

  const filteredEvents =
    filter === 'all'
      ? events
      : filter === 'violations'
        ? events.filter(
            (e) =>
              (EVENT_SEVERITY[e.eventType] || 'low') === 'high' ||
              (EVENT_SEVERITY[e.eventType] || 'low') === 'medium'
          )
        : events.filter((e) => e.eventType === filter);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-red-500">Attempt not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <a
              href="/admin/attempts"
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </a>
            <div className="h-6 w-px bg-gray-300" />
            <Shield className="h-5 w-5 text-blue-600" />
            <h1 className="text-lg font-bold text-gray-900">
              {attempt.candidateName} - Event Log
            </h1>
          </div>
          {attempt.isLocked && (
            <div className="flex items-center gap-1 text-sm text-green-600">
              <Lock className="h-4 w-4" />
              Locked
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {/* Violation Summary Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <SummaryCard
            label="Copy Attempts"
            value={attempt?.violationSummary?.copyAttempts}
            isViolation
          />
          <SummaryCard
            label="Paste Attempts"
            value={attempt?.violationSummary?.pasteAttempts}
            isViolation
          />
          <SummaryCard
            label="Cut Attempts"
            value={attempt?.violationSummary?.cutAttempts}
            isViolation
          />
          <SummaryCard
            label="Right Clicks"
            value={attempt?.violationSummary?.rightClickAttempts}
            isViolation
          />
          <SummaryCard
            label="Fullscreen Exits"
            value={attempt?.violationSummary?.fullscreenExits}
            isViolation
          />
          <SummaryCard
            label="Tab Switches"
            value={attempt?.violationSummary?.tabSwitches}
            isViolation
          />
        </div>

        {/* Attempt Info */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div>
              <span className="text-gray-500">Status:</span>{' '}
              <span className="font-medium capitalize">
                {attempt?.status?.replace('_', ' ')}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Duration:</span>{' '}
              <span className="font-medium">{attempt?.durationMinutes} min</span>
            </div>
            <div>
              <span className="text-gray-500">Started:</span>{' '}
              <span className="font-medium">
                {attempt.startedAt ? formatDate(attempt?.startedAt) : '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Submitted:</span>{' '}
              <span className="font-medium">
                {attempt.submittedAt ? formatDate(attempt?.submittedAt) : '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-4 flex flex-wrap gap-2">
          {['all', 'violations', 'copy_attempt', 'paste_attempt', 'tab_hidden', 'fullscreen_exit'].map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  filter === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f === 'all'
                  ? `All (${events.length})`
                  : f === 'violations'
                    ? 'Violations Only'
                    : f.replace(/_/g, ' ')}
              </button>
            )
          )}
        </div>

        {/* Event Timeline */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b bg-gray-50 px-4 py-3">
            <h3 className="text-sm font-semibold text-gray-700">
              Event Timeline ({filteredEvents.length} events)
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredEvents.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-400">
                No events found
              </div>
            ) : (
              filteredEvents.map((event, index) => {
                const severity =
                  (EVENT_SEVERITY[event.eventType] as 'low' | 'medium' | 'high') ||
                  'low';
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-3 px-4 py-3 ${SEVERITY_COLORS[severity]} border-l-4`}
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {EVENT_ICONS[event.eventType] || (
                        <FileText className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {event.eventType.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${
                            severity === 'high'
                              ? 'bg-red-200 text-red-800'
                              : severity === 'medium'
                                ? 'bg-yellow-200 text-yellow-800'
                                : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {severity}
                        </span>
                      </div>
                      {event.metadata && (
                        <pre className="mt-1 text-xs text-gray-500 overflow-x-auto">
                          {JSON.stringify(
                            Object.fromEntries(
                              Object.entries(event.metadata).filter(
                                ([k]) => k !== 'browser'
                              )
                            ),
                            null,
                            0
                          )}
                        </pre>
                      )}
                    </div>
                    <div className="flex-shrink-0 text-xs text-gray-400">
                      {formatTime(event.timestamp)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  isViolation,
}: {
  label: string;
  value: number;
  isViolation?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 text-center ${
        isViolation && value > 0
          ? 'border-red-200 bg-red-50'
          : 'border-gray-200 bg-white'
      }`}
    >
      <p
        className={`text-2xl font-bold ${
          isViolation && value > 0 ? 'text-red-700' : 'text-gray-800'
        }`}
      >
        {value}
      </p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}
