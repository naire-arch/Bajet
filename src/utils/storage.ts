import { useEffect, useState } from 'react';

export function useStored<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`bajet2:${key}`);
      if (raw) return JSON.parse(raw) as T;
    } catch { /* storage blocked or corrupt: start fresh */ }
    return initial();
  });
  useEffect(() => {
    try { localStorage.setItem(`bajet2:${key}`, JSON.stringify(value)); } catch { /* keep in memory */ }
  }, [key, value]);
  return [value, setValue] as const;
}
