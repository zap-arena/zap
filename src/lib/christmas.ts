import { useEffect, useState } from "react";

/** Christmas season runs from December 18 through December 25, inclusive. */
export function isChristmasSeason(date: Date = new Date()): boolean {
  return date.getMonth() === 11 && date.getDate() >= 18 && date.getDate() <= 25;
}

let _active = isChristmasSeason();
const listeners = new Set<() => void>();
let timer: number | null = null;

const notify = () => {
  listeners.forEach((fn) => {
    fn();
  });
};

const startTimer = () => {
  if (typeof window === "undefined" || timer !== null) return;
  timer = window.setInterval(() => {
    const next = isChristmasSeason();
    if (next === _active) return;
    _active = next;
    notify();
  }, 60_000);
};

const christmasStore = {
  get: () => _active,
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    startTimer();
    return () => {
      listeners.delete(fn);
    };
  },
};

/**
 * Re-checks the season periodically so an open tab crosses midnight correctly.
 * All subscribers share one timer.
 */
export function useChristmasSeason(): boolean {
  const [active, setActive] = useState(christmasStore.get());

  useEffect(
    () =>
      christmasStore.subscribe(() => {
        setActive(christmasStore.get());
      }),
    [],
  );

  return active;
}
