import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  text: string;
  type: 'mcq' | 'text';
  options?: string[];
  correctAnswer?: string;
  order: number;
}

const QuestionSchema = new Schema<IQuestion>({
  text: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'text'], required: true },
  options: [{ type: String }],
  correctAnswer: { type: String },
  order: { type: Number, required: true },
});

export const QuestionModel =
  mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
