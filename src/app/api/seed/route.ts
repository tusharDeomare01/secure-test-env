import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connection';
import { QuestionModel } from '@/lib/db/models/Question';

const sampleQuestions = [
  {
    text: 'What is the primary purpose of the useEffect hook in React?',
    type: 'mcq',
    options: [
      'To manage component state',
      'To perform side effects in function components',
      'To create custom hooks',
      'To optimize rendering performance',
    ],
    correctAnswer: 'To perform side effects in function components',
    order: 1,
  },
  {
    text: 'Explain the difference between server components and client components in Next.js App Router. When would you choose one over the other?',
    type: 'text',
    order: 2,
  },
  {
    text: 'Which HTTP method is idempotent?',
    type: 'mcq',
    options: ['POST', 'PUT', 'PATCH', 'None of the above'],
    correctAnswer: 'PUT',
    order: 3,
  },
  {
    text: 'What does the "key" prop do in React lists, and why is it important?',
    type: 'mcq',
    options: [
      'It styles list items',
      'It helps React identify which items have changed, are added, or removed',
      'It sets the tab order for accessibility',
      'It is required by TypeScript',
    ],
    correctAnswer:
      'It helps React identify which items have changed, are added, or removed',
    order: 4,
  },
  {
    text: 'Describe how you would implement optimistic updates in a React application with an API backend. Include error handling considerations.',
    type: 'text',
    order: 5,
  },
];

export async function POST() {
  try {
    await connectDB();

    const existing = await QuestionModel.countDocuments();
    if (existing > 0) {
      return NextResponse.json({
        message: `Database already contains ${existing} questions. Skipping seed.`,
        count: existing,
      });
    }

    const questions = await QuestionModel.insertMany(sampleQuestions);

    return NextResponse.json({
      message: 'Database seeded successfully',
      count: questions.length,
      questions: questions.map((q) => ({ id: q._id, text: q.text, type: q.type })),
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
