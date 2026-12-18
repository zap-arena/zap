import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

export interface TreeVizNode {
  /** heap index of the node in the conceptual complete tree (root = 0) */
  id: number;
  parentId: number | null;
  /** position in a 0-1000 wide virtual coordinate space */
  x: number;
  y: number;
  label: string | number;
  state: "idle" | "active" | "visited" | "result" | "rejected";
  /** small caption rendered under the circle, e.g. "depth 2" or "(-inf, 8)" */
  note?: string;
}

export interface TreeTag {
  label: string;
  tone: "info" | "success" | "danger";
}

export interface TreeStep {
  description: string;
  nodes: TreeVizNode[];
  /** ordered values produced so far, e.g. the traversal output */
  output?: (string | number)[];
  outputLabel?: string;
  /** auxiliary structure snapshot, e.g. the BFS queue or the DFS stack */
  structure?: { label: string; entries: (string | number)[] };
  variables: Record<string, string | number | boolean>;
  headline?: string;
  tag?: TreeTag;
  /** 1-indexed line in `TreeApproachRunner.code` to highlight for this step */
  codeLine?: number;
  done?: boolean;
}

export type TreeApproachId =
  | "preorder"
  | "inorder"
  | "postorder"
  | "brute"
  | "optimal";

export type TreeInput = (number | null)[];

export interface TreeApproachRunner {
  label: string;
  complexity: string;
  code: string[];
  /** plain-language walkthrough of the idea, shown in the Explanation tab */
  explanation?: string[];
  run: (values: TreeInput, targetA?: number, targetB?: number) => TreeStep[];
}

export interface TreeTargetField {
  label: string;
  defaultValue: number;
}

interface TreeVisualizerProps {
  title: string;
  approaches: Partial<Record<TreeApproachId, TreeApproachRunner>>;
  /** level-order values; `null` marks a missing child */
  defaultInput: TreeInput;
  /** extra numeric inputs passed to the runner as targetA / targetB */
  targetFields?: TreeTargetField[];
}

const TAG_STYLE: Record<TreeTag["tone"], { bg: string; text: string }> = {
  info: { bg: "#1f3a6e", text: "#7cc4ff" },
  success: { bg: "#143d24", text: "#4ade80" },
  danger: { bg: "#3d2318", text: "#fbbf24" },
};

const NODE_STYLE: Record<
  TreeVizNode["state"],
  { border: string; bg: string; text: string; legend: string }
> = {
  idle: {
    border: "#334155",
    bg: "#111c2e",
    text: "#94a3b8",
    legend: "not reached",
  },
  active: {
    border: "#60a5fa",
    bg: "#12294a",
    text: "#dbeafe",
    legend: "current node",
  },
  visited: {
    border: "#34d399",
    bg: "#0e2f28",
    text: "#d1fae5",
    legend: "processed",
  },
  result: {
    border: "#c084fc",
    bg: "#2a1b45",
    text: "#f3e8ff",
    legend: "answer",
  },
  rejected: {
    border: "#fb7185",
    bg: "#3b1c26",
    text: "#ffe4e6",
    legend: "violates rule",
  },
};

const LEGEND_ORDER: TreeVizNode["state"][] = [
  "idle",
  "active",
  "visited",
  "result",
  "rejected",
];

const APPROACH_ORDER: TreeApproachId[] = [
  "preorder",
  "inorder",
  "postorder",
  "brute",
  "optimal",
];
const ROW_HEIGHT = 86;
const VIEW_WIDTH = 1000;

function formatInput(values: TreeInput): string {
  return values.map((v) => (v === null ? "null" : String(v))).join(", ");
}

function parseInput(text: string): TreeInput {
  const cleaned = text.trim().replace(/^\[/, "").replace(/\]$/, "");
  return cleaned
    .split(",")
    .map((token) => token.trim())
    .filter((token) => token.length > 0)
    .map((token) => {
      if (/^(null|none|n|x|-)$/i.test(token)) return null;
      const num = Number(token);
      return Number.isNaN(num) ? null : num;
    });
}

