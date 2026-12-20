import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { longestIncreasingSubsequenceCode, longestIncreasingSubsequencePresets } from "./data";

const CYCLE = [1, 2, 3, 5, 7, 9, 10, 18, 101];

interface LisSnap extends DpStepBase {
  nums: number[];
  dp: number[];
  parent: (number | null)[];
  i: number | null;
  j: number | null;
  chain: number[];
  candidate: number | null;
}

function chainFor(parent: (number | null)[], end: number): number[] {
  const chain: number[] = [];
  let cur: number | null = end;
  while (cur !== null && cur >= 0) {
    chain.push(cur);
    cur = parent[cur] ?? null;
  }
  return chain.reverse();
}

function simulate(nums: number[]): LisSnap[] {
  const snaps: LisSnap[] = [];
  const n = nums.length;
  const dp: number[] = new Array(n).fill(1);
  const parent: (number | null)[] = new Array(n).fill(null);

  const push = (
    line: number,
    msg: string,
    i: number | null,
    j: number | null,
    candidate: number | null,
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      nums: nums.slice(),
      dp: dp.slice(),
      parent: parent.slice(),
      i,
      j,
      chain: i === null ? [] : chainFor(parent, i),
      candidate,
      chips: [
        { label: "i", value: i ?? "-" },
        { label: "j", value: j ?? "-" },
        { label: "dp[i]", value: i === null ? "-" : dp[i] },
        { label: "best", value: n ? Math.max(...dp) : 0 },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  if (n === 0) {
    push(
      3,
      "Empty array: no subsequence exists.",
      null,
      null,
      null,
      "Finished: 0",
    );
    return snaps;
  }

  push(
    4,
    "Every element alone is an increasing subsequence of length 1, so dp starts as all 1s.",
    0,
    null,
    null,
  );

  for (let i = 1; i < n; i++) {
    push(
      5,
      `Now index ${i} (value ${nums[i]}): which earlier values can it extend?`,
      i,
      null,
      null,
    );
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {
        const candidate = dp[j] + 1;
        const improves = candidate > dp[i];
        if (improves) {
          dp[i] = candidate;
          parent[i] = j;
        }
        push(
          8,
          `nums[${j}]=${nums[j]} < nums[${i}]=${nums[i]}: candidate dp[${j}]+1 = ${candidate}${improves ? ` improves dp[${i}]` : ` does not beat dp[${i}]=${dp[i]}`}.`,
          i,
          j,
          candidate,
        );
      } else {
        push(
          7,
          `nums[${j}]=${nums[j]} is not smaller than ${nums[i]}, so index ${i} cannot extend it (strictly increasing).`,
          i,
          j,
          null,
        );
      }
    }
  }

  const best = Math.max(...dp);
  const bestEnd = dp.indexOf(best);
  push(
    9,
    `Return max(dp) = ${best}. One longest chain is [${chainFor(parent, bestEnd)
      .map((idx) => nums[idx])
      .join(", ")}].`,
    bestEnd,
    null,
    null,
    `Finished: length ${best}`,
  );
  return snaps;
}

export default function LongestIncreasingSubsequenceVisualizer() {
  return (
    <DpVisualizerShell<number[], LisSnap>
      icon="📊"
      title="Longest Increasing Subsequence"
      codeLabel="LEETCODE 300"
      pythonCode={longestIncreasingSubsequenceCode}
      presets={longestIncreasingSubsequencePresets}
      simulate={simulate}
      ariaLabel="Longest increasing subsequence simulator"
      hint="Click a number to cycle it through the value list. The highlighted chain is the longest increasing subsequence ending at the current index."
      footerNote="dp[i] is the best chain ending exactly at i. The answer is max(dp) because the longest chain can end anywhere. Arrow keys step through every comparison."
      sideTitle="Chain ending at the current index"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/60" /> in current
            chain
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            i
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" />{" "}
            candidate j
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => (
        <div className="rounded-xl border border-violet-700/25 bg-gradient-to-b from-violet-500/10 to-transparent p-3 overflow-x-auto">
          <div className="flex justify-center gap-1.5 min-w-max px-1">
            {snap.nums.map((value, idx) => {
              const inChain = snap.chain.includes(idx);
              const chainPos = snap.chain.indexOf(idx);
              const isCur = snap.i === idx;
              const isCand = snap.j === idx;
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1 w-14 shrink-0"
                >
                  <button
                    type="button"
                    aria-label={`index ${idx}, value ${value}`}
                    onClick={() => {
                      soundEffects.playPop();
                      const at = CYCLE.indexOf(value);
                      const next =
                        at === -1
                          ? (CYCLE.find((c) => c > value) ?? CYCLE[0])
                          : CYCLE[(at + 1) % CYCLE.length];
                      setInput(
                        snap.nums.map((x, xi) => (xi === idx ? next : x)),
                      );
                    }}
                    className={`relative h-12 w-14 rounded-lg border flex items-center justify-center font-mono text-base font-extrabold cursor-pointer transition-transform active:scale-95 ${
                      inChain
                        ? "bg-emerald-500/25 border-emerald-500/70 text-emerald-900 dark:text-emerald-100"
                        : "bg-card border-border"
                    } ${isCur ? "ring-[3px] ring-rose-500" : ""} ${
                      isCand ? "ring-2 ring-amber-400" : ""
                    }`}
                  >
                    {value}
                    {inChain && (
                      <span className="absolute -top-2 -right-1.5 rounded-full bg-emerald-600 text-white font-sans text-[9px] font-bold px-1.5 py-px">
                        {chainPos + 1}
                      </span>
                    )}
                  </button>
                  <span className="text-[11px] text-muted-foreground leading-none">
                    {inChain ? "│" : "·"}
                  </span>
                  <div
                    className={`h-9 w-14 rounded-md border flex items-center justify-center font-mono text-sm font-extrabold ${
                      inChain
                        ? "bg-emerald-500/20 border-emerald-500/60 text-emerald-800 dark:text-emerald-200"
                        : "bg-muted/30 border-border/60 text-muted-foreground"
                    } ${isCur ? "ring-2 ring-rose-400" : ""}`}
                  >
                    {snap.dp[idx]}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {idx}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-muted-foreground mt-1">
            top: nums · bottom: dp[i] (best chain ending at i)
          </p>
        </div>
      )}
      renderSide={({ snap }) => (
        <div className="space-y-2">
          {snap.chain.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {snap.chain.map((idx, pos) => (
                  <span key={idx} className="inline-flex items-center gap-1.5">
                    <span className="rounded-md border border-emerald-500/60 bg-emerald-500/10 px-2 py-1 font-mono text-xs font-bold">
                      {snap.nums[idx]}
                    </span>
                    {pos < snap.chain.length - 1 && (
                      <span className="text-muted-foreground">→</span>
                    )}
                  </span>
                ))}
              </div>
              <p className="font-mono text-xs">
                length {snap.chain.length}
                {snap.candidate !== null && (
                  <span className="text-muted-foreground">
                    {" "}
                    · candidate from j={snap.j}: {snap.candidate}
                  </span>
                )}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              dp is initialized to 1 everywhere — each element alone.
            </p>
          )}
        </div>
      )}
      randomInput={() =>
        Array.from(
          { length: 7 },
          () => CYCLE[Math.floor(Math.random() * CYCLE.length)],
        )
      }
    />
  );
}
