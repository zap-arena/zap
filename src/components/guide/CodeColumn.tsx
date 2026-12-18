import type { CSSProperties, ReactNode } from "react";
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

const JAVA_KEYWORDS = new Set([
  "abstract",
  "boolean",
  "break",
  "byte",
  "case",
  "catch",
  "char",
  "class",
  "continue",
  "default",
  "do",
  "double",
  "else",
  "enum",
  "extends",
  "final",
  "finally",
  "float",
  "for",
  "if",
  "implements",
  "import",
  "instanceof",
  "int",
  "interface",
  "long",
  "native",
  "new",
  "null",
  "package",
  "private",
  "protected",
  "public",
  "record",
  "return",
  "short",
  "static",
  "super",
  "switch",
  "synchronized",
  "this",
  "throw",
  "throws",
  "transient",
  "true",
  "false",
  "try",
  "var",
  "void",
  "volatile",
  "while",
]);

const PY_KEYWORDS = new Set([
  "False",
  "None",
  "True",
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "self",
  "try",
  "while",
  "with",
  "yield",
]);

const TOKEN_RE =
  /(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

function classify(token: string, lang: "java" | "py", rest: string) {
  if (token.startsWith("//") || token.startsWith("#")) return "comment";
  if (token.startsWith('"') || token.startsWith("'")) return "string";
  if (token.startsWith("@")) return "annotation";
  if (/^\d/.test(token)) return "number";
  if ((lang === "java" ? JAVA_KEYWORDS : PY_KEYWORDS).has(token)) {
    return "keyword";
  }
  if (/^[A-Z]/.test(token)) return "type";
  if (rest.trimStart().startsWith("(")) return "function";
  return "plain";
}

function highlightLine(line: string, lang: "java" | "py"): ReactNode[] {
  const out: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of line.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      out.push(line.slice(lastIndex, index));
    }
    const token = match[0];
    const rest = line.slice(index + token.length);
    const kind = classify(token, lang, rest);
    out.push(
      <span key={`tok-${key++}`} className={`code-tok ${kind}`}>
        {token}
      </span>,
    );
    lastIndex = index + token.length;
  }
  if (lastIndex < line.length) {
    out.push(line.slice(lastIndex));
  }
  return out;
}

function renderCodeLines(code: string, lang: "java" | "py"): ReactNode[] {
  return code.split("\n").map((line, index) => {
    const leading = line.match(/^\s*/)?.[0] ?? "";
    const trimmed = line.slice(leading.length);
    const indent = leading.replace(/\t/g, "    ").length;
    return (
      <span
        // Lines are static per snippet; index is stable.
        key={`line-${index}`}
        className="code-line"
        style={{ "--indent": indent } as CSSProperties}
      >
        {trimmed ? highlightLine(trimmed, lang) : "\u00a0"}
      </span>
    );
  });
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
  const lineCount = code.trimEnd().split("\n").length;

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
        <div className="code-lang-id">
          <span className="code-lang-orb" aria-hidden="true" />
          <span className="code-lang-name">{label}</span>
          <span className="code-lang-meta">{lineCount} lines</span>
        </div>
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
        <code>{renderCodeLines(code, lang)}</code>
      </pre>
    </div>
  );
}
