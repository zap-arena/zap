import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FEATURES } from "@/config/features";
import { api } from "@/lib/api";

const SESSION_KEY = "zap_presence_session_id";

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 8) return existing;
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `ses-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `ses-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export default function LivePresenceBadge() {
  const location = useLocation();
  const [onlineCount, setOnlineCount] = useState<number | null>(null);

  useEffect(() => {
    if (!FEATURES.presence.showOnlineCount) return;

    const sessionId = getOrCreateSessionId();
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "/api";
    let disposed = false;

    const beat = async () => {
      try {
        const res = await api.post<{ onlineCount: number }>(
          "/presence/heartbeat",
          {
            sessionId,
            path: location.pathname,
          },
        );
        if (!disposed && typeof res?.onlineCount === "number") {
          setOnlineCount(Math.max(1, res.onlineCount));
        }
      } catch {
        if (!disposed) {
          setOnlineCount((prev) => prev ?? 1);
        }
      }
    };

    void beat();

    const interval = window.setInterval(() => {
      if (document.visibilityState !== "hidden") {
        void beat();
      }
    }, 20000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void beat();
      }
    };

    const handleLeave = () => {
      try {
        if (typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon(
            `${baseUrl}/presence/leave`,
            new Blob([JSON.stringify({ sessionId })], {
              type: "application/json",
            }),
          );
        }
      } catch {
        // Ignore beacon unload failures
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handleLeave);

    return () => {
      disposed = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handleLeave);
    };
  }, [location.pathname]);

  if (!FEATURES.presence.showOnlineCount) return null;

  const displayCount = onlineCount ?? 1;

  return (
    <div
      aria-live="polite"
      title={`${displayCount} ${displayCount === 1 ? "user" : "users"} currently active on ZAP`}
      className="fixed bottom-14 left-2.5 sm:bottom-3 sm:left-3 z-40 pointer-events-none select-none inline-flex items-center gap-2 rounded-full border border-border bg-card/90 text-card-foreground px-3 py-1.5 text-[11.5px] font-bold shadow-lg backdrop-blur-md"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
      </span>
      <span className="whitespace-nowrap">
        Online:{" "}
        <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
          {displayCount.toLocaleString()}
        </span>
      </span>
    </div>
  );
}
