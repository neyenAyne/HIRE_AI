import { useState, useCallback } from 'react';
import { callClaude } from '../services/claude';
import { useApp } from '../context/AppContext';

export function useClaude() {
  const { addToast } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const call = useCallback(async ({ system, messages, maxTokens = 1024 }) => {
    setIsLoading(true);
    setError(null);

    let retries = 0;
    while (retries <= 2) {
      try {
        const result = await callClaude({ system, messages, maxTokens });
        setIsLoading(false);
        return result;
      } catch (err) {
        if (retries < 2 && err.message.includes('429')) {
          retries++;
          await new Promise(r => setTimeout(r, retries * 1500));
          continue;
        }
        setError(err.message);
        setIsLoading(false);
        addToast(err.message, 'error');
        return null;
      }
    }
  }, [addToast]);

  return { call, isLoading, error };
}