export default function TreeVisualizer({
  title,
  approaches,
  defaultInput,
  targetFields = [],
}: Readonly<TreeVisualizerProps>) {
  const availableApproaches = APPROACH_ORDER.filter((id) => approaches[id]);

  const [selectedApproach, setSelectedApproach] = useState<TreeApproachId>(
    availableApproaches[0] ?? "brute",
  );
  const [inputText, setInputText] = useState(formatInput(defaultInput));
  const [parsedInput, setParsedInput] = useState<TreeInput>(defaultInput);
  const [targetTexts, setTargetTexts] = useState<string[]>(
    targetFields.map((f) => String(f.defaultValue)),
  );
  const [targets, setTargets] = useState<number[]>(
    targetFields.map((f) => f.defaultValue),
  );
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [wrapCode, setWrapCode] = useState(true);
  const [panelTab, setPanelTab] = useState<"code" | "explanation">("code");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeRunner = approaches[selectedApproach];

  const steps = useMemo<TreeStep[]>(() => {
    if (!activeRunner) return [];
    try {
      return activeRunner.run(parsedInput, targets[0], targets[1]);
    } catch {
      return [];
    }
  }, [activeRunner, parsedInput, targets]);

  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [selectedApproach, parsedInput, targets]);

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
    }, 800);
    return () => clearInterval(timer);
  }, [isPlaying, currentStepIndex, steps.length]);

  useEffect(() => {
    if (!isFullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const handleApply = () => {
    const parsed = parseInput(inputText);
    const nextInput = parsed.length > 0 ? parsed : defaultInput;
    setParsedInput(nextInput);
    setInputText(formatInput(nextInput));
    setTargets(
      targetFields.map((field, idx) => {
        const raw = targetTexts[idx]?.trim() ?? "";
        const value = raw === "" ? Number.NaN : Number(raw);
        return Number.isNaN(value) ? field.defaultValue : value;
      }),
    );
  };

  const currentStep = steps[currentStepIndex];
  const progressPct =
    steps.length > 1
      ? Math.round((currentStepIndex / (steps.length - 1)) * 100)
      : 0;

  const usedStates = new Set(currentStep?.nodes.map((n) => n.state) ?? []);

  const explanationLines = activeRunner?.explanation?.length
    ? activeRunner.explanation
    : activeRunner
      ? [
          activeRunner.complexity,
          "Step through the walkthrough and use the highlighted line to connect the idea to the code.",
        ]
      : [];

  const treeCanvas = (() => {
    if (!currentStep) return null;
    const nodes = currentStep.nodes;
    if (nodes.length === 0) {
      return <div className="tree-viz-empty">Empty tree</div>;
    }

    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const byLevel = new Map<number, number[]>();
    for (const node of nodes) {
      const level = Math.round(node.y / ROW_HEIGHT);
      const bucket = byLevel.get(level) ?? [];
      bucket.push(node.x);
      byLevel.set(level, bucket);
    }
    let minGap = Number.POSITIVE_INFINITY;
    for (const rowXs of byLevel.values()) {
      rowXs.sort((a, b) => a - b);
      for (let i = 1; i < rowXs.length; i++) {
        minGap = Math.min(minGap, rowXs[i] - rowXs[i - 1]);
      }
    }

    const radius = Number.isFinite(minGap)
      ? Math.max(9, Math.min(26, minGap * 0.34))
      : 26;
    const fontSize = Math.max(11, Math.min(16, radius * 0.62));
    const noteFont = Math.max(10, Math.min(13.5, radius * 0.48));
    const padX = Math.max(46, radius * 2.15);
    const top = minY - radius - 18;
    const bottom = maxY + radius + (noteFont + 26);
    const viewX = minX - padX;
    const viewWidth = Math.max(maxX - minX + padX * 2, radius * 4.2);
    const viewHeight = bottom - top;
    const nodeById = new Map(nodes.map((n) => [n.id, n]));

    return (
      <svg
        viewBox={`${viewX} ${top} ${viewWidth} ${viewHeight}`}
        preserveAspectRatio="xMidYMid meet"
        className="tree-viz-svg"
        role="img"
        aria-label={`Binary tree state: ${currentStep.description}`}
      >
        {nodes.map((node) => {
          if (node.parentId === null) return null;
          const parent = nodeById.get(node.parentId);
          if (!parent) return null;
          const lit = node.state !== "idle" && parent.state !== "idle";
          return (
            <line
              key={`edge-${node.id}`}
              x1={parent.x}
              y1={parent.y}
              x2={node.x}
              y2={node.y}
              stroke={lit ? "#4b6285" : "#263449"}
              strokeWidth={lit ? 2.6 : 2}
              strokeLinecap="round"
            />
          );
        })}
        {nodes.map((node) => {
          const style = NODE_STYLE[node.state];
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r={radius}
                fill={style.bg}
                stroke={style.border}
                strokeWidth={node.state === "idle" ? 2 : 3}
              />
              <text
                x={node.x}
                y={node.y + fontSize * 0.35}
                textAnchor="middle"
                fontSize={fontSize}
                fontWeight={700}
                fontFamily="'JetBrains Mono', monospace"
                fill={style.text}
              >
                {node.label}
              </text>
              {node.note && (
                <text
                  x={node.x}
                  y={node.y + radius + noteFont + 6}
                  textAnchor="middle"
                  fontSize={noteFont}
                  fontFamily="'JetBrains Mono', monospace"
                  fill="#9db2cf"
                >
                  {node.note}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  })();

  const visualizer = (
    <div className={`tree-viz${isFullscreen ? " is-fullscreen" : ""}`}>
      <div className="tree-viz-shell">
        {/* Header */}
        <header className="tree-viz-header">
          <div className="tree-viz-title-row">
            <div>
              <div className="tree-viz-eyebrow">Binary Tree Walkthrough</div>
              <h3 className="tree-viz-title">🌲 {title}</h3>
            </div>
            <button
              type="button"
              className="tree-viz-fs-btn"
              onClick={() => setIsFullscreen((value) => !value)}
              aria-pressed={isFullscreen}
              title={
                isFullscreen
                  ? "Exit fullscreen (Esc)"
                  : "Open visualizer in fullscreen"
              }
            >
              {isFullscreen ? (
                <Minimize2 size={16} aria-hidden="true" />
              ) : (
                <Maximize2 size={16} aria-hidden="true" />
              )}
              {isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            </button>
          </div>

          {availableApproaches.length > 0 && (
            <div
              className="tree-viz-approaches"
              role="tablist"
              aria-label="Solution approach"
            >
              {availableApproaches.map((id) => {
                const active = selectedApproach === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedApproach(id)}
                    className={`tree-viz-approach${active ? " active" : ""}`}
                  >
                    {approaches[id]?.label}
                  </button>
                );
              })}
            </div>
          )}

          {activeRunner && (
            <div className="tree-viz-complexity">
              <span className="tree-viz-complexity-dot" aria-hidden="true" />
              {activeRunner.complexity}
            </div>
          )}
        </header>

        {/* Controls */}
        <div className="tree-viz-toolbar">
          <div className="tree-viz-inputs">
            <label className="tree-viz-field">
              <span>Level order</span>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApply();
                }}
                spellCheck={false}
                aria-label="Level order tree input"
              />
            </label>
            {targetFields.map((field, idx) => (
              <label key={field.label} className="tree-viz-field compact">
                <span>{field.label}</span>
                <input
                  type="text"
                  value={targetTexts[idx] ?? ""}
                  onChange={(e) =>
                    setTargetTexts((prev) => {
                      const next = [...prev];
                      next[idx] = e.target.value;
                      return next;
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleApply();
                  }}
                  aria-label={field.label}
                />
              </label>
            ))}
            <button
              type="button"
              className="tree-viz-btn ghost"
              onClick={handleApply}
            >
              Apply
            </button>
          </div>

          <div className="tree-viz-playback">
            <button
              type="button"
              className="tree-viz-btn primary"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={steps.length === 0}
            >
              {isPlaying ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              className="tree-viz-btn ghost"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIndex((i) => Math.max(0, i - 1));
              }}
              disabled={currentStepIndex === 0}
              aria-label="Previous step"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              className="tree-viz-btn ghost"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={
                steps.length === 0 || currentStepIndex >= steps.length - 1
              }
              aria-label="Next step"
            >
              Next
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="tree-viz-btn ghost"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIndex(0);
              }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
            <span className="tree-viz-step-count">
              Step {steps.length === 0 ? 0 : currentStepIndex + 1} /{" "}
              {steps.length}
            </span>
          </div>
        </div>

        {/* Stage */}
        <div className="tree-viz-stage">
          <div
            className="tree-viz-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
          >
            <div
              className="tree-viz-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {usedStates.size > 0 && (
            <div className="tree-viz-legend">
              {LEGEND_ORDER.filter((state) => usedStates.has(state)).map(
                (state) => (
                  <span key={state} className="tree-viz-legend-item">
                    <span
                      className="tree-viz-legend-dot"
                      style={{
                        background: NODE_STYLE[state].bg,
                        borderColor: NODE_STYLE[state].border,
                      }}
                    />
                    {NODE_STYLE[state].legend}
                  </span>
                ),
              )}
            </div>
          )}

          {currentStep && (
            <>
              <div className="tree-viz-canvas">{treeCanvas}</div>

              {(currentStep.structure || currentStep.output) && (
                <div className="tree-viz-readouts">
                  {currentStep.structure && (
                    <div className="tree-viz-readout">
                      <span className="tree-viz-readout-label">
                        {currentStep.structure.label}
                      </span>
                      <div className="tree-viz-chips">
                        {currentStep.structure.entries.length === 0 ? (
                          <span className="tree-viz-chips-empty">empty</span>
                        ) : (
                          currentStep.structure.entries.map((entry, idx) => (
                            <div
                              key={`${idx}-${entry}`}
                              className="tree-viz-chip"
                            >
                              {entry}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {currentStep.output && (
                    <div className="tree-viz-readout">
                      <span className="tree-viz-readout-label">
                        {currentStep.outputLabel ?? "output"}
                      </span>
                      <div className="tree-viz-chips">
                        {currentStep.output.length === 0 ? (
                          <span className="tree-viz-chips-empty">empty</span>
                        ) : (
                          currentStep.output.map((value, idx) => (
                            <div
                              key={`${idx}-${value}`}
                              className="tree-viz-chip success"
                            >
                              {value}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(currentStep.headline || currentStep.tag) && (
                <div className="tree-viz-headline-wrap">
                  {currentStep.headline && (
                    <div className="tree-viz-headline">
                      {currentStep.headline}
                    </div>
                  )}
                  {currentStep.tag && (
                    <span
                      className="tree-viz-tag"
                      style={{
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
                <div className="tree-viz-variables">
                  {Object.entries(currentStep.variables).map(([key, value]) => (
                    <div key={key} className="tree-viz-variable">
                      <b className="tree-viz-variable-key">{key}:</b>{" "}
                      {String(value)}
                    </div>
                  ))}
                </div>
              )}

              <div
                className={`tree-viz-step-card${currentStep.done ? " done" : ""}`}
              >
                <div className="tree-viz-step-label">
                  Step {currentStepIndex + 1}
                  {currentStep.done ? " · Done" : ""}
                </div>
                <div className="tree-viz-step-description">
                  {currentStep.description}
                </div>
              </div>

              {activeRunner && activeRunner.code.length > 0 && (
                <div className="tree-viz-panel">
                  <div className="tree-viz-panel-bar">
                    <span className="tree-viz-panel-tabs">
                      <button
                        type="button"
                        onClick={() => setPanelTab("code")}
                        aria-pressed={panelTab === "code"}
                        className={`tree-viz-panel-tab${panelTab === "code" ? " active" : ""}`}
                      >
                        algorithm.js
                      </button>
                      <button
                        type="button"
                        onClick={() => setPanelTab("explanation")}
                        aria-pressed={panelTab === "explanation"}
                        className={`tree-viz-panel-tab${panelTab === "explanation" ? " active" : ""}`}
                      >
                        Explanation
                      </button>
                    </span>
                    <span className="tree-viz-panel-actions">
                      {currentStep.tag && (
                        <span
                          className="tree-viz-panel-tag"
                          style={{
                            color: TAG_STYLE[currentStep.tag.tone].text,
                          }}
                        >
                          {currentStep.tag.label}
                        </span>
                      )}
                      {panelTab === "code" && (
                        <button
                          type="button"
                          onClick={() => setWrapCode((w) => !w)}
                          aria-pressed={wrapCode}
                          title={
                            wrapCode
                              ? "Disable text wrapping"
                              : "Wrap long code lines"
                          }
                          className={`tree-viz-wrap-btn${wrapCode ? " active" : ""}`}
                        >
                          {wrapCode ? "Wrap: On" : "Wrap: Off"}
                        </button>
                      )}
                    </span>
                  </div>

                  {panelTab === "code" ? (
                    <div
                      className={`tree-viz-code${wrapCode ? " wrap" : " nowrap"}`}
                    >
                      {activeRunner.code.map((line, idx) => {
                        const lineNo = idx + 1;
                        const active = currentStep.codeLine === lineNo;
                        return (
                          <div
                            key={lineNo}
                            className={`tree-viz-code-line${active ? " active" : ""}`}
                          >
                            <div className="tree-viz-code-no">{lineNo}</div>
                            <div className="tree-viz-code-text">{line}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="tree-viz-explanation">
                      <div className="tree-viz-explanation-title">
                        How the logic works
                      </div>
                      <ul>
                        {explanationLines.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                      <div className="tree-viz-explanation-step">
                        Current step: {currentStep.description}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Collapsible trace log */}
        <div className="tree-viz-log">
          <button
            type="button"
            className="tree-viz-log-toggle"
            onClick={() => setShowLog((v) => !v)}
            aria-expanded={showLog}
          >
            {showLog ? (
              <ChevronDown size={16} aria-hidden="true" />
            ) : (
              <ChevronRight size={16} aria-hidden="true" />
            )}
            Full step-by-step trace ({steps.length} steps)
          </button>
          {showLog && (
            <div className="tree-viz-log-body">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Description</th>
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
                      className={idx === currentStepIndex ? "active" : ""}
                    >
                      <td>{idx + 1}</td>
                      <td>{step.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return isFullscreen ? createPortal(visualizer, document.body) : visualizer;
}

export { ROW_HEIGHT, VIEW_WIDTH };
