import { useEffect, useMemo, useState } from "react";

export const ROW_HEIGHT = 80;
export const VIEW_WIDTH = 1200;

export interface TreeNode {
  id: string;
  parentId: string | null;
  /** position in a 0-1000 wide virtual coordinate space */
  x: number;
  y: number;
  /** display label while the call hasn't resolved yet, e.g. "fib(4)" */
  label: string;
  status: "active" | "resolved" | "cached";
  value?: string | number;
}

export interface RecursionTag {
  label: string;
  tone: "info" | "success" | "danger";
}

export interface RecursionStep {
  description: string;
  /** cumulative tree state at this point in the trace */
  nodes: TreeNode[];
  /** memo table snapshot, index = key, null = not yet filled (memoized approaches only) */
  memo?: (string | number | null)[];
  variables: Record<string, string | number | boolean>;
  headline?: string;
  tag?: RecursionTag;
  codeLine?: number;
  done?: boolean;
}

export type RecursionApproachId = "brute" | "optimal";

export interface RecursionApproachRunner<TInput = number[]> {
  label: string;
  complexity: string;
  code: string[];
  run: (input: TInput, target?: number) => RecursionStep[];
}

interface RecursionVisualizerProps<TInput = number[]> {
  title: string;
  approaches: Partial<
    Record<RecursionApproachId, RecursionApproachRunner<TInput>>
  >;
  defaultInput: TInput;
  inputKind?: "array" | "string";
  needsTarget?: boolean;
  defaultTarget?: number;
}

const TAG_STYLE: Record<RecursionTag["tone"], { bg: string; text: string }> = {
  info: { bg: "#1f3a6e", text: "#58a6ff" },
  success: { bg: "#1a3a2a", text: "#3fb950" },
  danger: { bg: "#3a2a1f", text: "#f0883e" },
};

const NODE_STYLE: Record<
  TreeNode["status"],
  { border: string; bg: string; text: string }
> = {
  active: { border: "#58a6ff", bg: "#0d1f38", text: "#93c5fd" },
  resolved: { border: "#3fb950", bg: "#0d2818", text: "#a7f3d0" },
  cached: { border: "#58a6ff", bg: "#0d1f38", text: "#93c5fd" },
};

const APPROACH_ORDER: RecursionApproachId[] = ["brute", "optimal"];

