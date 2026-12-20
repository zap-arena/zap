import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { maximumSubarrayCode, maximumSubarrayPresets } from "./data";

const CYCLE = [-5, -3, -2, -1, 1, 2, 4, 6];

interface KadaneSnap extends DpStepBase {
  nums: number[];
  i: number | null;
  curStart: number;
  bestStart: number;
  bestEnd: number;
  cur: number | null;
  best: number | null;
  decision: "extend" | "restart" | "base" | null;
  extendVal: number | null;
  restartVal: number | null;
}

function simulate(nums: number[]): KadaneSnap[] {
  const snaps: KadaneSnap[] = [];
  if (nums.length === 0) {
    snaps.push({
      line: 2,
      msg: "Empty array: there is no subarray to sum.",
      nums: [],
      i: null,
      curStart: 0,
      bestStart: 0,
      bestEnd: 0,
      cur: null,
      best: null,
      decision: "base",
      extendVal: null,
      restartVal: null,
      chips: [{ label: "answer", value: 0 }],
      finished: "Finished: 0",
    });
    return snaps;
  }

  let cur = nums[0];
  let best = nums[0];
  let curStart = 0;
  let bestStart = 0;
  let bestEnd = 0;

  const push = (
    line: number,
    msg: string,
    i: number | null,
    decision: KadaneSnap["decision"],
    extendVal: number | null,
    restartVal: number | null,
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      nums: nums.slice(),
      i,
      curStart,
      bestStart,
      bestEnd,
      cur,
      best,
      decision,
      extendVal,
      restartVal,
      chips: [
        { label: "i", value: i ?? "-" },
        { label: "cur (ends here)", value: cur },
        { label: "best", value: best },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(
    3,
    `Start with nums[0] = ${nums[0]}: cur = best = ${cur}.`,
    0,
    "base",
    null,
    null,
  );

  for (let i = 1; i < nums.length; i++) {
    const v = nums[i];
    const extend = cur + v;
    const restart = v;
    const decision: KadaneSnap["decision"] =
      restart > extend ? "restart" : "extend";
    cur = Math.max(restart, extend);
    if (decision === "restart") curStart = i;
    push(
      5,
      decision === "restart"
        ? `Extending gives ${extend}, restarting at ${v} is better. A negative tail was dragging the sum down.`
        : `Extend the running window: ${curStart}..${i - 1} plus ${v} = ${extend}.`,
      i,
      decision,
      extend,
      restart,
    );
    if (cur > best) {
      best = cur;
      bestStart = curStart;
      bestEnd = i;
      push(
        6,
        `cur = ${cur} beats the old best, so best becomes ${best} for range [${bestStart}..${bestEnd}].`,
        i,
        decision,
        extend,
        restart,
      );
    } else {
      push(
        6,
        `best stays ${best}; the window ending here is only ${cur}.`,
        i,
        decision,
        extend,
        restart,
      );
    }
  }

  push(
    7,
    `Return best = ${best}, from subarray [${bestStart}..${bestEnd}] = [${nums.slice(bestStart, bestEnd + 1).join(", ")}].`,
    nums.length - 1,
    null,
    null,
    null,
    `Finished: ${best}`,
  );
  return snaps;
}

export default function MaximumSubarrayVisualizer() {
  return (
    <DpVisualizerShell<number[], KadaneSnap>
      icon="📈"
      title="Maximum Subarray"
      codeLabel="LEETCODE 53 · KADANE"
      pythonCode={maximumSubarrayCode}
      presets={maximumSubarrayPresets}
      simulate={simulate}
      ariaLabel="Maximum subarray simulator"
      hint="Click a bar to cycle its value. The green window is the best subarray ending at the current index; the amber outline is the overall best so far."
      footerNote="Kadane keeps dp[i] (best sum ending exactly at i) in one variable: extending the previous window, or restarting here — whichever is larger. Arrow keys step through the code."
      sideTitle="Extend or restart?"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/70" /> best
            ending here
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" />{" "}
            overall best
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-rose-500/70" /> current
            element
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => (
        <div className="rounded-xl border border-emerald-700/25 bg-gradient-to-b from-emerald-500/10 to-transparent p-3 overflow-x-auto">
          <div className="relative flex items-center justify-center min-w-[320px]">
            <div className="absolute left-2 right-2 top-1/2 h-px bg-border" />
            <div className="relative flex items-center gap-2 py-6">
              {snap.nums.map((v, idx) => {
                const inCur =
                  snap.i !== null && idx >= snap.curStart && idx <= snap.i;
                const inBest = idx >= snap.bestStart && idx <= snap.bestEnd;
                const isCur = snap.i === idx;
                const h = Math.max(16, Math.abs(v) * 10);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`index ${idx}, value ${v}`}
                    onClick={() => {
                      soundEffects.playPop();
                      const curIdx = CYCLE.indexOf(v);
                      const next = CYCLE[(curIdx + 1) % CYCLE.length] ?? 1;
                      setInput(
                        snap.nums.map((x, xi) => (xi === idx ? next : x)),
                      );
                    }}
                    className={`relative w-11 shrink-0 cursor-pointer flex flex-col items-center justify-center rounded-t-md rounded-b-md border transition-transform active:scale-95 font-mono font-extrabold text-sm ${
                      inBest
                        ? "ring-2 ring-amber-400 border-amber-400"
                        : "border-border"
                    } ${
                      v >= 0
                        ? inCur
                          ? "bg-emerald-500/60 text-emerald-950"
                          : "bg-emerald-500/25 text-emerald-800 dark:text-emerald-200"
                        : inCur
                          ? "bg-rose-500/50 text-rose-950"
                          : "bg-rose-500/20 text-rose-800 dark:text-rose-200"
                    } ${isCur ? "ring-[3px] ring-rose-500" : ""}`}
                    style={{ height: h }}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex justify-center gap-2">
            {snap.nums.map((_, idx) => (
              <span
                key={idx}
                className="w-11 text-center font-mono text-[10px] text-muted-foreground"
              >
                {idx}
              </span>
            ))}
          </div>
        </div>
      )}
      renderSide={({ snap }) => {
        if (snap.decision === "base") {
          return (
            <p className="text-xs text-muted-foreground">
              cur and best both start at nums[0]. From the next element on, each
              step is one decision: extend the current window or start a new
              one.
            </p>
          );
        }
        return (
          <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-lg border p-2.5 ${snap.decision === "extend" ? "border-emerald-500/60 bg-emerald-500/10" : "border-border bg-card"}`}
              >
                <span className="font-bold">Extend</span>
                <span className="block font-mono mt-0.5">
                  cur + n = {snap.extendVal}
                </span>
              </div>
              <div
                className={`rounded-lg border p-2.5 ${snap.decision === "restart" ? "border-emerald-500/60 bg-emerald-500/10" : "border-border bg-card"}`}
              >
                <span className="font-bold">Restart</span>
                <span className="block font-mono mt-0.5">
                  n = {snap.restartVal}
                </span>
              </div>
            </div>
            <p className="font-mono">
              cur = {snap.cur} · best = {snap.best}
              {snap.best !== null && (
                <span className="text-muted-foreground">
                  {" "}
                  · best range [{snap.bestStart}..{snap.bestEnd}]
                </span>
              )}
            </p>
          </div>
        );
      }}
      randomInput={() =>
        Array.from(
          { length: 8 },
          () => CYCLE[Math.floor(Math.random() * CYCLE.length)],
        )
      }
    />
  );
}
