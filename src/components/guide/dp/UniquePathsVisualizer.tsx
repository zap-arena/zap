import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import { uniquePathsCode, uniquePathsPresets } from "./data";

interface GridInput {
  rows: number;
  cols: number;
}

interface UpSnap extends DpStepBase {
  input: GridInput;
  dp: number[][];
  cur: [number, number] | null;
}

function simulate(input: GridInput): UpSnap[] {
  const { rows, cols } = input;
  const snaps: UpSnap[] = [];
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array(cols).fill(1),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      input: { rows, cols },
      dp: dp.map((row) => row.slice()),
      cur,
      chips: [
        { label: "rows", value: rows },
        { label: "cols", value: cols },
        { label: "r, c", value: cur ? `${cur[0]}, ${cur[1]}` : "-" },
        { label: "dp[r][c]", value: cur ? dp[cur[0]][cur[1]] : "-" },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(
    1,
    `dp starts as all 1s: the first row and column really are 1 (only one road in). Interior cells will be corrected below.`,
    null,
  );

  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      const top = dp[r - 1][c];
      const left = dp[r][c - 1];
      dp[r][c] = top + left;
      push(
        4,
        `dp[${r}][${c}] = from top (${top}) + from left (${left}) = ${dp[r][c]}.`,
        [r, c],
      );
    }
  }

  push(
    5,
    `Return dp[${rows - 1}][${cols - 1}] = ${dp[rows - 1][cols - 1]}.`,
    [rows - 1, cols - 1],
    `Finished: ${dp[rows - 1][cols - 1]} unique paths`,
  );
  return snaps;
}

export default function UniquePathsVisualizer() {
  return (
    <DpVisualizerShell<GridInput, UpSnap>
      icon="🤖"
      title="Unique Paths"
      codeLabel="LEETCODE 62"
      pythonCode={uniquePathsCode}
      presets={uniquePathsPresets}
      simulate={simulate}
      ariaLabel="Unique paths grid simulator"
      hint="Click a cell to resize the grid so that cell becomes the bottom-right corner. 🤖 marks the cell being computed; 🏁 is the goal."
      footerNote="Every interior cell adds the paths arriving from above and from the left. Arrow keys step cell by cell."
      sideTitle="How paths reach the current cell"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/50" /> computed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            ↓ from top · → from left
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const { rows, cols } = snap.input;
        return (
          <div className="rounded-xl border border-sky-700/25 bg-gradient-to-b from-sky-500/10 to-transparent p-3">
            <div className="flex justify-center">
              <DpGrid
                ariaPrefix="cell"
                rowCount={rows}
                colCount={cols}
                onCell={(r, c) => {
                  soundEffects.playPop();
                  setInput({ rows: r + 1, cols: c + 1 });
                }}
                cellClassName={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const computed =
                    snap.cur === null ||
                    r < snap.cur[0] ||
                    (r === snap.cur[0] && c <= snap.cur[1]);
                  return isCur
                    ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                    : r === rows - 1 && c === cols - 1
                      ? "bg-amber-400/25 border-amber-500/70"
                      : computed
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : "bg-muted/30 border-border/60";
                }}
                renderCell={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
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
                      {r === 0 && c === 0 && (
                        <span className="absolute -top-2 -left-1.5 text-[11px]">
                          ▶
                        </span>
                      )}
                      {r === rows - 1 && c === cols - 1 && (
                        <span className="absolute -top-2.5 -right-2 text-sm">
                          🏁
                        </span>
                      )}
                      {r > 0 &&
                        c > 0 &&
                        snap.cur !== null &&
                        r <= snap.cur[0] &&
                        c <= snap.cur[1] && (
                          <span className="absolute bottom-0.5 right-1 font-mono text-[9px] text-muted-foreground">
                            ↓{snap.dp[r - 1][c]} →{snap.dp[r][c - 1]}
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
        if (!cur || cur[0] === 0 || cur[1] === 0)
          return (
            <p className="text-xs text-muted-foreground">
              The first row and column are the roads along the border: exactly
              one way in, so they stay 1 in the initialisation and are never
              recomputed.
            </p>
          );
        const [r, c] = cur;
        return (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-sky-500/50 bg-sky-500/10 p-2.5">
                <span className="font-bold">↓ from top</span>
                <span className="block font-mono mt-0.5">
                  dp[{r - 1}][{c}] = {snap.dp[r - 1][c]}
                </span>
              </div>
              <div className="rounded-lg border border-violet-500/50 bg-violet-500/10 p-2.5">
                <span className="font-bold">→ from left</span>
                <span className="block font-mono mt-0.5">
                  dp[{r}][{c - 1}] = {snap.dp[r][c - 1]}
                </span>
              </div>
            </div>
            <p className="font-mono">
              dp[{r}][{c}] = {snap.dp[r - 1][c]} + {snap.dp[r][c - 1]} ={" "}
              {snap.dp[r][c]}
            </p>
          </div>
        );
      }}
      randomInput={() => ({
        rows: 1 + Math.floor(Math.random() * 4),
        cols: 1 + Math.floor(Math.random() * 5),
      })}
    />
  );
}
