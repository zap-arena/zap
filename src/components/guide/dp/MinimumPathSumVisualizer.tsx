import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import { minimumPathSumCode, minimumPathSumPresets } from "./data";

interface MinPathSnap extends DpStepBase {
  grid: number[][];
  dp: number[][];
  cur: [number, number] | null;
  from: "start" | "top" | "left" | "left-only" | "top-only" | null;
  path: string[];
}

function simulate(gridIn: number[][]): MinPathSnap[] {
  const grid = gridIn.map((row) => row.slice());
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const snaps: MinPathSnap[] = [];
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array(cols).fill(0),
  );
  const parent: ("start" | "top" | "left")[][] = Array.from(
    { length: rows },
    () => new Array(cols).fill("start"),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    from: MinPathSnap["from"],
    finished?: string,
  ) => {
    const path: string[] = [];
    if (finished && rows > 0 && cols > 0) {
      let r = rows - 1;
      let c = cols - 1;
      while (r > 0 || c > 0) {
        path.push(`${r}-${c}`);
        if (parent[r]?.[c] === "top") r -= 1;
        else if (parent[r]?.[c] === "left") c -= 1;
        else break;
      }
      path.push("0-0");
      path.reverse();
    }
    snaps.push({
      line,
      msg,
      grid: grid.map((row) => row.slice()),
      dp: dp.map((row) => row.slice()),
      cur,
      from,
      path,
      chips: [
        { label: "r, c", value: cur ? `${cur[0]}, ${cur[1]}` : "-" },
        { label: "cost", value: cur ? grid[cur[0]][cur[1]] : "-" },
        { label: "dp[r][c]", value: cur ? dp[cur[0]][cur[1]] : "-" },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(2, `Create an empty dp table for the ${rows}×${cols} grid.`, null, null);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cost = grid[r][c];
      if (r === 0 && c === 0) {
        dp[r][c] = cost;
        parent[r][c] = "start";
        push(
          6,
          `Start cell: dp[0][0] = grid[0][0] = ${cost}.`,
          [r, c],
          "start",
        );
      } else if (r === 0) {
        dp[r][c] = cost + dp[r][c - 1];
        parent[r][c] = "left";
        push(
          8,
          `First row — only one way in, from the left: ${cost} + dp[${r}][${c - 1}] (${dp[r][c - 1]}) = ${dp[r][c]}.`,
          [r, c],
          "left-only",
        );
      } else if (c === 0) {
        dp[r][c] = cost + dp[r - 1][c];
        parent[r][c] = "top";
        push(
          10,
          `First column — only one way in, from above: ${cost} + dp[${r - 1}][${c}] (${dp[r - 1][c]}) = ${dp[r][c]}.`,
          [r, c],
          "top-only",
        );
      } else {
        const top = dp[r - 1][c];
        const left = dp[r][c - 1];
        const fromTop = top <= left;
        dp[r][c] = cost + Math.min(top, left);
        parent[r][c] = fromTop ? "top" : "left";
        push(
          12,
          `min(top ${top}, left ${left}) is ${Math.min(top, left)} (${fromTop ? "from above" : "from the left"}), so dp[${r}][${c}] = ${cost} + ${Math.min(top, left)} = ${dp[r][c]}.`,
          [r, c],
          fromTop ? "top" : "left",
        );
      }
    }
  }

  const answer = dp[rows - 1]?.[cols - 1] ?? 0;
  push(
    13,
    `Return dp[${rows - 1}][${cols - 1}] = ${answer}. Follow the chosen arrows backwards to see the cheapest route.`,
    [rows - 1, cols - 1],
    null,
    `Finished: minimum path sum ${answer}`,
  );
  return snaps;
}

export default function MinimumPathSumVisualizer() {
  return (
    <DpVisualizerShell<number[][], MinPathSnap>
      icon="🛣️"
      title="Minimum Path Sum"
      codeLabel="LEETCODE 64"
      pythonCode={minimumPathSumCode}
      presets={minimumPathSumPresets}
      simulate={simulate}
      ariaLabel="Minimum path sum grid simulator"
      hint="Click a toll cell to cycle its cost ₹1 → ₹9. The big number is the toll, the small corner number is the cheapest trip ending there. 🤖 is the traveller being priced."
      footerNote="dp[r][c] = toll + cheapest way in. The final step traces the optimal route backwards. Arrow keys step cell by cell."
      sideTitle="Cheapest way into this cell"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/50" /> on
            cheapest route
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-sky-400" /> chosen
            neighbour
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const rows = snap.grid.length;
        const cols = snap.grid[0]?.length ?? 0;
        return (
          <div className="rounded-xl border border-teal-700/25 bg-gradient-to-b from-teal-500/10 to-transparent p-3">
            <div className="flex justify-center">
              <DpGrid
                ariaPrefix="toll cell"
                rowCount={rows}
                colCount={cols}
                onCell={(r, c) => {
                  soundEffects.playPop();
                  setInput(
                    snap.grid.map((row, ri) =>
                      row.map((cell, ci) =>
                        ri === r && ci === c
                          ? cell >= 9
                            ? 1
                            : cell + 1
                          : cell,
                      ),
                    ),
                  );
                }}
                cellClassName={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const onPath = snap.path.includes(`${r}-${c}`);
                  const cur = snap.cur;
                  const chosen =
                    cur !== null &&
                    (((snap.from === "top" || snap.from === "top-only") &&
                      r === cur[0] - 1 &&
                      c === cur[1]) ||
                      ((snap.from === "left" || snap.from === "left-only") &&
                        r === cur[0] &&
                        c === cur[1] - 1));
                  return isCur
                    ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                    : onPath
                      ? "bg-emerald-500/30 border-emerald-500/80"
                      : chosen
                        ? "ring-2 ring-sky-400 bg-sky-500/15 border-sky-400/70"
                        : "bg-card border-border";
                }}
                renderCell={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const computed =
                    snap.cur !== null &&
                    (r < snap.cur[0] ||
                      (r === snap.cur[0] && c <= snap.cur[1]));
                  const pathPos = snap.path.indexOf(`${r}-${c}`);
                  return (
                    <>
                      <span className="font-mono text-lg font-extrabold">
                        {snap.grid[r][c]}
                      </span>
                      <span className="absolute bottom-0.5 right-1 font-mono text-[10px] font-bold text-teal-700 dark:text-teal-300">
                        {computed ? snap.dp[r][c] : "·"}
                      </span>
                      {isCur && (
                        <span className="absolute -top-2.5 -right-2 text-sm">
                          🤖
                        </span>
                      )}
                      {pathPos >= 0 && (
                        <span className="absolute -top-2 -left-1.5 rounded-full bg-emerald-600 text-white font-sans text-[9px] font-bold px-1.5 py-px">
                          {pathPos + 1}
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>
            <p className="text-center text-[11px] text-muted-foreground mt-1.5">
              big number = toll to enter · small number = cheapest trip ending
              there
            </p>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const cur = snap.cur;
        if (!cur)
          return (
            <p className="text-xs text-muted-foreground">
              The traveller has not started yet.
            </p>
          );
        const [r, c] = cur;
        const cost = snap.grid[r][c];
        return (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-lg border p-2.5 ${snap.from === "top" || snap.from === "top-only" ? "border-sky-500/60 bg-sky-500/10" : "border-border bg-card"}`}
              >
                <span className="font-bold">↓ from top</span>
                <span className="block font-mono mt-0.5">
                  {r > 0
                    ? `dp[${r - 1}][${c}] = ${snap.dp[r - 1][c]}`
                    : "no top cell"}
                </span>
              </div>
              <div
                className={`rounded-lg border p-2.5 ${snap.from === "left" || snap.from === "left-only" ? "border-sky-500/60 bg-sky-500/10" : "border-border bg-card"}`}
              >
                <span className="font-bold">→ from left</span>
                <span className="block font-mono mt-0.5">
                  {c > 0
                    ? `dp[${r}][${c - 1}] = ${snap.dp[r][c - 1]}`
                    : "no left cell"}
                </span>
              </div>
            </div>
            <p className="font-mono">
              dp[{r}][{c}] = toll {cost} + cheapest = {snap.dp[r][c]}
            </p>
            {snap.path.length > 0 && (
              <p className="text-muted-foreground">
                Cheapest route (numbered): {snap.path.join(" · ")}
              </p>
            )}
          </div>
        );
      }}
      randomInput={() =>
        Array.from({ length: 3 }, () =>
          Array.from({ length: 3 }, () => 1 + Math.floor(Math.random() * 9)),
        )
      }
    />
  );
}
