import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Toggles native fullscreen on an element, with a fixed-overlay fallback
 * for environments where the Fullscreen API is unavailable or rejected
 * (embedded iframes, permission policies).
 */
export function useElementFullscreen<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === ref.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.toggle("viz-fs-fallback", isFallback);
    el.classList.toggle("viz-fullscreen-active", isFullscreen || isFallback);
  }, [isFullscreen, isFallback]);

  useEffect(() => {
    if (!isFallback) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFallback(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isFallback]);

  const toggle = useCallback(async () => {
    const el = ref.current;
    if (!el) return;
    if (isFallback) {
      setIsFallback(false);
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Already exited (e.g. via Esc) or not permitted.
      }
      return;
    }
    try {
      await el.requestFullscreen();
    } catch {
      setIsFallback(true);
    }
  }, [isFallback]);

  return { ref, isFullscreen: isFullscreen || isFallback, toggle };
}
