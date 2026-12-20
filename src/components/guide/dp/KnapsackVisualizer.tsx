import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import { knapsackCode, knapsackPresets } from "./data";

interface KnapsackInput {
  weights: number[];
  values: number[];
  capacity: number;
}

interface KnapsackSnap extends DpStepBase {
  input: KnapsackInput;
  dp: number[][];
  cur: [number, number] | null;
  item: number | null;
  stage: "exclude" | "include" | "item" | null;
  excludeVal: number | null;
  includeVal: number | null;
  takenItems: number[];
  traceCells: string[];
}

function takenFor(
  taken: boolean[][],
  weights: number[],
  i: number,
  c: number,
): number[] {
  const out: number[] = [];
  let row = i;
  let cap = c;
  while (row > 0) {
    if (taken[row]?.[cap]) {
      out.push(row - 1);
      cap -= weights[row - 1] ?? 0;
    }
    row -= 1;
  }
  return out.reverse();
}

function simulate(input: KnapsackInput): KnapsackSnap[] {
  const weights = input.weights.slice();
  const values = input.values.slice();
  const capacity = input.capacity;
  const n = weights.length;
  const snaps: KnapsackSnap[] = [];
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(capacity + 1).fill(0),
  );
  const taken: boolean[][] = Array.from({ length: n + 1 }, () =>
    new Array(capacity + 1).fill(false),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    item: number | null,
    stage: KnapsackSnap["stage"],
    excludeVal: number | null,
    includeVal: number | null,
    finished?: string,
  ) => {
    const traceCells: string[] = [];
    if (finished) {
      let row = n;
      let cap = capacity;
      while (row > 0) {
        traceCells.push(`${row}-${cap}`);
        if (taken[row]?.[cap]) {
          cap -= weights[row - 1] ?? 0;
        }
        row -= 1;
      }
    }
    snaps.push({
      line,
      msg,
      input: { weights: weights.slice(), values: values.slice(), capacity },
      dp: dp.map((row) => row.slice()),
      cur,
      item,
      stage,
      excludeVal,
      includeVal,
      takenItems: cur ? takenFor(taken, weights, cur[0], cur[1]) : [],
      traceCells,
      chips: [
        { label: "capacity", value: capacity },
        { label: "item, c", value: cur ? `${cur[0]}, ${cur[1]}` : "-" },
        { label: "dp[i][c]", value: cur ? dp[cur[0]][cur[1]] : "-" },
        { label: "best", value: dp[n]?.[capacity] ?? 0 },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(
    2,
    `dp starts at 0 everywhere: with no items, every capacity is worth 0.`,
    null,
    null,
    null,
    null,
    null,
  );

  for (let i = 1; i <= n; i++) {
    const item = i - 1;
    const w = weights[item];
    const v = values[item];
    push(
      4,
      `Consider item ${item}: weight ${w}, value ${v}. It can be skipped, or taken if it fits.`,
      [i, 0],
      item,
      "item",
      null,
      null,
    );
    for (let c = 0; c <= capacity; c++) {
      const exclude = dp[i - 1][c];
      dp[i][c] = exclude;
      taken[i][c] = false;
      push(
        6,
        `Exclude item ${item} at c=${c}: copy the cell above, dp = ${exclude}.`,
        [i, c],
        item,
        "exclude",
        exclude,
        null,
      );
      if (w <= c) {
        const from = dp[i - 1][c - w];
        const include = v + from;
        const wins = include > dp[i][c];
        if (wins) {
          dp[i][c] = include;
          taken[i][c] = true;
        }
        push(
          8,
          `Item ${item} fits (w=${w} ≤ ${c}): include gives ${v} + dp[${i - 1}][${c - w}] (${from}) = ${include}${wins ? " — better, take it" : " — not better, skip it"}.`,
          [i, c],
          item,
          "include",
          exclude,
          include,
        );
      }
    }
  }

  const answer = dp[n]?.[capacity] ?? 0;
  const finalItems = takenFor(taken, weights, n, capacity);
  push(
    9,
    `Return dp[${n}][${capacity}] = ${answer} (items ${finalItems.join(", ") || "none"}).`,
    [n, capacity],
    null,
    null,
    null,
    null,
    `Finished: best value ${answer}`,
  );
  return snaps;
}

export default function KnapsackVisualizer() {
  return (
    <DpVisualizerShell<KnapsackInput, KnapsackSnap>
      icon="🎒"
      title="0/1 Knapsack"
      codeLabel="CLASSIC DP"
      pythonCode={knapsackCode}
      presets={knapsackPresets}
      simulate={simulate}
      ariaLabel="Knapsack simulator"
      hint="Click an item card to cycle its weight. Click a dp cell to set the capacity. 0/1 means each item is taken at most once — hence the jump to the row above."
      footerNote="dp[i][c] = best value with the first i items within capacity c: skip the item (cell above) or take it, jumping diagonally by its weight. Arrow keys step cell by cell."
      sideTitle="Skip or take the current item?"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-sky-500/50" /> exclude (top)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-400/60" /> include
            (diagonal)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const { weights, values, capacity } = snap.input;
        const n = weights.length;
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap justify-center gap-2">
              {weights.map((w, idx) => {
                const isCurrent = snap.item === idx;
                const takenNow = snap.takenItems.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`item ${idx}, weight ${w}, value ${values[idx]}`}
                    onClick={() => {
                      soundEffects.playPop();
                      setInput({
                        ...snap.input,
                        weights: weights.map((x, xi) =>
                          xi === idx ? (x >= 9 ? 1 : x + 1) : x,
                        ),
                      });
                    }}
                    className={`rounded-xl border px-3 py-2 flex flex-col items-center gap-0.5 cursor-pointer transition-transform active:scale-95 ${
                      isCurrent
                        ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                        : takenNow
                          ? "bg-emerald-500/15 border-emerald-500/70"
                          : "bg-card border-border"
                    }`}
                  >
                    <span className="text-lg leading-none">🎒</span>
                    <span className="font-mono text-[11px] font-bold">
                      w{w} · v{values[idx]}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      item {idx}
                    </span>
                  </button>
                );
              })}
              <div className="rounded-xl border border-dashed border-border px-3 py-2 flex flex-col items-center justify-center">
                <span className="text-lg leading-none">🧺</span>
                <span className="font-mono text-[11px] font-bold">
                  cap {capacity}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-amber-700/25 bg-gradient-to-b from-amber-500/10 to-transparent p-3">
              <div className="flex justify-center">
                <DpGrid
                  ariaPrefix="knapsack cell"
                  rowCount={n + 1}
                  colCount={capacity + 1}
                  rowLabels={["∅", ...weights.map((_, idx) => `i${idx}`)]}
                  onCell={(_r, c) => {
                    soundEffects.playPop();
                    setInput({ ...snap.input, capacity: c });
                  }}
                  cellClassName={(r, c) => {
                    const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                    const isTrace = snap.traceCells.includes(`${r}-${c}`);
                    const computed =
                      snap.cur !== null &&
                      (r < snap.cur[0] ||
                        (r === snap.cur[0] && c <= snap.cur[1]));
                    return isCur
                      ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                      : isTrace
                        ? "bg-emerald-500/30 border-emerald-500/80"
                        : computed
                          ? "bg-amber-500/10 border-amber-500/40"
                          : "bg-muted/25 border-border/60";
                  }}
                  renderCell={(r, c) => (
                    <span className="font-mono text-sm font-extrabold">
                      {snap.dp[r][c]}
                    </span>
                  )}
                />
              </div>
              <p className="text-center text-[11px] text-muted-foreground mt-1.5">
                rows = first i items · columns = capacity c
              </p>
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const item = snap.item;
        if (item === null || snap.cur === null) {
          return snap.takenItems.length > 0 ? (
            <p className="text-xs font-mono">
              Taken: {snap.takenItems.join(", ")}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Row 0 is empty: no items yet, so every capacity is worth 0.
            </p>
          );
        }
        const w = snap.input.weights[item];
        const v = snap.input.values[item];
        return (
          <div className="space-y-2 text-xs">
            <div
              className={`rounded-lg border p-2.5 ${
                snap.stage === "exclude"
                  ? "border-sky-500/60 bg-sky-500/10"
                  : "border-border bg-card"
              }`}
            >
              <span className="font-bold">Exclude item {item}</span>
              <span className="block font-mono mt-0.5">
                dp[{snap.cur[0] - 1}][{snap.cur[1]}] = {snap.excludeVal ?? "—"}
              </span>
            </div>
            <div
              className={`rounded-lg border p-2.5 ${
                snap.stage === "include"
                  ? "border-amber-500/70 bg-amber-500/10"
                  : "border-border bg-card"
              }`}
            >
              <span className="font-bold">
                Include item {item} {w > snap.cur[1] ? "(too heavy)" : ""}
              </span>
              <span className="block font-mono mt-0.5">
                {snap.includeVal === null
                  ? `weight ${w} > capacity ${snap.cur[1]}`
                  : `${v} + dp[${snap.cur[0] - 1}][${snap.cur[1] - w}] = ${snap.includeVal}`}
              </span>
            </div>
            <p className="font-mono">
              dp[{snap.cur[0]}][{snap.cur[1]}] ={" "}
              {snap.dp[snap.cur[0]][snap.cur[1]]}
              {snap.takenItems.length > 0 && (
                <span className="text-muted-foreground">
                  {" "}
                  · taken: {snap.takenItems.join(", ")}
                </span>
              )}
            </p>
          </div>
        );
      }}
      randomInput={() => ({
        weights: Array.from(
          { length: 4 },
          () => 1 + Math.floor(Math.random() * 5),
        ),
        values: Array.from(
          { length: 4 },
          () => 1 + Math.floor(Math.random() * 7),
        ),
        capacity: 5 + Math.floor(Math.random() * 6),
      })}
    />
  );
}
