import { useEffect, useState } from "react";

const STORAGE_KEY = "zap-snow";

const getInitial = (): boolean => {
  if (typeof window === "undefined") return true;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return true;
  return stored === "1";
};

let _enabled = getInitial();
const listeners = new Set<() => void>();
const notify = () => {
  listeners.forEach((fn) => {
    fn();
  });
};

export const snowStore = {
  get: () => _enabled,
  set: (enabled: boolean) => {
    _enabled = enabled;
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    notify();
  },
  toggle: () => {
    _enabled = !_enabled;
    localStorage.setItem(STORAGE_KEY, _enabled ? "1" : "0");
    notify();
  },
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export const useSnow = () => {
  const [enabled, setEnabled] = useState(snowStore.get());
  useEffect(() => snowStore.subscribe(() => setEnabled(snowStore.get())), []);
  return { enabled, toggle: snowStore.toggle };
};
