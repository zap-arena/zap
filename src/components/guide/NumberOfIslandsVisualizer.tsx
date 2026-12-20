import { useCallback, useEffect, useMemo, useState } from "react";
import { CONCEPT_STORIES } from "@/data/conceptStories";
import { soundEffects } from "@/lib/soundEffects";

const PYTHON_CODE = `def numIslands(grid):
    if not grid:
        return 0
    m, n = len(grid), len(grid[0])
    count = 0

    def dfs(i, j):
        if i < 0 or j < 0 or i >= m or j >= n or grid[i][j] != '1':
            return
        grid[i][j] = '0'  # mark visited
        dfs(i + 1, j)
        dfs(i - 1, j)
        dfs(i, j + 1)
        dfs(i, j - 1)

    for i in range(m):
        for j in range(n):
            if grid[i][j] == '1':
                count += 1
                dfs(i, j)
    return count`.split("\n");

const PRESETS: Record<string, string[]> = {
  "Example 1: one island": ["11110", "11010", "11000", "00000"],
  "Example 2: three islands": ["11000", "11000", "00100", "00011"],
  "Diagonals don’t connect": ["10101", "01010", "10101", "01010"],
  "Snake shape": ["11100", "00100", "01110", "01000", "01111"],
};

const PRESET_KEYS = Object.keys(PRESETS);

const DIRS: [number, number, number, string][] = [
  [1, 0, 10, "down"],
  [-1, 0, 11, "up"],
  [0, 1, 12, "right"],
  [0, -1, 13, "left"],
];

interface StackFrame {
  i: number;
  j: number;
  st: string;
}

interface IslandSnapshot {
  line: number;
  msg: string;
  count: number;
  scan: [number, number] | null;
  cur: [number, number] | null;
  g: string[];
  ids: number[][];
  ord: number[][];
  stack: StackFrame[];
}

function simulateIslands(base: string[][]): IslandSnapshot[] {
  const m = base.length;
  const n = base[0]?.length ?? 0;
  const g = base.map((r) => r.slice());
  const ids = g.map((r) => r.map(() => 0));
  const ord = g.map((r) => r.map(() => 0));

  let count = 0;
  let scan: [number, number] | null = null;
  let cur: [number, number] | null = null;
  const stack: StackFrame[] = [];
  const perIslandCount: Record<number, number> = {};
  const snaps: IslandSnapshot[] = [];

  const snap = (line: number, msg: string) => {
    snaps.push({
      line,
      msg,
      count,
      scan: scan ? [scan[0], scan[1]] : null,
      cur: cur ? [cur[0], cur[1]] : null,
      g: g.map((r) => r.join("")),
      ids: ids.map((r) => r.slice()),
      ord: ord.map((r) => r.slice()),
      stack: stack.map((f) => ({ ...f })),
    });
  };

  function dfs(i: number, j: number) {
    const f: StackFrame = { i, j, st: "checking" };
    stack.push(f);
    const inb = i >= 0 && j >= 0 && i < m && j < n;
    if (inb) cur = [i, j];

    snap(
      7,
      `dfs(${i}, ${j}) starts. It first asks: is this cell inside the grid and still land?`,
    );

    if (!inb) {
      f.st = "outside → return";
      snap(8, `(${i}, ${j}) is outside the grid, so dfs returns right away.`);
      stack.pop();
      const top = stack[stack.length - 1];
      cur = top ? [top.i, top.j] : null;
      return;
    }

    if (g[i]?.[j] !== "1") {
      const seen = (ids[i]?.[j] ?? 0) > 0;
      f.st = `${seen ? "visited" : "water"} → return`;
      snap(
        8,
        `(${i}, ${j}) is ${seen ? "land we already sank (visited)" : "water"}, so dfs returns.`,
      );
      stack.pop();
      const top = stack[stack.length - 1];
      cur = top ? [top.i, top.j] : null;
      return;
    }

    const rowG = g[i];
    const rowIds = ids[i];
    const rowOrd = ord[i];
    if (rowG && rowIds && rowOrd) {
      rowG[j] = "0";
      rowIds[j] = count;
      perIslandCount[count] = (perIslandCount[count] ?? 0) + 1;
      rowOrd[j] = perIslandCount[count] ?? 1;
    }
    f.st = "sunk, exploring";

    snap(
      9,
      `Land! Sink (${i}, ${j}) by setting it to '0' so nobody counts it again. It’s visit number ${perIslandCount[count]} of this island.`,
    );

    for (const [di, dj, lineNum, dirName] of DIRS) {
      snap(
        lineNum,
        `From (${i}, ${j}), call dfs on the cell ${dirName}: (${i + di}, ${j + dj}).`,
      );
      dfs(i + di, j + dj);
    }

    f.st = "done";
    snap(
      13,
      `All four neighbors of (${i}, ${j}) are handled, so this dfs call ends and control goes back to its caller.`,
    );
    stack.pop();
    const top = stack[stack.length - 1];
    cur = top ? [top.i, top.j] : null;
  }

  snap(
    4,
    `Start. m = ${m} rows, n = ${n} columns, count = 0. Now the loops will look at every cell.`,
  );

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      scan = [i, j];
      cur = null;
      const val = g[i]?.[j] ?? "0";
      const sunkAlready = (ids[i]?.[j] ?? 0) > 0;
      snap(
        17,
        `Scan loop at i = ${i}, j = ${j}. grid[${i}][${j}] is '${val}'${
          val === "1"
            ? ", which is unvisited land."
            : sunkAlready
              ? ", a cell of an island we already sank, so skip it."
              : ", water, so skip it."
        }`,
      );

      if (val === "1") {
        count += 1;
        snap(18, `New island found. count becomes ${count}.`);
        snap(19, `Call dfs(${i}, ${j}) to sink the whole island.`);
        dfs(i, j);
        cur = null;
        snap(
          16,
          `dfs is finished. Island ${count} is completely sunk. The scan continues.`,
        );
      }
    }
  }

  scan = null;
  cur = null;
  snap(20, `Loops are done. The function returns count = ${count}.`);
  return snaps;
}

