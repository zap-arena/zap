import { useCallback, useEffect, useMemo, useState } from "react";
import { soundEffects } from "@/lib/soundEffects";

const PYTHON_CODE = `from collections import deque

def is_safe(i, j, n, m): return 0 <= i < n and 0 <= j < m

def oranges_rot(mat):
    n, m = len(mat), len(mat[0])
    q = deque((i, j) for i in range(n) for j in range(m) if mat[i][j] == 2)
    elapsed = 0
    dirs = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    while q:
        size = len(q)
        rotted = False
        for _ in range(size):
            x, y = q.popleft()
            for dx, dy in dirs:
                nx, ny = x + dx, y + dy
                if is_safe(nx, ny, n, m) and mat[nx][ny] == 1:
                    mat[nx][ny] = 2
                    q.append((nx, ny))
                    rotted = True
        if rotted:
            elapsed += 1
    if any(1 in row for row in mat):
        return -1
    return elapsed`.split("\n");

const PRESETS: Record<string, number[][]> = {
  "Example: two waves": [
    [2, 1, 0, 2, 1],
    [1, 0, 1, 2, 1],
    [1, 0, 0, 2, 1],
  ],
  "Classic 3×3": [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1],
  ],
  "Single source": [
    [2, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ],
  "Impossible: isolated fresh": [[2, 1, 0, 1]],
  "Already done": [
    [2, 0, 2],
    [0, 2, 0],
  ],
};

const PRESET_KEYS = Object.keys(PRESETS);

const DIRS: [number, number, string][] = [
  [1, 0, "down"],
  [0, 1, "right"],
  [-1, 0, "up"],
  [0, -1, "left"],
];

interface OrangeSnapshot {
  line: number;
  msg: string;
  g: number[][];
  rotMinute: number[][];
  q: [number, number][];
  cur: [number, number] | null;
  newly: string[];
  elapsed: number;
  done: number | null;
}

function simulateOranges(base: number[][]): OrangeSnapshot[] {
  const n = base.length;
  const m = base[0]?.length ?? 0;
  const g = base.map((row) => row.slice());
  const rotMinute = g.map((row) => row.map(() => -1));
  const q: [number, number][] = [];
  const snaps: OrangeSnapshot[] = [];
  let elapsed = 0;
  let cur: [number, number] | null = null;
  let newly: string[] = [];

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      if (g[i]?.[j] === 2) {
        q.push([i, j]);
        const row = rotMinute[i];
        if (row) row[j] = 0;
      }
    }
  }

  const count = (value: number) =>
    g.reduce(
      (total, row) => total + row.filter((cell) => cell === value).length,
      0,
    );

  const snap = (line: number, msg: string, done: number | null = null) => {
    snaps.push({
      line,
      msg,
      g: g.map((row) => row.slice()),
      rotMinute: rotMinute.map((row) => row.slice()),
      q: q.map(([i, j]) => [i, j] as [number, number]),
      cur: cur ? [cur[0], cur[1]] : null,
      newly: newly.slice(),
      elapsed,
      done,
    });
  };

  snap(
    6,
    `Start: ${q.length} rotten orange${q.length === 1 ? "" : "s"} seeded in the queue, elapsed = 0, fresh = ${count(1)}.`,
  );

  while (q.length > 0) {
    const size = q.length;
    snap(
      10,
      `Minute ${elapsed + 1}: process the ${size} orange${size === 1 ? "" : "s"} already in the queue. Oranges rotted during this wave wait for the next minute.`,
    );
    let rottedCount = 0;

    for (let k = 0; k < size; k++) {
      const cell = q.shift();
      if (!cell) continue;
      const [x, y] = cell;
      cur = [x, y];
      newly = [];
      snap(13, `Pop (${x}, ${y}). It is rotten, so check its four neighbours.`);

      for (const [dx, dy, dirName] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx < 0 || ny < 0 || nx >= n || ny >= m) {
          snap(
            16,
            `The ${dirName} neighbour (${nx}, ${ny}) is outside the grid → is_safe returns False.`,
          );
          continue;
        }

        const value = g[nx]?.[ny];
        if (value !== 1) {
          snap(
            16,
            `The ${dirName} neighbour (${nx}, ${ny}) is ${value === 2 ? "already rotten" : "empty"} → nothing to do.`,
          );
          continue;
        }

        const row = g[nx];
        if (row) row[ny] = 2;
        const minuteRow = rotMinute[nx];
        if (minuteRow) minuteRow[ny] = elapsed + 1;
        q.push([nx, ny]);
        rottedCount += 1;
        newly = [`${nx}-${ny}`];
        snap(
          17,
          `The ${dirName} neighbour (${nx}, ${ny}) is fresh → set it to 2, enqueue it, and mark this wave as productive.`,
        );
      }

      cur = null;
      newly = [];
    }

    if (rottedCount > 0) {
      elapsed += 1;
      snap(
        21,
        `The wave rotted ${rottedCount} orange${rottedCount === 1 ? "" : "s"}, so elapsed becomes ${elapsed}.`,
      );
    } else {
      snap(
        20,
        `No fresh neighbour was reachable, so elapsed stays ${elapsed} and the queue is empty.`,
      );
    }
  }

  let stuck: [number, number] | null = null;
  for (let i = 0; i < n && !stuck; i++) {
    for (let j = 0; j < m; j++) {
      if (g[i]?.[j] === 1) {
        stuck = [i, j];
        break;
      }
    }
  }

  if (stuck) {
    cur = stuck;
    snap(
      22,
      `Fresh orange still at (${stuck[0]}, ${stuck[1]}) → an unreachable orange remains.`,
    );
    cur = null;
    snap(23, "Return -1: some orange can never rot.", -1);
  } else {
    snap(24, `Every orange is rotten. Return elapsed = ${elapsed}.`, elapsed);
  }

  return snaps;
}

