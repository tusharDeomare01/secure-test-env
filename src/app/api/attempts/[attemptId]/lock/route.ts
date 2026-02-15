import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { AttemptModel } from '@/lib/db/models/Attempt';

export async function PATCH(
  _request: NextRequest,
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
        { error: 'Attempt is already locked' },
        { status: 400 }
      );
    }

    attempt.isLocked = true;
    attempt.lockedAt = new Date();
    await attempt.save();

    return NextResponse.json({
      message: 'Attempt locked successfully',
      lockedAt: attempt.lockedAt,
    });
  } catch (error) {
    console.error('Lock attempt error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
