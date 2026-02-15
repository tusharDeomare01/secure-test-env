import mongoose, { Schema, Document } from 'mongoose';

export interface IAttempt extends Document {
  candidateName: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'auto_submitted';
  questions: mongoose.Types.ObjectId[];
  answers: Map<string, string>;
  durationMinutes: number;
  startedAt: Date | null;
  submittedAt: Date | null;
  isLocked: boolean;
  lockedAt: Date | null;
  violationSummary: {
    copyAttempts: number;
    pasteAttempts: number;
    cutAttempts: number;
    rightClickAttempts: number;
    fullscreenExits: number;
    tabSwitches: number;
    totalViolations: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const AttemptSchema = new Schema<IAttempt>(
  {
    candidateName: { type: String, required: true },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'submitted', 'auto_submitted'],
      default: 'not_started',
    },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    answers: { type: Map, of: String, default: new Map() },
    durationMinutes: { type: Number, required: true, default: 30 },
    startedAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    isLocked: { type: Boolean, default: false },
    lockedAt: { type: Date, default: null },
    violationSummary: {
      copyAttempts: { type: Number, default: 0 },
      pasteAttempts: { type: Number, default: 0 },
      cutAttempts: { type: Number, default: 0 },
      rightClickAttempts: { type: Number, default: 0 },
      fullscreenExits: { type: Number, default: 0 },
      tabSwitches: { type: Number, default: 0 },
      totalViolations: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export const AttemptModel =
  mongoose.models.Attempt || mongoose.model<IAttempt>('Attempt', AttemptSchema);