function OrangeGlyph({ rotten }: Readonly<{ rotten: boolean }>) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[74%] w-[74%] drop-shadow-sm"
      aria-hidden="true"
    >
      {rotten ? (
        <g>
          <circle cx="12" cy="13.6" r="8" fill="#7c4a1e" />
          <circle cx="9.6" cy="11.4" r="3.3" fill="#a16207" opacity="0.6" />
          <circle cx="14.6" cy="15.2" r="2.6" fill="#451a03" opacity="0.85" />
          <circle cx="15.1" cy="10.6" r="1.6" fill="#4d7c0f" />
          <circle cx="9.1" cy="16" r="1.3" fill="#4d7c0f" />
          <circle cx="11.8" cy="17.6" r="1" fill="#3f6212" />
          <path
            d="M12 5.6V3"
            stroke="#713f12"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M12 4c2.4-1.8 4.5-.8 4.9 1.1C14.5 6 12.9 5.3 12 4Z"
            fill="#a16207"
          />
        </g>
      ) : (
        <g>
          <circle cx="12" cy="13.6" r="8" fill="#f97316" />
          <circle cx="9.4" cy="11" r="2.6" fill="#fdba74" opacity="0.9" />
          <circle cx="15" cy="16" r="1.4" fill="#ea580c" opacity="0.75" />
          <path
            d="M12 5.6V3"
            stroke="#92400e"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M12 4c2.4-1.8 4.5-.8 4.9 1.1C14.5 6 12.9 5.3 12 4Z"
            fill="#16a34a"
          />
        </g>
      )}
    </svg>
  );
}