export default function RecursionVisualizer<TInput = number[]>({
  title,
  approaches,
  defaultInput,
  inputKind = "array",
  needsTarget,
  defaultTarget,
}: Readonly<RecursionVisualizerProps<TInput>>) {
  const availableApproaches = APPROACH_ORDER.filter((id) => approaches[id]);

  const [selectedApproach, setSelectedApproach] = useState<RecursionApproachId>(
    availableApproaches[0] ?? "brute",
  );
  const [inputText, setInputText] = useState(
    Array.isArray(defaultInput)
      ? defaultInput.join(", ")
      : String(defaultInput),
  );
  const [parsedInput, setParsedInput] = useState<TInput>(defaultInput);
  const [targetText, setTargetText] = useState(
    defaultTarget !== undefined ? String(defaultTarget) : "",
  );
  const [target, setTarget] = useState<number | undefined>(defaultTarget);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const activeRunner = approaches[selectedApproach];

  const steps = useMemo<RecursionStep[]>(() => {
    if (!activeRunner) return [];
    try {
      return activeRunner.run(parsedInput, target);
    } catch {
      return [];
    }
  }, [activeRunner, parsedInput, target]);

  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [selectedApproach, parsedInput, target]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 700);
    return () => clearInterval(timer);
  }, [isPlaying, currentStepIndex, steps.length]);

  const handleSetInput = () => {
    if (inputKind === "string") {
      setParsedInput(inputText as unknown as TInput);
    } else {
      const parsed = inputText
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v.length > 0)
        .map(Number)
        .filter((v) => !Number.isNaN(v));
      setParsedInput(parsed as unknown as TInput);
    }
    if (needsTarget) {
      const t = Number(targetText);
      setTarget(Number.isNaN(t) ? undefined : t);
    }
  };

  const currentStep = steps[currentStepIndex];
  const progressPct =
    steps.length > 1
      ? Math.round((currentStepIndex / (steps.length - 1)) * 100)
      : 0;

  const pillButtonStyle = (
    variant: "primary" | "secondary",
    disabled?: boolean,
  ): React.CSSProperties => ({
    padding: "8px 18px",
    borderRadius: 8,
    border: variant === "secondary" ? "1px solid hsl(var(--border))" : "none",
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: 13,
    fontWeight: 600,
    opacity: disabled ? 0.35 : 1,
    background: variant === "primary" ? "#1f6feb" : "#21262d",
    color: variant === "primary" ? "#fff" : "hsl(var(--foreground))",
  });

  return (
    <div
      style={{
        border: "1px solid hsl(var(--border))",
        borderRadius: 14,
        marginTop: 20,
        marginBottom: 20,
        background: "hsl(var(--card))",
        color: "hsl(var(--foreground))",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px clamp(12px, 4vw, 22px)",
          borderBottom: "1px solid hsl(var(--border))",
          background: "hsl(var(--secondary))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 700 }}>🌳 {title}</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#58a6ff",
              background: "#1f3a6e",
              padding: "3px 10px",
              borderRadius: 20,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Recursion Tree &amp; Dry Run
          </span>
        </div>

        {availableApproaches.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {availableApproaches.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedApproach(id)}
                style={{
                  padding: "7px 16px",
                  borderRadius: 8,
                  border:
                    selectedApproach === id
                      ? "1px solid #58a6ff"
                      : "1px solid hsl(var(--border))",
                  background:
                    selectedApproach === id ? "#1f3a6e" : "hsl(var(--card))",
                  color:
                    selectedApproach === id
                      ? "#58a6ff"
                      : "hsl(var(--muted-foreground))",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                {approaches[id]?.label}
              </button>
            ))}
          </div>
        )}

        {activeRunner && (
          <div
            style={{
              fontSize: 12.5,
              color: "hsl(var(--muted-foreground))",
              marginTop: 10,
            }}
          >
            {activeRunner.complexity}
          </div>
        )}
      </div>

      {/* Controls */}
      <div
        style={{
          padding: "16px clamp(12px, 4vw, 22px)",
          borderBottom: "1px solid hsl(var(--border))",
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <label
          style={{
            fontSize: 12,
            color: "hsl(var(--muted-foreground))",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {inputKind === "string" ? "Input" : "Array"}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: 6,
              border: "1px solid hsl(var(--border))",
              background: "hsl(var(--card))",
              color: "hsl(var(--foreground))",
              width: "min(190px, 48vw)",
              fontSize: 13,
            }}
          />
        </label>
        {needsTarget && (
          <label
            style={{
              fontSize: 12,
              color: "hsl(var(--muted-foreground))",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            n
            <input
              type="text"
              value={targetText}
              onChange={(e) => setTargetText(e.target.value)}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "1px solid hsl(var(--border))",
                background: "hsl(var(--card))",
                color: "hsl(var(--foreground))",
                width: "min(70px, 20vw)",
                fontSize: 13,
              }}
            />
          </label>
        )}
        <button
          type="button"
          onClick={handleSetInput}
          style={pillButtonStyle("secondary")}
        >
          Apply
        </button>

        <span style={{ flex: 1 }} />

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          disabled={steps.length === 0}
          style={pillButtonStyle("primary", steps.length === 0)}
        >
          {isPlaying ? "\u23f8 Pause" : "\u25b6 Play"}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setCurrentStepIndex((i) => Math.max(0, i - 1));
          }}
          disabled={currentStepIndex === 0}
          style={pillButtonStyle("secondary", currentStepIndex === 0)}
        >
          ◀ Prev
        </button>
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setCurrentStepIndex((i) => Math.min(steps.length - 1, i + 1));
          }}
          disabled={steps.length === 0 || currentStepIndex >= steps.length - 1}
          style={pillButtonStyle(
            "secondary",
            steps.length === 0 || currentStepIndex >= steps.length - 1,
          )}
        >
          Next ▶
        </button>
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setCurrentStepIndex(0);
          }}
          style={pillButtonStyle("secondary")}
        >
          ↺ Reset
        </button>
        <span style={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}>
          Step {steps.length === 0 ? 0 : currentStepIndex + 1} / {steps.length}
        </span>
      </div>

      {/* Stage */}
      <div style={{ padding: "20px clamp(12px, 4vw, 22px)" }}>
        <div
          style={{
            height: 4,
            background: "hsl(var(--muted))",
            borderRadius: 2,
            overflow: "hidden",
            marginBottom: 18,
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progressPct}%`,
              background: "linear-gradient(90deg, #1f6feb, #bc8cff)",
              borderRadius: 2,
              transition: "width 0.3s ease",
            }}
          />
        </div>

        {/* legend */}
        <div
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            marginBottom: 18,
          }}
        >
          {(["active", "resolved", "cached"] as const).map((status) => (
            <span
              key={status}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: "hsl(var(--muted-foreground))",
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: NODE_STYLE[status].bg,
                  border: `2px solid ${NODE_STYLE[status].border}`,
                  display: "inline-block",
                }}
              />
              {status === "active"
                ? "in progress"
                : status === "resolved"
                  ? "computed"
                  : "cache hit"}
            </span>
          ))}
        </div>

        {currentStep && (
          <>
            {/* call tree */}
            <div
              style={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 12,
                padding: "20px 16px",
                marginBottom: 12,
                maxHeight: 460,
                overflowY: "auto",
                overflowX: "hidden",
              }}
            >
              {(() => {
                const maxY = Math.max(40, ...currentStep.nodes.map((n) => n.y));
                const viewHeight = maxY + 70;
                const nodeById = new Map(
                  currentStep.nodes.map((n) => [n.id, n]),
                );

                // size nodes so the widest row never overlaps, regardless of tree depth
                const rowGroups = new Map<number, number[]>();
                for (const node of currentStep.nodes) {
                  const xs = rowGroups.get(node.y) ?? [];
                  xs.push(node.x);
                  rowGroups.set(node.y, xs);
                }
                let minGap = Number.POSITIVE_INFINITY;
                for (const xs of rowGroups.values()) {
                  const sorted = [...xs].sort((a, b) => a - b);
                  for (let i = 1; i < sorted.length; i++) {
                    minGap = Math.min(minGap, sorted[i] - sorted[i - 1]);
                  }
                }
                const radius = Number.isFinite(minGap)
                  ? Math.max(9, Math.min(26, minGap / 2 - 3))
                  : 26;
                const fontSize = Math.max(9, Math.min(16, radius * 0.6));

                return (
                  <svg
                    viewBox={`0 0 ${VIEW_WIDTH} ${viewHeight}`}
                    style={{ width: "100%", height: "auto", display: "block" }}
                  >
                    {currentStep.nodes.map((node) => {
                      if (!node.parentId) return null;
                      const parent = nodeById.get(node.parentId);
                      if (!parent) return null;
                      return (
                        <line
                          key={`edge-${node.id}`}
                          x1={parent.x}
                          y1={parent.y}
                          x2={node.x}
                          y2={node.y}
                          stroke="#30363d"
                          strokeWidth={2}
                        />
                      );
                    })}
                    {currentStep.nodes.map((node) => {
                      const style = NODE_STYLE[node.status];
                      const isUnresolved =
                        node.status === "active" && node.value === undefined;
                      return (
                        <g key={node.id}>
                          {isUnresolved ? (
                            <text
                              x={node.x}
                              y={node.y + fontSize * 0.35}
                              textAnchor="middle"
                              fontSize={fontSize}
                              fontFamily="'Geist Mono', monospace"
                              fill={style.text}
                            >
                              {node.label}
                            </text>
                          ) : (
                            <>
                              <circle
                                cx={node.x}
                                cy={node.y}
                                r={radius}
                                fill={style.bg}
                                stroke={style.border}
                                strokeWidth={2.5}
                              />
                              <text
                                x={node.x}
                                y={node.y + fontSize * 0.35}
                                textAnchor="middle"
                                fontSize={fontSize}
                                fontWeight={700}
                                fontFamily="'Geist Mono', monospace"
                                fill={style.text}
                              >
                                {node.value}
                              </text>
                            </>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>

            {currentStep.memo && (
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 6,
                  marginBottom: 18,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: "hsl(var(--muted-foreground))",
                    marginRight: 4,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  memo
                </span>
                {currentStep.memo.map((value, idx) => (
                  <div key={idx} style={{ textAlign: "center" }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 8,
                        border: `2px solid ${value !== null ? "#58a6ff" : "#30363d"}`,
                        background:
                          value !== null ? "#0d1f38" : "hsl(var(--secondary))",
                        color: value !== null ? "#93c5fd" : "#484f58",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {value ?? ""}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "hsl(var(--muted-foreground))",
                        marginTop: 2,
                      }}
                    >
                      {idx}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(currentStep.headline || currentStep.tag) && (
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                {currentStep.headline && (
                  <div
                    style={{
                      fontSize: "clamp(18px, 5vw, 26px)",
                      fontWeight: 800,
                      color: "hsl(var(--foreground))",
                      marginBottom: 8,
                      letterSpacing: 0.3,
                      wordBreak: "break-word",
                    }}
                  >
                    {currentStep.headline}
                  </div>
                )}
                {currentStep.tag && (
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 14px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: 0.8,
                      background: TAG_STYLE[currentStep.tag.tone].bg,
                      color: TAG_STYLE[currentStep.tag.tone].text,
                    }}
                  >
                    {currentStep.tag.label}
                  </span>
                )}
              </div>
            )}

            {Object.keys(currentStep.variables).length > 0 && (
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  marginBottom: 16,
                }}
              >
                {Object.entries(currentStep.variables).map(([key, value]) => (
                  <span
                    key={key}
                    style={{
                      padding: "4px 10px",
                      borderRadius: 7,
                      background: "hsl(var(--muted))",
                      fontSize: 12,
                      color: "hsl(var(--foreground))",
                    }}
                  >
                    <span style={{ color: "hsl(var(--muted-foreground))" }}>
                      {key}:
                    </span>{" "}
                    {String(value)}
                  </span>
                ))}
              </div>
            )}

            <div
              style={{
                background: "hsl(var(--card))",
                border: `1px solid ${currentStep.done ? "#238636" : "#30363d"}`,
                borderRadius: 10,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: currentStep.done ? "#3fb950" : "#58a6ff",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  marginBottom: 6,
                }}
              >
                Step {currentStepIndex + 1}
                {currentStep.done ? " \u00b7 Done" : ""}
              </div>
              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.7,
                  color: "hsl(var(--foreground))",
                }}
              >
                {currentStep.description}
              </div>
            </div>

            {activeRunner && activeRunner.code.length > 0 && (
              <div
                style={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 10,
                  overflow: "hidden",
                  marginTop: 16,
                }}
              >
                <div
                  style={{
                    padding: "8px 16px",
                    background: "hsl(var(--secondary))",
                    borderBottom: "1px solid hsl(var(--border))",
                    fontSize: 12,
                    color: "hsl(var(--muted-foreground))",
                    fontWeight: 600,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>algorithm.js</span>
                  {currentStep.tag && (
                    <span
                      style={{ color: TAG_STYLE[currentStep.tag.tone].text }}
                    >
                      {currentStep.tag.label}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontFamily: "'Geist Mono', 'Courier New', monospace",
                    fontSize: 12.5,
                    lineHeight: 1.9,
                  }}
                >
                  {activeRunner.code.map((line, idx) => {
                    const lineNo = idx + 1;
                    const active = currentStep.codeLine === lineNo;
                    return (
                      <div
                        key={lineNo}
                        style={{
                          padding: "1px 16px",
                          whiteSpace: "pre",
                          color: active
                            ? "#e6edf3"
                            : "hsl(var(--muted-foreground))",
                          background: active ? "#15294d" : "transparent",
                          borderLeft: active
                            ? "3px solid #58a6ff"
                            : "3px solid transparent",
                        }}
                      >
                        {line}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Collapsible trace log */}
      <div style={{ borderTop: "1px solid hsl(var(--border))" }}>
        <button
          type="button"
          onClick={() => setShowLog((v) => !v)}
          style={{
            width: "100%",
            textAlign: "left",
            padding: "10px clamp(12px, 4vw, 22px)",
            background: "transparent",
            border: "none",
            color: "hsl(var(--muted-foreground))",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {showLog ? "\u25be" : "\u25b8"} Full step-by-step trace (
          {steps.length} steps)
        </button>
        {showLog && (
          <div
            style={{
              maxHeight: 220,
              overflowY: "auto",
              overflowX: "auto",
              padding: "0 clamp(12px, 4vw, 22px) 16px",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 12,
              }}
            >
              <thead>
                <tr
                  style={{
                    textAlign: "left",
                    color: "hsl(var(--muted-foreground))",
                  }}
                >
                  <th style={{ padding: "6px 8px" }}>#</th>
                  <th style={{ padding: "6px 8px" }}>Description</th>
                </tr>
              </thead>
              <tbody>
                {steps.map((step, idx) => (
                  <tr
                    key={`${idx}-${step.description}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex(idx);
                    }}
                    style={{
                      cursor: "pointer",
                      background:
                        idx === currentStepIndex ? "#1f3a6e" : "transparent",
                      color: idx === currentStepIndex ? "#58a6ff" : "#c9d1d9",
                    }}
                  >
                    <td style={{ padding: "4px 8px" }}>{idx + 1}</td>
                    <td style={{ padding: "4px 8px" }}>{step.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
