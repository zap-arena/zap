import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import {
  uniquePathsWithObstaclesCode,
  uniquePathsWithObstaclesPresets,
} from "./data";

interface Up2Snap extends DpStepBase {
  grid: number[][];
  dp: number[][];
  cur: [number, number] | null;
  blocked: boolean;
}

function simulate(gridIn: number[][]): Up2Snap[] {
  const grid = gridIn.map((row) => row.slice());
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const snaps: Up2Snap[] = [];
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array(cols).fill(0),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    blocked: boolean,
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      grid: grid.map((row) => row.slice()),
      dp: dp.map((row) => row.slice()),
      cur,
      blocked,
      chips: [
        { label: "r, c", value: cur ? `${cur[0]}, ${cur[1]}` : "-" },
        { label: "dp[r][c]", value: cur ? dp[cur[0]][cur[1]] : "-" },
        { label: "answer", value: dp[rows - 1]?.[cols - 1] ?? 0 },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  dp[0][0] = grid[0]?.[0] === 1 ? 0 : 1;
  push(
    3,
    grid[0]?.[0] === 1
      ? "Start cell is an obstacle 🧱, so dp[0][0] = 0 and every path dies at birth."
      : "dp[0][0] = 1: exactly one way to stand at the start.",
    [0, 0],
    grid[0]?.[0] === 1,
  );

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) continue;
      if (grid[r][c] === 1) {
        dp[r][c] = 0;
        push(
          7,
          `Cell (${r}, ${c}) is an obstacle 🧱: dp = 0 and the loop continues past it.`,
          [r, c],
          true,
        );
        continue;
      }
      if (r > 0) {
        dp[r][c] += dp[r - 1][c];
        push(
          10,
          `Add from top: dp[${r - 1}][${c}] = ${dp[r - 1][c]}. dp[${r}][${c}] is now ${dp[r][c]}.`,
          [r, c],
          false,
        );
      }
      if (c > 0) {
        dp[r][c] += dp[r][c - 1];
        push(
          12,
          `Add from left: dp[${r}][${c - 1}] = ${dp[r][c - 1]}. dp[${r}][${c}] = ${dp[r][c]}.`,
          [r, c],
          false,
        );
      }
    }
  }

  const answer = dp[rows - 1]?.[cols - 1] ?? 0;
  push(
    13,
    `Return dp[${rows - 1}][${cols - 1}] = ${answer}.`,
    [rows - 1, cols - 1],
    grid[rows - 1]?.[cols - 1] === 1,
    `Finished: ${answer} path${answer === 1 ? "" : "s"} around the obstacles`,
  );
  return snaps;
}

export default function UniquePathsWithObstaclesVisualizer() {
  return (
    <DpVisualizerShell<number[][], Up2Snap>
      icon="🧱"
      title="Unique Paths II"
      codeLabel="LEETCODE 63"
      pythonCode={uniquePathsWithObstaclesCode}
      presets={uniquePathsWithObstaclesPresets}
      simulate={simulate}
      ariaLabel="Unique paths with obstacles simulator"
      hint="Click a cell to toggle a brick wall 🧱. Obstacles reset dp to 0, which also cuts off every cell that only depended on them."
      footerNote="Same recurrence as Unique Paths, plus one guard: blocked cells stay 0 and contribute nothing to their neighbours. Arrow keys step add-by-add."
      sideTitle="Blocked or open?"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-orange-800/80" /> obstacle
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/40" /> reachable
            (dp &gt; 0)
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const rows = snap.grid.length;
        const cols = snap.grid[0]?.length ?? 0;
        return (
          <div className="rounded-xl border border-orange-700/25 bg-gradient-to-b from-orange-500/10 to-transparent p-3">
            <div className="flex justify-center">
              <DpGrid
                ariaPrefix="cell"
                rowCount={rows}
                colCount={cols}
                onCell={(r, c) => {
                  soundEffects.playPop();
                  setInput(
                    snap.grid.map((row, ri) =>
                      row.map((cell, ci) =>
                        ri === r && ci === c ? (cell === 1 ? 0 : 1) : cell,
                      ),
                    ),
                  );
                }}
                cellClassName={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const blocked = snap.grid[r][c] === 1;
                  const reached = (snap.dp[r][c] ?? 0) > 0;
                  return isCur
                    ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                    : blocked
                      ? "bg-orange-900/50 border-orange-700/70"
                      : reached
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : "bg-muted/30 border-border/60";
                }}
                renderCell={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  if (snap.grid[r][c] === 1) {
                    return (
                      <>
                        <span className="text-lg leading-none">🧱</span>
                        {isCur && (
                          <span className="absolute -top-2.5 -right-2 text-sm">
                            🤖
                          </span>
                        )}
                      </>
                    );
                  }
                  return (
                    <>
                      <span className="font-mono text-base font-extrabold">
                        {snap.dp[r][c]}
                      </span>
                      {isCur && (
                        <span className="absolute -top-2.5 -right-2 text-sm">
                          🤖
                        </span>
                      )}
                      {r === rows - 1 && c === cols - 1 && (
                        <span className="absolute -top-2 -left-1.5 text-[11px]">
                          🏁
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const cur = snap.cur;
        if (!cur)
          return (
            <p className="text-xs text-muted-foreground">
              Waiting for the start cell.
            </p>
          );
        const [r, c] = cur;
        if (snap.blocked && snap.grid[r]?.[c] === 1)
          return (
            <div className="rounded-lg border border-orange-600/60 bg-orange-500/10 p-2.5 text-xs">
              <span className="font-bold">
                🧱 Obstacle at ({r}, {c})
              </span>
              <span className="block mt-0.5 font-mono">
                dp[{r}][{c}] = 0 — neighbours get nothing from here
              </span>
            </div>
          );
        return (
          <div className="space-y-2 text-xs">
            <p className="font-mono">
              dp[{r}][{c}] ← {r > 0 ? `top ${snap.dp[r - 1][c]}` : "—"}
              {r > 0 && c > 0 ? " · " : ""}
              {c > 0 ? `left ${snap.dp[r][c - 1]}` : "—"} ={" "}
              <strong>{snap.dp[r][c]}</strong>
            </p>
            <p className="text-muted-foreground">
              A zero in this cell propagates: anything that depended only on
              this cell also stays at 0.
            </p>
          </div>
        );
      }}
      randomInput={() => {
        const rows = 3 + Math.floor(Math.random() * 2);
        const cols = 3 + Math.floor(Math.random() * 2);
        const g = Array.from({ length: rows }, () =>
          Array.from({ length: cols }, () => (Math.random() < 0.22 ? 1 : 0)),
        );
        if (g[0]) g[0][0] = 0;
        const last = g[rows - 1];
        if (last) last[cols - 1] = 0;
        return g;
      }}
    />
  );
}
