import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { AttemptModel } from '@/lib/db/models/Attempt';
import { QuestionModel } from '@/lib/db/models/Question';
import { createAttemptSchema } from '@/lib/schemas/attempt.schema';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const validation = createAttemptSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const questions = await QuestionModel.find().sort({ order: 1 });

    if (questions.length === 0) {
      return NextResponse.json(
        { error: 'No questions available. Please seed the database first.' },
        { status: 500 }
      );
    }

    const attempt = await AttemptModel.create({
      candidateName: validation.data.candidateName,
      durationMinutes: validation.data.durationMinutes,
      questions: questions.map((q) => q._id),
      status: 'in_progress',
      startedAt: new Date(),
    });

    const populated = await AttemptModel.findById(attempt._id).populate('questions');

    return NextResponse.json(populated, { status: 201 });
  } catch (error) {
    console.error('Create attempt error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();

    const attempts = await AttemptModel.find()
      .sort({ createdAt: -1 })
      .select('-answers')
      .lean();

    return NextResponse.json(attempts);
  } catch (error) {
    console.error('List attempts error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
