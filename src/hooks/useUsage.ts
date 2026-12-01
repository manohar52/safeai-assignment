import { useEffect, useState } from 'react';
import type { UsageRecord } from '../summary';

type UsageState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; records: UsageRecord[] };

export function useUsage() {
  const [state, setState] = useState<UsageState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/usage', { signal: controller.signal });
        if (!response.ok) throw new Error('Usage request failed');

        const body = await response.json();
        if (!Array.isArray(body?.records)) throw new Error('Usage response is missing records');
        if (!controller.signal.aborted) setState({ status: 'ready', records: body.records });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt(value => value + 1);
  }

  return { state, retry };
}
