import { useEffect, useMemo, useRef, useState } from "react";

export interface VizHighlight {
  index: number;
  role: "i" | "j" | "lo" | "hi" | "current" | "match" | "sorted";
}

export interface VizTag {
  label: string;
  tone: "info" | "success" | "danger";
}

export interface VizStep {
  description: string;
  array: (string | number)[];
  highlights: VizHighlight[];
  /** Optional second strip under the main array, e.g. the original input while the main row shows dp. */
  secondary?: {
    label: string;
    array: (string | number)[];
    highlights?: VizHighlight[];
  };
  structure?: { label: string; entries: (string | number)[] };
  variables: Record<string, string | number | boolean>;
  done?: boolean;
  /** big bold centerpiece text, e.g. "89 > 81" or "nums[i] + nums[j] = 9" */
  headline?: string;
  /** short colored status chip, e.g. FOUND / ELIMINATE HALF */
  tag?: VizTag;
  /** 1-indexed line in `ApproachRunner.code` to highlight for this step */
  codeLine?: number;
}

export type ApproachId = "brute" | "sub" | "optimal";

export interface ApproachRunner<TInput = number[]> {
  label: string;
  complexity: string;
  code: string[];
  run: (input: TInput, target?: number) => VizStep[];
}

interface AlgoVisualizerProps<TInput = number[]> {
  title: string;
  /** Topic icon shown before the title. Pick one that matches the problem. */
  icon?: string;
  approaches: Partial<Record<ApproachId, ApproachRunner<TInput>>>;
  defaultInput: TInput;
  /** "array" (default) parses a comma-separated number list; "string" passes the raw text through */
  inputKind?: "array" | "string";
  needsTarget?: boolean;
  defaultTarget?: number;
  /** "list" (default) renders structure.entries as a chip strip; "stack" renders an animated push/pop container; "queue" renders a horizontal FRONT/REAR cell row */
  /** Approach selected on first render; defaults to the first available one. */
  defaultApproach?: ApproachId;
  structureVariant?: "list" | "stack" | "queue";
  /** "cells" (default) renders the array as square cells; "linked-list" renders connected circular nodes with arrows and a trailing null */
  arrayVariant?: "cells" | "linked-list";
}

const STACK_BLOCK_COLORS = [
  "#2f81f7",
  "#2ea97f",
  "#a371f7",
  "#f0883e",
  "#f85149",
  "#58a6ff",
  "#db61a2",
  "#3fb950",
];

