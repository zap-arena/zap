import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { soundEffects } from "@/lib/soundEffects";
import FullscreenButton from "../FullscreenButton";
import { useElementFullscreen } from "../useElementFullscreen";

export interface DpChip {
  label: string;
  value: string | number;
}

/** Shared labelled grid used by the 2D DP visualizers. */
export function DpGrid({
  rowCount,
  colCount,
  rowLabels,
  colLabels,
  cellClassName,
  renderCell,
  onCell,
  ariaPrefix,
}: Readonly<{
  rowCount: number;
  colCount: number;
  rowLabels?: string[];
  colLabels?: string[];
  cellClassName: (row: number, col: number) => string;
  renderCell: (row: number, col: number) => ReactNode;
  onCell?: (row: number, col: number) => void;
  ariaPrefix: string;
}>) {
  return (
    <div className="overflow-x-auto">
      <div className="inline-flex flex-col gap-1 mx-auto">
        <div className="flex gap-1 items-center">
          <div className="w-7 shrink-0" />
          {Array.from({ length: colCount }, (_, c) => (
            <div
              key={`col-${c}`}
              className="w-12 shrink-0 text-center font-mono text-[10px] font-bold text-muted-foreground"
            >
              {colLabels?.[c] ?? c}
            </div>
          ))}
        </div>
        {Array.from({ length: rowCount }, (_, r) => (
          <div key={`row-${r}`} className="flex gap-1 items-center">
            <div className="w-7 shrink-0 text-right font-mono text-[10px] font-bold text-muted-foreground pr-1">
              {rowLabels?.[r] ?? r}
            </div>
            {Array.from({ length: colCount }, (_, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                aria-label={`${ariaPrefix} row ${r} column ${c}`}
                onClick={onCell ? () => onCell(r, c) : undefined}
                className={`relative h-12 w-12 shrink-0 rounded-lg border flex items-center justify-center transition-transform ${cellClassName(
                  r,
                  c,
                )} ${onCell ? "cursor-pointer active:scale-95" : "cursor-default"}`}
              >
                {renderCell(r, c)}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface DpStepBase {
  /** 0-based index into the Python code lines. */
  line: number;
  msg: string;
  chips: DpChip[];
  finished?: string | null;
}

export interface DpVisualContext<TInput, TStep> {
  snap: TStep;
  input: TInput;
  setInput: (next: TInput) => void;
  stepIndex: number;
}

interface DpVisualizerShellProps<TInput, TStep extends DpStepBase> {
  icon: string;
  title: string;
  /** e.g. "LEETCODE 70" shown in the code panel heading. */
  codeLabel: string;
  pythonCode: string[];
  presets: Record<string, TInput>;
  simulate: (input: TInput) => TStep[];
  renderVisual: (ctx: DpVisualContext<TInput, TStep>) => ReactNode;
  sideTitle?: string;
  renderSide?: (ctx: DpVisualContext<TInput, TStep>) => ReactNode;
  legend?: ReactNode;
  hint?: string;
  randomInput?: () => TInput;
  ariaLabel: string;
  footerNote?: string;
}

export default function DpVisualizerShell<TInput, TStep extends DpStepBase>({
  icon,
  title,
  codeLabel,
  pythonCode,
  presets,
  simulate,
  renderVisual,
  sideTitle,
  renderSide,
  legend,
  hint,
  randomInput,
  ariaLabel,
  footerNote,
}: Readonly<DpVisualizerShellProps<TInput, TStep>>) {
  const presetKeys = useMemo(() => Object.keys(presets), [presets]);
  const firstPreset = presetKeys[0] ?? "";
  const [presetName, setPresetName] = useState(firstPreset);
  const [input, setInputState] = useState<TInput>(
    () => presets[firstPreset] as TInput,
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const {
    ref: rootRef,
    isFullscreen,
    toggle: toggleFullscreen,
  } = useElementFullscreen<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [fitSize, setFitSize] = useState({ width: 0, height: 0 });
  const [visualScale, setVisualScale] = useState(1);

  const snaps = useMemo(() => simulate(input), [simulate, input]);
  const safeStep = Math.min(
    Math.max(0, stepIdx),
    Math.max(0, snaps.length - 1),
  );
  const current = snaps[safeStep] ?? snaps[0];

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const stageWidth = stage.clientWidth;
      const stageHeight = stage.clientHeight;
      const contentWidth = content.offsetWidth;
      const contentHeight = content.offsetHeight;
      if (!stageWidth || !stageHeight || !contentWidth || !contentHeight) return;

      const maxScale = isFullscreen ? 3 : 1.75;
      const fitScale = Math.min(stageWidth / contentWidth, stageHeight / contentHeight);
      const scale = isFullscreen
        ? Math.min(maxScale, fitScale)
        : Math.min(maxScale, Math.max(1, fitScale));

      setVisualScale((prev) =>
        Math.abs(prev - scale) < 0.001 ? prev : scale,
      );
      const nextWidth = contentWidth * scale;
      const nextHeight = contentHeight * scale;
      setFitSize((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight },
      );
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(content);
    window.addEventListener("resize", schedule);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isFullscreen]);

  if (!current) return null;

  const setInput = useCallback((next: TInput) => {
    setPlaying(false);
    setInputState(next);
    setStepIdx(0);
    setPresetName("");
  }, []);

  const loadPreset = useCallback(
    (name: string) => {
      setPlaying(false);
      setPresetName(name);
      setInputState(presets[name] as TInput);
      setStepIdx(0);
    },
    [presets],
  );

  const handleRandom = () => {
    if (!randomInput) return;
    soundEffects.playPop();
    setPlaying(false);
    setPresetName("");
    setInputState(randomInput());
    setStepIdx(0);
  };

  useEffect(() => {
    if (!playing) return;
    const ms = 900 / speed ** 1.2;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= snaps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, speed, snaps.length]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setPlaying(false);
      setStepIdx((s) => Math.min(snaps.length - 1, s + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPlaying(false);
      setStepIdx((s) => Math.max(0, s - 1));
    }
  };

  const jumpToLine = (lineIndex: number) => {
    const target = snaps.findIndex((s) => s.line === lineIndex);
    if (target === -1) return;
    setPlaying(false);
    setStepIdx(target);
  };

  if (!current) return null;

  const ctx: DpVisualContext<TInput, TStep> = {
    snap: current,
    input,
    setInput,
    stepIndex: safeStep,
  };

  const buttonClass =
    "rounded-md border border-border bg-card hover:border-primary px-3 py-1.5 text-xs font-semibold cursor-pointer";

  return (
    <div
      ref={rootRef}
      onKeyDown={handleKeyDown}
      className="visualizer-shell my-5 space-y-4 rounded-xl border border-border bg-card/70 p-4 text-card-foreground shadow-sm"
    >
      <div
        aria-live="polite"
        className="rounded-r-lg border border-border border-l-4 border-l-amber-400 bg-background/90 px-3.5 py-3 text-sm font-medium min-h-[3.75rem] flex items-center"
      >
        {current.msg}
      </div>

      <div className="visualizer-grid grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="visualizer-left space-y-4">
          <section
            aria-label={ariaLabel}
            className="visualizer-panel rounded-xl border border-border bg-background/80 p-3.5"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-sm font-extrabold mr-1">
                {icon} {title}
              </span>
              {current.chips.map((chip) => (
                <span
                  key={chip.label}
                  className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold"
                >
                  <small className="font-normal text-muted-foreground mr-1">
                    {chip.label}
                  </small>
                  {chip.value}
                </span>
              ))}
            </div>

            <div className="visualizer-canvas">
              <div
                className="visualizer-fit"
                style={{
                  width: fitSize.width || undefined,
                  height: fitSize.height || undefined,
                }}
              >
                <div
                  ref={contentRef}
                  className="visualizer-content"
                  style={{ transform: `scale(${visualScale})` }}
                >
                  {renderVisual(ctx)}
                </div>
              </div>
            </div>
            {legend}
            {hint && (
              <p className="text-[11.5px] text-muted-foreground mt-2 leading-snug">
                {hint}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((s) => Math.max(0, s - 1));
                }}
                className={buttonClass}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                    return;
                  }
                  if (safeStep >= snaps.length - 1) setStepIdx(0);
                  setPlaying(true);
                }}
                className="rounded-md border border-primary bg-primary text-primary-foreground px-3.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                {playing ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((s) => Math.min(snaps.length - 1, s + 1));
                }}
                className={buttonClass}
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(0);
                }}
                className={buttonClass}
              >
                Restart
              </button>
              <FullscreenButton
                active={isFullscreen}
                onClick={() => void toggleFullscreen()}
                className={`${buttonClass} inline-flex items-center gap-1.5`}
              />
            </div>

            <div className="flex items-center gap-2.5 mt-2.5">
              <input
                type="range"
                aria-label="Step"
                min={0}
                max={Math.max(0, snaps.length - 1)}
                value={safeStep}
                onChange={(e) => {
                  setPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                className="flex-1 min-w-[120px] accent-amber-500 cursor-pointer"
              />
              <span className="font-mono text-[11.5px] text-muted-foreground whitespace-nowrap">
                Step {safeStep + 1} of {snaps.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Input
                <select
                  value={presetName}
                  onChange={(e) => {
                    soundEffects.playPop();
                    loadPreset(e.target.value);
                  }}
                  className="rounded-md border border-border bg-card text-foreground px-2 py-1 text-xs font-semibold cursor-pointer"
                >
                  {presetName === "" && <option value="">Custom</option>}
                  {presetKeys.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </label>

              {randomInput && (
                <button
                  type="button"
                  onClick={handleRandom}
                  className={buttonClass}
                >
                  Random
                </button>
              )}

              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Speed
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-20 accent-amber-500 cursor-pointer"
                />
              </label>
            </div>
          </section>

          {renderSide && (
            <section
              aria-label={sideTitle ?? "State panel"}
              className="state-panel rounded-xl border border-border bg-background/80 p-3.5"
            >
              {sideTitle && (
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground mb-2">
                  {sideTitle}
                </h4>
              )}
              {renderSide(ctx)}
            </section>
          )}
        </div>

        <section
          aria-label="Synchronized Python code"
          className="code-panel rounded-xl border border-border bg-background/80 p-3.5"
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Python · Watch Line Highlighting ({codeLabel})
            </h4>
            <span className="font-mono text-[10.5px] text-amber-600 dark:text-amber-400 font-bold">
              Line {current.line + 1}
            </span>
          </div>
          <pre className="rounded-lg bg-[hsl(var(--secondary))] text-foreground py-2.5 overflow-x-auto font-mono text-[12.5px] leading-[1.65]">
            {pythonCode.map((codeLine, idx) => {
              const active = idx === current.line;
              const hasSteps = snaps.some((s) => s.line === idx);
              return (
                <button
                  key={`${idx}-${codeLine}`}
                  type="button"
                  onClick={() => jumpToLine(idx)}
                  title={
                    hasSteps
                      ? "Jump to the first step that runs this line"
                      : undefined
                  }
                  className={`block w-full border-0 border-l-4 bg-transparent px-3 text-left font-inherit whitespace-pre transition-colors ${
                    hasSteps ? "cursor-pointer" : ""
                  } ${
                    active
                      ? "bg-amber-400/20 border-l-amber-400 font-semibold"
                      : "border-l-transparent"
                  }`}
                >
                  {codeLine || " "}
                </button>
              );
            })}
          </pre>
          {footerNote && (
            <p className="text-[11.5px] text-muted-foreground mt-2.5 leading-snug">
              {footerNote}
            </p>
          )}
        </section>
      </div>

      {current.finished && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          {current.finished}
        </div>
      )}
    </div>
  );
}
