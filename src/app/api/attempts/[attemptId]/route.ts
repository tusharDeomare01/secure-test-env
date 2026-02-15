import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { AttemptModel } from '@/lib/db/models/Attempt';
import { submitAttemptSchema } from '@/lib/schemas/attempt.schema';

export async function GET(
  _request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    await connectDB();

    const attempt = await AttemptModel.findById(params.attemptId).populate('questions');

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    return NextResponse.json(attempt);
  } catch (error) {
    console.error('Get attempt error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    await connectDB();

    const attempt = await AttemptModel.findById(params.attemptId);

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    if (attempt.isLocked) {
      return NextResponse.json(
        { error: 'Attempt is locked and cannot be modified' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = submitAttemptSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    attempt.answers = new Map(Object.entries(validation.data.answers));
    attempt.status = validation.data.status;
    attempt.submittedAt = new Date();

    await attempt.save();

    return NextResponse.json(attempt);
  } catch (error) {
    console.error('Update attempt error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
