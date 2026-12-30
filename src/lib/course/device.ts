import { useCallback, useMemo, useSyncExternalStore } from 'react';

// Small texts kept in this browser. A page that shows one is told when it changes.

const kept = new Map<string, string>(); // what the browser would not keep (its storage is full or blocked): it lasts for this visit
const watchers = new Set<() => void>();

export function readText(name: string): string | null {
  if (kept.has(name)) return kept.get(name)!;
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}

export function writeText(name: string, text: string) {
  try {
    localStorage.setItem(name, text);
    kept.delete(name);
  } catch {
    kept.set(name, text);
  }
  watchers.forEach((tell) => tell());
}

/** Tells when this page has changed a text. Returns how to stop. */
export function watchTexts(tell: () => void) {
  watchers.add(tell);
  return () => { watchers.delete(tell); };
}

function watchEveryTab(tell: () => void) {
  const stop = watchTexts(tell);
  window.addEventListener('storage', tell); // the same course, open in another tab
  return () => { stop(); window.removeEventListener('storage', tell); };
}

/** What is kept under this name, and a way to change it. ‘parse’ has to stay the same function. */
export function useKept<T>(name: string, parse: (text: string | null) => T) {
  const text = useSyncExternalStore(watchEveryTab, () => readText(name));
  const value = useMemo(() => parse(text), [parse, text]);
  const change = useCallback((fn: (now: T) => T) => {
    const now = parse(readText(name));
    const next = fn(now);
    if (next !== now) writeText(name, JSON.stringify(next));
  }, [name, parse]);
  return [value, change] as const;
}
