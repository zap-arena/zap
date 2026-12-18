import { Code2 } from "lucide-react";

export default function QuickLangSwitch({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`quick-lang${compact ? " compact" : ""}`}
      role="group"
      aria-label="Code language for this problem"
    >
      <span className="quick-lang-label">
        <Code2 size={13} aria-hidden="true" />
        Code
      </span>
      <div className="quick-lang-options">
        <button
          type="button"
          data-lang="both"
          className="active"
          aria-pressed="true"
        >
          Both
        </button>
        <button type="button" data-lang="java" aria-pressed="false">
          <span className="quick-lang-dot java" aria-hidden="true" />
          Java
        </button>
        <button type="button" data-lang="py" aria-pressed="false">
          <span className="quick-lang-dot py" aria-hidden="true" />
          Python
        </button>
      </div>
    </div>
  );
}
