import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { EventModel } from '@/lib/db/models/Event';
import { AttemptModel } from '@/lib/db/models/Attempt';
import { eventBatchSchema } from '@/lib/schemas/event.schema';

export async function POST(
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
        { error: 'Attempt is locked. No further events accepted.' },
        { status: 403 }
      );
    }

    let body: unknown;
    const contentType = request.headers.get('content-type');

    if (contentType?.includes('text/plain')) {
      const text = await request.text();
      body = JSON.parse(text);
    } else {
      body = await request.json();
    }

    const validation = eventBatchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const result = await EventModel.insertMany(validation.data.events);

    const violationUpdates: Record<string, number> = {};
    for (const event of validation.data.events) {
      switch (event.eventType) {
        case 'copy_attempt':
          violationUpdates['violationSummary.copyAttempts'] =
            (violationUpdates['violationSummary.copyAttempts'] || 0) + 1;
          break;
        case 'paste_attempt':
          violationUpdates['violationSummary.pasteAttempts'] =
            (violationUpdates['violationSummary.pasteAttempts'] || 0) + 1;
          break;
        case 'cut_attempt':
          violationUpdates['violationSummary.cutAttempts'] =
            (violationUpdates['violationSummary.cutAttempts'] || 0) + 1;
          break;
        case 'right_click_attempt':
          violationUpdates['violationSummary.rightClickAttempts'] =
            (violationUpdates['violationSummary.rightClickAttempts'] || 0) + 1;
          break;
        case 'fullscreen_exit':
          violationUpdates['violationSummary.fullscreenExits'] =
            (violationUpdates['violationSummary.fullscreenExits'] || 0) + 1;
          break;
        case 'tab_hidden':
          violationUpdates['violationSummary.tabSwitches'] =
            (violationUpdates['violationSummary.tabSwitches'] || 0) + 1;
          break;
      }
    }

    if (Object.keys(violationUpdates).length > 0) {
      const totalNew = Object.values(violationUpdates).reduce((a, b) => a + b, 0);
      violationUpdates['violationSummary.totalViolations'] = totalNew;

      await AttemptModel.findByIdAndUpdate(params.attemptId, {
        $inc: violationUpdates,
      });
    }

    return NextResponse.json({ inserted: result.length }, { status: 201 });
  } catch (error) {
    console.error('Batch event insert error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    await connectDB();

    const events = await EventModel.find({ attemptId: params.attemptId })
      .sort({ timestamp: 1 })
      .lean();

    return NextResponse.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
