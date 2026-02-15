export interface Question {
  _id: string;
  text: string;
  type: 'mcq' | 'text';
  options?: string[];
  order: number;
}

export interface Attempt {
  _id: string;
  candidateName: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'auto_submitted';
  questions: Question[];
  answers: Record<string, string>;
  durationMinutes: number;
  startedAt: string | null;
  submittedAt: string | null;
  isLocked: boolean;
  lockedAt: string | null;
  violationSummary: ViolationSummary;
  createdAt: string;
  updatedAt: string;
}

export interface ViolationSummary {
  copyAttempts: number;
  pasteAttempts: number;
  cutAttempts: number;
  rightClickAttempts: number;
  fullscreenExits: number;
  tabSwitches: number;
  totalViolations: number;
}