function StackContainer({
  label,
  entries,
}: {
  label: string;
  entries: (string | number)[];
}) {
  const prevEntriesRef = useRef<(string | number)[]>([]);
  const [enterKey, setEnterKey] = useState<string | null>(null);
  const [exitBlock, setExitBlock] = useState<{
    value: string | number;
    color: string;
  } | null>(null);

  useEffect(() => {
    const prev = prevEntriesRef.current;
    const cur = entries;
    let cleanup: (() => void) | undefined;
    if (cur.length > prev.length) {
      const key = `${cur.length - 1}-${cur[cur.length - 1]}`;
      setEnterKey(key);
      const t = setTimeout(() => setEnterKey(null), 450);
      cleanup = () => clearTimeout(t);
    } else if (cur.length < prev.length) {
      const removedIdx = prev.length - 1;
      setExitBlock({
        value: prev[removedIdx],
        color: STACK_BLOCK_COLORS[removedIdx % STACK_BLOCK_COLORS.length],
      });
      const t = setTimeout(() => setExitBlock(null), 450);
      cleanup = () => clearTimeout(t);
    }
    prevEntriesRef.current = cur;
    return cleanup;
  }, [entries]);

  return (
    <div style={{ marginBottom: 16 }}>
      <style>{`
        @keyframes stackDropIn {
          0% { transform: translate(34px, -46px) rotate(-22deg); opacity: 0; }
          100% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
        }
        @keyframes stackPopOut {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate(34px, -46px) rotate(22deg); opacity: 0; }
        }
      `}</style>
      <div
        style={{
          fontSize: 12.5,
          color: "hsl(var(--muted-foreground))",
          fontWeight: 600,
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", width: 120, height: 50 }}>
          {exitBlock && (
            <div
              style={{
                position: "absolute",
                left: 10,
                top: 8,
                width: 100,
                height: 36,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 14,
                color: "#06281f",
                background: exitBlock.color,
                animation: "stackPopOut 0.45s ease-in forwards",
              }}
            >
              {String(exitBlock.value)}
            </div>
          )}
        </div>
        <div
          style={{
            width: 120,
            minHeight: 50,
            display: "flex",
            flexDirection: "column-reverse",
            gap: 6,
            padding: "8px 10px",
            border: "2px solid hsl(var(--border))",
            borderTop: "none",
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
            background: "hsl(var(--card))",
          }}
        >
          {entries.length === 0 && (
            <div
              style={{
                textAlign: "center",
                color: "hsl(var(--muted-foreground))",
                fontSize: 12,
                padding: "8px 0",
              }}
            >
              empty
            </div>
          )}
          {entries.map((value, idx) => {
            const key = `${idx}-${value}`;
            const color = STACK_BLOCK_COLORS[idx % STACK_BLOCK_COLORS.length];
            return (
              <div
                key={key}
                style={{
                  height: 36,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#06281f",
                  background: color,
                  animation:
                    enterKey === key ? "stackDropIn 0.45s ease-out" : undefined,
                }}
              >
                {String(value)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const QUEUE_FRONT_COLOR = "#22d3ee";
const QUEUE_REAR_COLOR = "#a371f7";

function QueueContainer({
  label,
  entries,
}: {
  label: string;
  entries: (string | number)[];
}) {
  const prevEntriesRef = useRef<(string | number)[]>([]);
  const [enterKey, setEnterKey] = useState<string | null>(null);
  const [exitBlock, setExitBlock] = useState<{ value: string | number } | null>(
    null,
  );

  useEffect(() => {
    const prev = prevEntriesRef.current;
    const cur = entries;
    let cleanup: (() => void) | undefined;
    if (cur.length > prev.length) {
      const key = `${cur.length - 1}-${cur[cur.length - 1]}`;
      setEnterKey(key);
      const t = setTimeout(() => setEnterKey(null), 400);
      cleanup = () => clearTimeout(t);
    } else if (cur.length < prev.length) {
      setExitBlock({ value: prev[0] });
      const t = setTimeout(() => setExitBlock(null), 400);
      cleanup = () => clearTimeout(t);
    }
    prevEntriesRef.current = cur;
    return cleanup;
  }, [entries]);

  return (
    <div style={{ marginBottom: 16 }}>
      <style>{`
        @keyframes queueEnterRight {
          0% { transform: translateX(40px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes queueExitLeft {
          0% { transform: translateX(0); opacity: 1; }
          100% { transform: translateX(-40px); opacity: 0; }
        }
      `}</style>
      <div
        style={{
          fontSize: 12.5,
          color: "hsl(var(--muted-foreground))",
          fontWeight: 600,
          marginBottom: 22,
          textAlign: "center",
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          {exitBlock && (
            <div
              style={{
                position: "absolute",
                left: -56,
                bottom: 0,
                width: 48,
                height: 48,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 15,
                color: "#bae6fd",
                background: "#0d1f38",
                border: `2px solid ${QUEUE_FRONT_COLOR}`,
                animation: "queueExitLeft 0.4s ease-in forwards",
              }}
            >
              {String(exitBlock.value)}
            </div>
          )}
          {entries.length === 0 ? (
            <div
              style={{
                color: "hsl(var(--muted-foreground))",
                fontSize: 12,
                padding: "12px 20px",
              }}
            >
              empty
            </div>
          ) : (
            entries.map((value, idx) => {
              const key = `${idx}-${value}`;
              const isFront = idx === 0;
              const isRear = idx === entries.length - 1;
              const borderColor = isFront
                ? QUEUE_FRONT_COLOR
                : isRear
                  ? QUEUE_REAR_COLOR
                  : "#30363d";
              return (
                <div
                  key={key}
                  style={{ position: "relative", textAlign: "center" }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: -22,
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      gap: 4,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isFront && (
                      <span
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: 8,
                          background: "#0d3a42",
                          color: QUEUE_FRONT_COLOR,
                          border: `1px solid ${QUEUE_FRONT_COLOR}`,
                        }}
                      >
                        FRONT
                      </span>
                    )}
                    {isRear && (
                      <span
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: 8,
                          background: "#241a3a",
                          color: QUEUE_REAR_COLOR,
                          border: `1px solid ${QUEUE_REAR_COLOR}`,
                        }}
                      >
                        REAR
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 15,
                      color: "hsl(var(--foreground))",
                      background: "hsl(var(--card))",
                      border: `2px solid ${borderColor}`,
                      marginLeft: idx === 0 ? 0 : -2,
                      animation:
                        enterKey === key
                          ? "queueEnterRight 0.4s ease-out"
                          : undefined,
                    }}
                  >
                    {String(value)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const ROLE_STYLE: Record<
  VizHighlight["role"],
  { bg: string; border: string; text: string; label: string }
> = {
  i: { bg: "#0d1f38", border: "#3b82f6", text: "#93c5fd", label: "i" },
  j: { bg: "#2d1230", border: "#ec4899", text: "#fbcfe8", label: "j" },
  lo: { bg: "#1f1538", border: "#7c3aed", text: "#ddd6fe", label: "lo" },
  hi: { bg: "#38120f", border: "#dc2626", text: "#fca5a5", label: "hi" },
  current: { bg: "#0d2818", border: "#059669", text: "#a7f3d0", label: "cur" },
  match: { bg: "#3a2a0d", border: "#f59e0b", text: "#fde68a", label: "found" },
  sorted: {
    bg: "#0b2230",
    border: "#0ea5e9",
    text: "#bae6fd",
    label: "sorted",
  },
};

const TAG_STYLE: Record<VizTag["tone"], { bg: string; text: string }> = {
  info: { bg: "#1f3a6e", text: "#58a6ff" },
  success: { bg: "#1a3a2a", text: "#3fb950" },
  danger: { bg: "#3a2a1f", text: "#f0883e" },
};

const WINDOW_ROLES = new Set<VizHighlight["role"]>(["i", "j", "lo", "hi"]);

const APPROACH_ORDER: ApproachId[] = ["brute", "sub", "optimal"];

export default function AlgoVisualizer<TInput = number[]>({
  title,
  icon = "⚡",
  approaches,
  defaultInput,
  inputKind = "array",
  needsTarget,
  defaultTarget,
  defaultApproach,
  structureVariant = "list",
  arrayVariant = "cells",
}: Readonly<AlgoVisualizerProps<TInput>>) {
  const availableApproaches = APPROACH_ORDER.filter((id) => approaches[id]);

  const [selectedApproach, setSelectedApproach] = useState<ApproachId>(
    defaultApproach && availableApproaches.includes(defaultApproach)
      ? defaultApproach
      : (availableApproaches[0] ?? "brute"),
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

  const steps = useMemo<VizStep[]>(() => {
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
    }, 1000);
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

  const rolesUsed = useMemo(() => {
    const roles = new Set<VizHighlight["role"]>();
    for (const step of steps) {
      for (const h of step.highlights) roles.add(h.role);
    }
    return [...roles];
  }, [steps]);

  const highlightForIndex = (index: number): VizHighlight[] =>
    currentStep ? currentStep.highlights.filter((h) => h.index === index) : [];

  const indexFirstStep = useMemo(() => {
    const map = new Map<number, number>();
    steps.forEach((step, stepIdx) => {
      for (const h of step.highlights) {
        if (h.role !== "current" && h.role !== "match") continue;
        if (!map.has(h.index)) map.set(h.index, stepIdx);
      }
    });
    return map;
  }, [steps]);

  const jumpToIndex = (index: number) => {
    const target = indexFirstStep.get(index);
    if (target === undefined) return;
    setIsPlaying(false);
    setCurrentStepIndex(target);
  };

  const jumpToLine = (lineNo: number) => {
    const target = steps.findIndex((step) => step.codeLine === lineNo);
    if (target === -1) return;
    setIsPlaying(false);
    setCurrentStepIndex(target);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setIsPlaying(false);
      setCurrentStepIndex((i) => Math.min(steps.length - 1, i + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setIsPlaying(false);
      setCurrentStepIndex((i) => Math.max(0, i - 1));
    }
  };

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
      onKeyDown={handleKeyDown}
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
          <span style={{ fontSize: 16, fontWeight: 700 }}>
            {icon} {title}
          </span>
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
            Visualization &amp; Dry Run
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
          {inputKind === "string" ? "String" : "Array"}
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
            Target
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
          {isPlaying ? "⏸ Pause" : "▶ Play"}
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

        {rolesUsed.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 14,
              flexWrap: "wrap",
              marginBottom: 18,
            }}
          >
            {rolesUsed.map((role) => (
              <span
                key={role}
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
                    borderRadius: 4,
                    background: ROLE_STYLE[role].border,
                    display: "inline-block",
                  }}
                />
                {ROLE_STYLE[role].label}
              </span>
            ))}
          </div>
        )}

        {currentStep && (
          <>
            {arrayVariant === "linked-list" ? (
              <div
                style={{
                  display: "flex",
                  gap: 0,
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 12,
                  padding: "34px 18px 22px",
                  marginBottom: 18,
                }}
              >
                {currentStep.array.map((value, index) => {
                  const hs = highlightForIndex(index);
                  const primary = hs[0]?.role;
                  const style = primary ? ROLE_STYLE[primary] : null;
                  const emphasize =
                    primary === "current" || primary === "match";
                  const isLast = index === currentStep.array.length - 1;
                  return (
                    <div
                      key={`${index}-${value}`}
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <div
                        style={{ textAlign: "center", position: "relative" }}
                      >
                        {style && (
                          <span
                            style={{
                              position: "absolute",
                              top: -26,
                              left: "50%",
                              transform: "translateX(-50%)",
                              whiteSpace: "nowrap",
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 10,
                              background: style.bg,
                              color: style.text,
                              border: `1px solid ${style.border}`,
                            }}
                          >
                            {style.label}
                          </span>
                        )}
                        <div
                          style={{
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: `2px solid ${style ? style.border : "#30363d"}`,
                            background: style
                              ? style.bg
                              : "hsl(var(--secondary))",
                            color: style
                              ? style.text
                              : "hsl(var(--foreground))",
                            fontWeight: 700,
                            fontSize: 17,
                            transition: "all 0.3s ease",
                            transform: emphasize ? "scale(1.12)" : "scale(1)",
                            boxShadow: emphasize
                              ? `0 0 16px ${style?.border}66`
                              : "none",
                          }}
                        >
                          {value}
                        </div>
                      </div>
                      <div
                        style={{
                          color: "hsl(var(--muted-foreground))",
                          fontSize: 18,
                          padding: "0 6px",
                          marginBottom: 2,
                        }}
                      >
                        →
                      </div>
                      {isLast && (
                        <div
                          style={{
                            padding: "6px 12px",
                            borderRadius: 8,
                            border: "1px solid hsl(var(--border))",
                            background: "hsl(var(--secondary))",
                            color: "hsl(var(--muted-foreground))",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 2,
                          }}
                        >
                          null
                        </div>
                      )}
                    </div>
                  );
                })}
                {currentStep.array.length === 0 && (
                  <div
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--secondary))",
                      color: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    null
                  </div>
                )}
              </div>
            ) : (
              (() => {
                const isWindowStep = currentStep.highlights.some((h) =>
                  WINDOW_ROLES.has(h.role),
                );
                return (
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                      padding: "28px 18px 22px",
                      marginBottom: 18,
                    }}
                  >
                    {currentStep.array.map((value, index) => {
                      const hs = highlightForIndex(index);
                      const primary = hs[0]?.role;
                      const style = primary ? ROLE_STYLE[primary] : null;
                      const emphasize =
                        primary === "current" || primary === "match";
                      const dimmed = isWindowStep && !style;
                      return (
                        <div
                          key={`${index}-${value}`}
                          onClick={() => jumpToIndex(index)}
                          title={
                            indexFirstStep.has(index)
                              ? "Jump to the step that computes this cell"
                              : undefined
                          }
                          style={{
                            textAlign: "center",
                            cursor: indexFirstStep.has(index)
                              ? "pointer"
                              : "default",
                            opacity: dimmed ? 0.3 : 1,
                            transition: "opacity 0.3s ease",
                          }}
                        >
                          {style ? (
                            <div
                              style={{
                                fontSize: 13,
                                color: style.border,
                                marginBottom: 2,
                              }}
                            >
                              ↑
                            </div>
                          ) : (
                            <div
                              style={{
                                fontSize: 13,
                                marginBottom: 2,
                                visibility: "hidden",
                              }}
                            >
                              ↑
                            </div>
                          )}
                          <div
                            style={{
                              width: 58,
                              height: 58,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: 10,
                              border: `2px solid ${style ? style.border : "#30363d"}`,
                              background: style
                                ? style.bg
                                : "hsl(var(--secondary))",
                              color: style
                                ? style.text
                                : "hsl(var(--muted-foreground))",
                              fontWeight: 700,
                              fontSize: 18,
                              transition: "all 0.3s ease",
                              transform: emphasize ? "scale(1.14)" : "scale(1)",
                              boxShadow: emphasize
                                ? `0 0 16px ${style?.border}66`
                                : "none",
                            }}
                          >
                            {value}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: "hsl(var(--muted-foreground))",
                              marginTop: 6,
                              fontWeight: 600,
                            }}
                          >
                            {index}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: style?.border ?? "transparent",
                              minHeight: 14,
                            }}
                          >
                            {hs.map((h) => h.role).join("/") || "\u00A0"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}

            {currentStep.secondary && (
              <div style={{ marginBottom: 18 }}>
                <div
                  style={{
                    fontSize: 12,
                    color: "hsl(var(--muted-foreground))",
                    fontWeight: 600,
                    marginBottom: 6,
                    textAlign: "center",
                  }}
                >
                  {currentStep.secondary.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    flexWrap: "wrap",
                    alignItems: "flex-end",
                    justifyContent: "center",
                  }}
                >
                  {currentStep.secondary.array.map((value, index) => {
                    const hs = (currentStep.secondary?.highlights ?? []).filter(
                      (h) => h.index === index,
                    );
                    const primary = hs[0]?.role;
                    const style = primary ? ROLE_STYLE[primary] : null;
                    return (
                      <div
                        key={`${index}-${value}`}
                        style={{ textAlign: "center" }}
                      >
                        <div
                          style={{
                            minWidth: 44,
                            height: 36,
                            padding: "0 8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 8,
                            border: `2px solid ${style ? style.border : "#30363d"}`,
                            background: style
                              ? style.bg
                              : "hsl(var(--secondary))",
                            color: style
                              ? style.text
                              : "hsl(var(--muted-foreground))",
                            fontWeight: 700,
                            fontSize: 14,
                            transition: "all 0.3s ease",
                          }}
                        >
                          {value}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "hsl(var(--muted-foreground))",
                            marginTop: 4,
                            fontWeight: 600,
                          }}
                        >
                          {index}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(currentStep.headline || currentStep.tag) && (
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                {currentStep.headline && (
                  <div
                    style={{
                      fontSize: "clamp(18px, 5vw, 28px)",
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

            {currentStep.structure && structureVariant === "stack" && (
              <StackContainer
                label={currentStep.structure.label}
                entries={currentStep.structure.entries}
              />
            )}

            {currentStep.structure && structureVariant === "queue" && (
              <QueueContainer
                label={currentStep.structure.label}
                entries={currentStep.structure.entries}
              />
            )}

            {currentStep.structure && structureVariant === "list" && (
              <div style={{ marginBottom: 16, fontSize: 12.5 }}>
                <span
                  style={{
                    color: "hsl(var(--muted-foreground))",
                    marginRight: 8,
                    fontWeight: 600,
                  }}
                >
                  {currentStep.structure.label}:
                </span>
                {currentStep.structure.entries.length === 0 ? (
                  <span style={{ color: "hsl(var(--muted-foreground))" }}>
                    empty
                  </span>
                ) : (
                  currentStep.structure.entries.map((entry, idx) => (
                    <span
                      key={`${entry}-${idx}`}
                      style={{
                        display: "inline-block",
                        padding: "3px 10px",
                        borderRadius: 999,
                        border: "1px solid hsl(var(--border))",
                        background: "hsl(var(--secondary))",
                        color: "#bae6fd",
                        marginRight: 6,
                        marginBottom: 4,
                      }}
                    >
                      {entry}
                    </span>
                  ))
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
                {currentStep.done ? " · Done" : ""}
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
                    const hasSteps = steps.some(
                      (step) => step.codeLine === lineNo,
                    );
                    return (
                      <div
                        key={lineNo}
                        onClick={() => jumpToLine(lineNo)}
                        title={
                          hasSteps
                            ? "Jump to the first step that runs this line"
                            : undefined
                        }
                        style={{
                          padding: "1px 16px",
                          whiteSpace: "pre",
                          cursor: hasSteps ? "pointer" : "default",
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
          {showLog ? "▾" : "▸"} Full step-by-step trace ({steps.length} steps)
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
                  <th style={{ padding: "6px 8px" }}>Variables</th>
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
                    <td style={{ padding: "4px 8px" }}>
                      {Object.entries(step.variables)
                        .map(([k, v]) => `${k}=${v}`)
                        .join(", ")}
                    </td>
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
