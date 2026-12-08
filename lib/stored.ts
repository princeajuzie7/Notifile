import { useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const memory = new Map<string, string>();
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));
export const notify = () => listeners.forEach((l) => l());

const read = (key: string) => {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export function useStored<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo<T>(() => {
    try {
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);
  const set = (next: T) => {
    const s = JSON.stringify(next);
    memory.set(key, s);
    try {
      localStorage.setItem(key, s);
    } catch {}
    notify();
  };
  return [value, set] as const;
}

export const useSearch = () => useSyncExternalStore(subscribe, () => location.search, () => "");

const tick = (l: () => void) => {
  const t = setInterval(l, 1000);
  return () => clearInterval(t);
};

export const useMinuteOfDay = () =>
  useSyncExternalStore(
    tick,
    () => {
      const d = new Date();
      return d.getHours() * 60 + d.getMinutes();
    },
    () => null,
  );

export const useToday = () => useSyncExternalStore(tick, () => new Date().toDateString(), () => null);

let now = 0;
const clock = (l: () => void) => {
  now = Date.now();
  const t = setInterval(() => {
    now = Date.now();
    l();
  }, 250);
  return () => clearInterval(t);
};

export const useNow = () => useSyncExternalStore(clock, () => now, () => 0);
