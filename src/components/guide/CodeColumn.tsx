import { useState } from "react";

export default function CodeColumn({
  lang,
  code,
}: {
  lang: "java" | "py";
  code: string;
}) {
  const [wrap, setWrap] = useState(true);
  const label = lang === "java" ? "Java" : "Python";
  return (
    <div className={`code-col col-${lang}${wrap ? "" : " no-wrap"}`}>
      <div className={`code-label ${lang}`}>
        <span>{label}</span>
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
      <pre className="code-panel">
        <code>{code}</code>
      </pre>
    </div>
  );
}