function islandHue(id: number): string {
  return `hsl(${(id * 67 + 20) % 360} 55% 38%)`;
}

export default function NumberOfIslandsVisualizer() {
  const [presetName, setPresetName] = useState<string>(
    PRESET_KEYS[0] ?? "Example 1: one island",
  );
  const [baseGrid, setBaseGrid] = useState<string[][]>(() =>
    (PRESETS[PRESET_KEYS[0] ?? "Example 1: one island"] ?? []).map((r) =>
      r.split(""),
    ),
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [activeBeat, setActiveBeat] = useState<number | null>(2);

  const story = CONCEPT_STORIES["number-of-islands"];
  const snaps = useMemo(() => simulateIslands(baseGrid), [baseGrid]);
  const m = baseGrid.length;
  const n = baseGrid[0]?.length ?? 0;

  const safeStep = Math.min(
    Math.max(0, stepIdx),
    Math.max(0, snaps.length - 1),
  );
  const current = snaps[safeStep] ?? snaps[0];

  const loadRows = useCallback((rows: string[]) => {
    setPlaying(false);
    setBaseGrid(rows.map((r) => r.split("")));
    setStepIdx(0);
  }, []);

  const handleRandom = () => {
    soundEffects.playPop();
    const randomRows = Array.from({ length: 5 }, () =>
      Array.from({ length: 6 }, () => (Math.random() < 0.5 ? "1" : "0")).join(
        "",
      ),
    );
    loadRows(randomRows);
  };

  const handleToggleCell = (r: number, c: number) => {
    soundEffects.playPop();
    setPlaying(false);
    setBaseGrid((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((cell, ci) =>
              ci === c ? (cell === "1" ? "0" : "1") : cell,
            )
          : row,
      ),
    );
    setStepIdx(0);
  };

  // Playback timer synced with speed slider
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

  const activeStoryCard =
    activeBeat !== null ? story?.cards[activeBeat] : undefined;

  return (
    <div
      onKeyDown={handleKeyDown}
      className="my-5 space-y-4 rounded-xl border border-border bg-card/70 p-4 text-card-foreground shadow-sm"
    >
      {/* Inline 4-Beat LeetCode 200 Story Rail */}
      {story && (
        <div className="rounded-lg border border-border bg-background/70 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                User Story &amp; Intuition · LeetCode 200
              </span>
              <h3 className="text-sm font-extrabold">{story.tagline}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {story.cards.map((card, idx) => (
                <button
                  key={card.step}
                  type="button"
                  onClick={() => {
                    soundEffects.playPop();
                    setActiveBeat((prev) => (prev === idx ? null : idx));
                  }}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                    activeBeat === idx
                      ? "bg-teal-600 text-white border-teal-600"
                      : "bg-card border-border text-muted-foreground hover:border-teal-500"
                  }`}
                >
                  {card.step}.{" "}
                  {card.step === 1
                    ? "Disaster"
                    : card.step === 2
                      ? "Trap"
                      : card.step === 3
                        ? "Epiphany"
                        : "Blueprint"}
                </button>
              ))}
            </div>
          </div>

          {activeStoryCard && (
            <div className="rounded-md border border-border/80 bg-card p-3 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-foreground">
                  {activeStoryCard.badge} — {activeStoryCard.title}
                </strong>
                <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                  {activeStoryCard.subtitle}
                </span>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {activeStoryCard.story}
              </p>
              <div className="pt-1 font-semibold text-amber-700 dark:text-amber-300">
                Key Takeaway: {activeStoryCard.keyTakeaway}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Watch the Code Run Narration Banner */}
      <div
        aria-live="polite"
        className="rounded-r-lg border border-border border-l-4 border-l-amber-400 bg-background/90 px-3.5 py-3 text-sm font-medium min-h-[3.75rem] flex items-center"
      >
        {current.msg}
      </div>

      {/* Main 2-Column Simulator: Grid + Call Stack (Left) | Live Python Code (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          {/* Interactive Grid Panel */}
          <section
            aria-label="Island Grid Simulator"
            className="rounded-xl border border-border bg-background/80 p-3.5"
          >
            {/* Live Variables */}
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  count
                </small>
                {current.count}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  i
                </small>
                {current.scan ? current.scan[0] : "-"}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  j
                </small>
                {current.scan ? current.scan[1] : "-"}
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold">
                <small className="font-normal text-muted-foreground mr-1">
                  m, n
                </small>
                {m}, {n}
              </span>
            </div>

            {/* 2D Clickable Island Grid */}
            <div
              role="grid"
              aria-label="Island grid"
              className="grid gap-1 rounded-lg p-1.5 mx-auto bg-sky-200/75 dark:bg-sky-950/65 border border-sky-300/60 dark:border-sky-800/60"
              style={{
                gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
                maxWidth: `${Math.min(440, Math.max(220, n * 64))}px`,
              }}
            >
              {baseGrid.map((row, ri) =>
                row.map((_, ci) => {
                  const sunkId = current.ids[ri]?.[ci] ?? 0;
                  const isLandUnsunk = current.g[ri]?.[ci] === "1";
                  const isCur =
                    current.cur?.[0] === ri && current.cur?.[1] === ci;
                  const isScan =
                    current.scan?.[0] === ri && current.scan?.[1] === ci;
                  const visitOrd = current.ord[ri]?.[ci] ?? 0;

                  const cellBg = sunkId
                    ? islandHue(sunkId)
                    : isLandUnsunk
                      ? "rgb(95 148 126)"
                      : "transparent";

                  return (
                    <button
                      key={`${ri}-${ci}`}
                      type="button"
                      aria-label={`row ${ri + 1} column ${ci + 1}`}
                      onClick={() => handleToggleCell(ri, ci)}
                      className={`relative aspect-square rounded-[4px] border-0 p-0 cursor-pointer flex items-center justify-center font-bold text-sm text-white transition-transform active:scale-95 ${
                        isCur ? "ring-[3px] ring-rose-500 z-10" : ""
                      }`}
                      style={{ background: cellBg }}
                    >
                      {sunkId > 0 ? visitOrd : ""}
                      {isScan && (
                        <span
                          aria-hidden="true"
                          className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-slate-900 dark:bg-white shadow"
                        />
                      )}
                    </button>
                  );
                }),
              )}
            </div>

            <p className="text-[11.5px] text-muted-foreground mt-2.5 leading-snug">
              Click a cell to flip land and water. Dot = outer scan loop `(i,
              j)`. Red outline = active `dfs` cell. Numbers = order `dfs`
              visited and sank cells.
            </p>

            {/* Transport Controls */}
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
                className="flex-1 min-w-[120px] accent-rose-500 cursor-pointer"
              />
              <span className="font-mono text-[11.5px] text-muted-foreground whitespace-nowrap">
                Step {safeStep + 1} of {snaps.length}
              </span>
            </div>

            {/* Preset, Random, Speed */}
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
                  {PRESET_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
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
                  className="w-20 accent-rose-500 cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* Recursion Call Stack Panel */}
          <section
            aria-label="Call stack"
            className="rounded-xl border border-border bg-background/80 p-3.5"
          >
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground mb-2">
              Recursion Call Stack
            </h4>
            <div className="flex flex-col-reverse gap-1.5 min-h-[44px]">
              {current.stack.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Empty: only the outer `(i, j)` scan loop is running.
                </p>
              ) : (
                current.stack.map((frame, idx) => {
                  const isTop = idx === current.stack.length - 1;
                  const isBaseReturn = /outside|water|visited/.test(frame.st);
                  return (
                    <div
                      key={`${frame.i}-${frame.j}-${idx}`}
                      className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1 font-mono text-xs ${
                        isTop
                          ? "border-2 border-rose-500 bg-rose-500/10 font-bold"
                          : "border-border bg-card"
                      } ${isBaseReturn ? "opacity-75" : ""}`}
                    >
                      <span>
                        dfs({frame.i}, {frame.j})
                      </span>
                      <span className="font-sans text-[11px] text-muted-foreground">
                        {frame.st}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Each `dfs` call pauses here waiting for its 4 neighbors to return.
              The top highlighted frame is executing now.
            </p>
          </section>
        </div>

        {/* Synchronized Highlighted Python Panel */}
        <section
          aria-label="Synchronized Python Code"
          className="rounded-xl border border-border bg-background/80 p-3.5"
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-muted-foreground">
              Python · Watch Line Highlighting (LeetCode 200)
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
            `dfs` checks four neighbors in order: down, up, right, left. Sinking
            each land cell (`grid[i][j] = '0'`) prevents recounting it later.
            Use Left/Right arrow keys when focused here to step line by line.
          </p>
        </section>
      </div>
    </div>
  );
}
