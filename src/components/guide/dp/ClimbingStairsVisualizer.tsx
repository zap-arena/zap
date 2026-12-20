import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { climbingStairsCode, climbingStairsPresets } from "./data";

interface ClimbSnap extends DpStepBase {
  n: number;
  dp: number[];
  cur: number | null;
  paths: string[];
}

function pathsTo(k: number): string[] {
  if (k <= 1) return ["—"];
  const out: string[] = [];
  for (const p of pathsTo(k - 1)) out.push(`${p} → ${k - 1}`);
  for (const p of pathsTo(k - 2)) out.push(`${p} → ${k - 2}`);
  return out;
}

function simulate(n: number): ClimbSnap[] {
  const snaps: ClimbSnap[] = [];
  const dp: number[] = new Array(n + 1).fill(0);

  const snap = (
    line: number,
    msg: string,
    cur: number | null,
    extra: Partial<ClimbSnap> = {},
    finished: string | null = null,
  ) => {
    snaps.push({
      line,
      msg,
      n,
      dp: dp.slice(),
      cur,
      paths: cur === null ? [] : pathsTo(cur),
      chips: [
        { label: "n", value: n },
        { label: "i", value: cur ?? "-" },
        { label: "dp[i]", value: cur === null ? "-" : dp[cur] },
      ],
      finished,
      ...extra,
    });
  };

  if (n <= 1) {
    dp[0] = dp[1] = 1;
    snap(1, `n = ${n} hits the base case immediately.`, n);
    snap(
      2,
      `Return 1: there is exactly one way to climb ${n} stair${n === 1 ? "" : "s"}.`,
      n,
      {},
      "Finished: 1 way",
    );
    return snaps;
  }

  snap(
    3,
    `Create dp with room for stairs 0..${n}. Every cell starts at 0.`,
    null,
  );
  dp[0] = 1;
  dp[1] = 1;
  snap(
    4,
    "Base cases: dp[0] = dp[1] = 1. Standing at the ground and the first stair each have one way.",
    1,
  );

  for (let i = 2; i <= n; i++) {
    snap(
      5,
      `Loop reaches i = ${i}. The last move was either 1 step or 2 steps.`,
      i,
    );
    const oneStep = dp[i - 1];
    const twoStep = dp[i - 2];
    dp[i] = oneStep + twoStep;
    snaps.push({
      line: 6,
      msg: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${oneStep} + ${twoStep} = ${dp[i]}.`,
      n,
      dp: dp.slice(),
      cur: i,
      paths: pathsTo(i),
      chips: [
        { label: "n", value: n },
        { label: "i", value: i },
        { label: "dp[i-1]", value: oneStep },
        { label: "dp[i-2]", value: twoStep },
        { label: "dp[i]", value: dp[i] },
      ],
    });
  }

  snap(
    7,
    `Return dp[${n}] = ${dp[n]}.`,
    n,
    {},
    `Finished: ${dp[n]} ways to climb ${n} stairs`,
  );
  return snaps;
}

export default function ClimbingStairsVisualizer() {
  return (
    <DpVisualizerShell<number, ClimbSnap>
      icon="🪜"
      title="Climbing Stairs"
      codeLabel="LEETCODE 70"
      pythonCode={climbingStairsCode}
      presets={climbingStairsPresets}
      simulate={simulate}
      ariaLabel="Climbing stairs simulator"
      hint="Click any stair to set n to that stair. The badge is the number of ways to reach it."
      footerNote="dp[i] = dp[i-1] + dp[i-2] is the Fibonacci recurrence: every route ends with a 1-step or a 2-step move. Use Left/Right arrow keys when focused here to step line by line."
      sideTitle="Ways to reach the current stair"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/70" /> computed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            stair
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" />{" "}
            sources i-1 / i-2
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const { n, dp, cur } = snap;
        return (
          <div className="rounded-xl border border-amber-700/30 bg-gradient-to-b from-amber-500/10 to-transparent p-3">
            <div className="flex items-end justify-center gap-1.5 overflow-x-auto pb-1">
              {Array.from({ length: n + 1 }, (_, i) => {
                const isCur = cur === i;
                const isSource = i === (cur ?? -1) - 1 || i === (cur ?? -1) - 2;
                const computed = i <= 1 || (cur !== null && i <= cur);
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`stair ${i}, ${dp[i]} ways`}
                    onClick={() => {
                      soundEffects.playPop();
                      setInput(Math.max(1, i));
                    }}
                    className={`relative w-14 shrink-0 rounded-t-md border flex flex-col items-center justify-end pb-1.5 cursor-pointer transition-transform active:scale-95 ${
                      isCur
                        ? "ring-[3px] ring-rose-500 bg-emerald-500/25 border-emerald-400"
                        : isSource
                          ? "ring-2 ring-amber-400 bg-amber-400/20 border-amber-400/70"
                          : computed
                            ? "bg-emerald-500/15 border-emerald-500/50"
                            : "bg-muted/30 border-border/60"
                    }`}
                    style={{ height: 34 + i * 16 }}
                  >
                    <span className="text-base leading-none">
                      {i === 0 ? "🏁" : "👣"}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-muted-foreground mt-0.5">
                      {i}
                    </span>
                    <span
                      className={`font-mono text-sm font-extrabold ${
                        computed
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-muted-foreground"
                      }`}
                    >
                      {computed ? dp[i] : "·"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="h-1.5 rounded bg-amber-900/30 dark:bg-amber-200/20" />
          </div>
        );
      }}
      renderSide={({ snap }) => (
        <div className="space-y-2">
          {snap.cur === null ? (
            <p className="text-xs text-muted-foreground">
              No current stair yet. The loop has not started.
            </p>
          ) : (
            <>
              <p className="font-mono text-xs">
                dp[{snap.cur}] ={" "}
                {snap.cur >= 2
                  ? `dp[${snap.cur - 1}] + dp[${snap.cur - 2}] = ${snap.dp[snap.cur - 1] ?? 0} + ${snap.dp[snap.cur - 2] ?? 0} = ${snap.dp[snap.cur]}`
                  : `${snap.dp[snap.cur]}`}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {snap.paths.map((path, idx) => (
                  <span
                    key={`${idx}-${path}`}
                    className="rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px]"
                  >
                    {path}
                  </span>
                ))}
              </div>
            </>
          )}
          <p className="text-[11px] text-muted-foreground">
            Every route to stair i ends with a route to i-1 (last move +1) or a
            route to i-2 (last move +2). Those two sets never overlap, so the
            counts simply add.
          </p>
        </div>
      )}
      randomInput={() => 1 + Math.floor(Math.random() * 8)}
    />
  );
}