export default function RottenOrangesVisualizer() {
  const [presetName, setPresetName] = useState<string>(
    PRESET_KEYS[0] ?? "Example: two waves",
  );
  const [baseGrid, setBaseGrid] = useState<number[][]>(() =>
    (PRESETS[PRESET_KEYS[0] ?? "Example: two waves"] ?? []).map((row) =>
      row.slice(),
    ),
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);

  const snaps = useMemo(() => simulateOranges(baseGrid), [baseGrid]);
  const n = baseGrid.length;
  const m = baseGrid[0]?.length ?? 0;

  const safeStep = Math.min(
    Math.max(0, stepIdx),
    Math.max(0, snaps.length - 1),
  );
  const current = snaps[safeStep] ?? snaps[0];

  const loadRows = useCallback((rows: number[][]) => {
    setPlaying(false);
    setBaseGrid(rows.map((row) => row.slice()));
    setStepIdx(0);
  }, []);

  const handleRandom = () => {
    soundEffects.playPop();
    const rows: number[][] = Array.from({ length: 4 }, () =>
      Array.from({ length: 5 }, () => (Math.random() < 0.42 ? 1 : 0)),
    );
    const rotRow = Math.floor(Math.random() * rows.length);
    const rotCol = Math.floor(Math.random() * (rows[0]?.length ?? 1));
    const target = rows[rotRow];
    if (target) target[rotCol] = 2;
    loadRows(rows);
  };

  const handleToggleCell = (r: number, c: number) => {
    soundEffects.playPop();
    setPlaying(false);
    setBaseGrid((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((cell, ci) => (ci === c ? (cell + 1) % 3 : cell))
          : row,
      ),
    );
    setStepIdx(0);
  };

  // Playback timer synced with the speed slider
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

  if (!current) return null;

  const fresh = current.g.reduce(
    (total, row) => total + row.filter((cell) => cell === 1).length,
    0,
  );
  const rotten = current.g.reduce(
    (total, row) => total + row.filter((cell) => cell === 2).length,
    0,
  );

  return (
    <div
      onKeyDown={handleKeyDown}
      className="my-5 space-y-4 rounded-xl border border-border bg-card/70 p-4 text-card-foreground shadow-sm"
    >
      {/* Narration banner */}
      <div
        aria-live="polite"
        className="rounded-r-lg border border-border border-l-4 border-l-amber-400 bg-background/90 px-3.5 py-3 text-sm font-medium min-h-[3.75rem] flex items-center"
      >
        {current.msg}
      </div>

      {/* Main 2-column simulator: grid + queue (left) | live Python code (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          {/* Interactive grid panel */}
          <section
            aria-label="Orange grid simulator"
            className="rounded-xl border border-border bg-background/80 p-3.5"
          >
            {/* Live variables */}
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  elapsed
                </small>
                {current.elapsed}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  queue
                </small>
                {current.q.length}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  fresh
                </small>
                {fresh}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  rotten
                </small>
                {rotten}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  n, m
                </small>
                {n}, {m}
              </span>
            </div>

            {/* Grid */}
            <div
              role="grid"
              aria-label="Orange grid"
              className="grid gap-1 rounded-lg p-1.5 mx-auto bg-amber-100/80 dark:bg-amber-950/40 border border-amber-300/70 dark:border-amber-800/60"
              style={{
                gridTemplateColumns: `repeat(${m}, minmax(0, 1fr))`,
                maxWidth: `${Math.min(440, Math.max(220, m * 64))}px`,
              }}
            >
              {baseGrid.map((row, ri) =>
                row.map((_, ci) => {
                  const value = current.g[ri]?.[ci] ?? 0;
                  const minute = current.rotMinute[ri]?.[ci] ?? -1;
                  const isCur =
                    current.cur?.[0] === ri && current.cur?.[1] === ci;
                  const isNew = current.newly.includes(`${ri}-${ci}`);

                  return (
                    <button
                      key={`${ri}-${ci}`}
                      type="button"
                      aria-label={`row ${ri + 1} column ${ci + 1}: ${
                        value === 0
                          ? "empty"
                          : value === 1
                            ? "fresh orange"
                            : "rotten orange"
                      }`}
                      onClick={() => handleToggleCell(ri, ci)}
                      className={`relative aspect-square rounded-md border flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
                        value === 0
                          ? "bg-muted/30 border-border/60"
                          : value === 1
                            ? "bg-orange-400/15 border-orange-400/45"
                            : "bg-amber-900/20 border-amber-700/45"
                      } ${isCur ? "ring-[3px] ring-rose-500 z-10" : ""} ${
                        isNew ? "ring-2 ring-amber-400" : ""
                      }`}
                    >
                      {value !== 0 && <OrangeGlyph rotten={value === 2} />}
                      {value === 2 && minute >= 0 && (
                        <span className="absolute bottom-0 right-1 font-mono text-[9px] font-bold text-amber-800 dark:text-amber-300">
                          {minute}
                        </span>
                      )}
                    </button>
                  );
                }),
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 inline-flex">
                  <OrangeGlyph rotten={false} />
                </span>
                fresh
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 inline-flex">
                  <OrangeGlyph rotten />
                </span>
                rotten
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border border-border/60 bg-muted/30" />
                empty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" />
                current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" />
                just rotted
              </span>
            </div>

            <p className="text-[11.5px] text-muted-foreground mt-2 leading-snug">
              Click a cell to cycle empty → fresh → rotten. The tiny number is
              the minute that orange rotted (0 = rotten at the start).
            </p>

            {/* Transport controls */}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((s) => Math.max(0, s - 1));
                }}
                className="rounded-md border border-border bg-card hover:border-primary px-3 py-1.5 text-xs font-semibold cursor-pointer"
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
                className="rounded-md border border-border bg-card hover:border-primary px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(0);
                }}
                className="rounded-md border border-border bg-card hover:border-primary px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Restart
              </button>
            </div>

            {/* Scrubber */}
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

            {/* Preset, random, speed */}
            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                Grid
                <select
                  value={presetName}
                  onChange={(e) => {
                    const key = e.target.value;
                    setPresetName(key);
                    const chosen = PRESETS[key];
                    if (chosen) loadRows(chosen);
                  }}
                  className="rounded-md border border-border bg-card text-foreground px-2 py-1 text-xs font-semibold cursor-pointer"
                >
                  {PRESET_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleRandom}
                className="rounded-md border border-border bg-card hover:border-primary px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                Random
              </button>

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

          {/* BFS queue panel */}
          <section
            aria-label="BFS queue"
            className="rounded-xl border border-border bg-background/80 p-3.5"
          >
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground mb-2">
              BFS Queue · next wave
            </h4>
            <div className="flex flex-wrap gap-1.5 min-h-[44px]">
              {current.q.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Empty: no rotten orange is left to expand.
                </p>
              ) : (
                current.q.map(([i, j], idx) => (
                  <span
                    key={`${i}-${j}-${idx}`}
                    className={`rounded-md px-2 py-1 font-mono text-xs border ${
                      idx === 0
                        ? "border-2 border-rose-500 bg-rose-500/10 font-bold"
                        : "border-border bg-card"
                    }`}
                  >
                    ({i}, {j})
                  </span>
                ))
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              The front (highlighted) is popped next. Each minute drains exactly
              the entries present when the wave started; newly rotten oranges
              join the next wave.
            </p>
          </section>
        </div>

        {/* Synchronized Python code panel */}
        <section
          aria-label="Synchronized Python code"
          className="rounded-xl border border-border bg-background/80 p-3.5"
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Python · Watch Line Highlighting (LeetCode 994)
            </h4>
            <span className="font-mono text-[10.5px] text-amber-600 dark:text-amber-400 font-bold">
              Line {current.line + 1}
            </span>
          </div>
          <pre className="rounded-lg bg-slate-950 text-slate-200 py-2.5 overflow-x-auto font-mono text-[12.5px] leading-[1.65]">
            {PYTHON_CODE.map((codeLine, idx) => {
              const active = idx === current.line;
              return (
                <div
                  key={`${idx}-${codeLine}`}
                  className={`px-3 whitespace-pre border-l-4 transition-colors ${
                    active
                      ? "bg-amber-400/20 border-l-amber-400 text-amber-100 font-semibold"
                      : "border-l-transparent"
                  }`}
                >
                  {codeLine || " "}
                </div>
              );
            })}
          </pre>
          <p className="text-[11.5px] text-muted-foreground mt-2.5 leading-snug">
            Multi-source BFS: every rotten orange starts in the queue, and one
            wave = one minute. `is_safe` stays a one-line helper so the main
            logic fits on screen. Use Left/Right arrow keys when focused here to
            step line by line.
          </p>
        </section>
      </div>

      {current.done !== null && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          Finished:{" "}
          {current.done === -1
            ? "some orange is unreachable → -1"
            : `all oranges rotten in ${current.done} minute${current.done === 1 ? "" : "s"}`}
        </div>
      )}
    </div>
  );
}
