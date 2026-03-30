import { useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { secondsBetween } from '@/utils/dateUtils';

export function useTaskTimer(startedAt: string | null): number {
  const [elapsed, setElapsed] = useState<number>(() =>
    startedAt ? secondsBetween(startedAt) : 0
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!startedAt) {
      setElapsed(0);
      return;
    }

    function tick() {
      setElapsed(secondsBetween(startedAt!));
    }

    tick();
    intervalRef.current = setInterval(tick, 1000);

    // Recalculate on app resume (handles killed/backgrounded state)
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'active') tick();
    };
    const subscription = AppState.addEventListener('change', handleAppState);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      subscription.remove();
    };
  }, [startedAt]);

  return elapsed;
}
