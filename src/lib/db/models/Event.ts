import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  eventType: string;
  timestamp: Date;
  attemptId: string;
  questionId: string | null;
  metadata: Record<string, unknown>;
}

const EventSchema = new Schema<IEvent>(
  {
    eventType: { type: String, required: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    attemptId: { type: String, required: true, index: true },
    questionId: { type: String, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

EventSchema.index({ attemptId: 1, timestamp: 1 });

EventSchema.pre('updateOne', function () {
  throw new Error('Events are immutable and cannot be updated');
});

EventSchema.pre('findOneAndUpdate', function () {
  throw new Error('Events are immutable and cannot be updated');
});

export const EventModel =
  mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);
