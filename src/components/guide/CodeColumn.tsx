import { useEffect, useRef, useState } from "react";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function CodeColumn({
  lang,
  code,
}: {
  lang: "java" | "py";
  code: string;
}) {
  const [wrap, setWrap] = useState(true);
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const label = lang === "java" ? "Java" : "Python";

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(code);
    if (!ok) return;
    setCopied(true);
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
    }
    resetTimer.current = window.setTimeout(() => {
      setCopied(false);
      resetTimer.current = null;
    }, 1600);
  };

  return (
    <div className={`code-col col-${lang}${wrap ? "" : " no-wrap"}`}>
      <div className={`code-label ${lang}`}>
        <span>{label}</span>
        <div className="code-label-actions">
          <button
            type="button"
            className={`code-copy-btn${copied ? " copied" : ""}`}
            onClick={handleCopy}
            title={copied ? "Copied!" : `Copy ${label} code`}
            aria-label={copied ? "Copied!" : `Copy ${label} code`}
          >
            {copied ? (
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
          <button
            type="button"
            className={`code-wrap-btn${wrap ? " active" : ""}`}
            aria-pressed={wrap}
            onClick={() => setWrap((w) => !w)}
            title={wrap ? "Disable text wrapping" : "Wrap long lines"}
          >
            {wrap ? "Wrap: On" : "Wrap: Off"}
          </button>
        </div>
      </div>
      <pre className="code-panel">
        <code>{code}</code>
      </pre>
    </div>
  );
}
