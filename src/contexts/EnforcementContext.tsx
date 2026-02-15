'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface EnforcementState {
  isFullscreen: boolean;
  violations: Record<string, number>;
  totalViolations: number;
}

interface EnforcementContextType extends EnforcementState {
  setIsFullscreen: (val: boolean) => void;
  incrementViolation: (type: string) => void;
}

const EnforcementContext = createContext<EnforcementContextType | null>(null);

export function EnforcementProvider({ children }: { children: ReactNode }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violations, setViolations] = useState<Record<string, number>>({});
  const [totalViolations, setTotalViolations] = useState(0);

  const incrementViolation = useCallback((type: string) => {
    setViolations((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1,
    }));
    setTotalViolations((prev) => prev + 1);
  }, []);

  return (
    <EnforcementContext.Provider
      value={{
        isFullscreen,
        violations,
        totalViolations,
        setIsFullscreen,
        incrementViolation,
      }}
    >
      {children}
    </EnforcementContext.Provider>
  );
}

export function useEnforcement() {
  const context = useContext(EnforcementContext);
  if (!context) {
    throw new Error('useEnforcement must be used within an EnforcementProvider');
  }
  return context;
}
