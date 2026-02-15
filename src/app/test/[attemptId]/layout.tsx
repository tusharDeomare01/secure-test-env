'use client';

import { TestSessionProvider } from '@/contexts/TestSessionContext';
import { EnforcementProvider } from '@/contexts/EnforcementContext';
import { TestGuardProvider } from '@/components/enforcement/TestGuardProvider';
import { Toaster } from 'react-hot-toast';
import { useParams } from 'next/navigation';

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const attemptId = params.attemptId as string;

  return (
    <TestSessionProvider attemptId={attemptId}>
      <EnforcementProvider>
        <TestGuardProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              error: {
                style: {
                  background: '#FEF2F2',
                  color: '#991B1B',
                  border: '1px solid #FECACA',
                },
                duration: 2000,
              },
            }}
          />
          {children}
        </TestGuardProvider>
      </EnforcementProvider>
    </TestSessionProvider>
  );
}
