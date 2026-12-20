import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import {
  longestConsecutiveSequenceCode,
  longestConsecutiveSequencePresets,
} from "./data";

interface ConsecutiveSnap extends DpStepBase {
  nums: number[];
  i: number | null;
  num: number | null;
  set: number[];
  length: number | null;
  best: number;
  skipped: boolean;
  result: number | null;
}

function simulate(nums: number[]): ConsecutiveSnap[] {
  const snaps: ConsecutiveSnap[] = [];
  const set = new Set(nums);
  let best = 0;

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    num: number | null,
    length: number | null,
    bestVal: number,
    skipped: boolean,
    result: number | null,
    finished: string | null = null,
    extra: Partial<ConsecutiveSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      nums,
      num,
      set: [...set],
      length,
      best: bestVal,
      skipped,
      result,
      finished,
      chips: [
        { label: "n", value: nums.length },
        { label: "i", value: i ?? "-" },
        { label: "num", value: num ?? "-" },
        { label: "best", value: bestVal },
        { label: "result", value: result === null ? "-" : result },
      ],
      ...extra,
    });
  };

  if (nums.length === 0) {
    snap(3, "Empty array — longest run is 0.", null, null, null, 0, false, 0, "Finished: 0");
    return snaps;
  }

  snap(4, "Put every number into a hash set for O(1) lookups.", null, null, null, 0, false, null);
  snap(5, "Only start counting from run beginnings (num − 1 not in set).", null, null, null, 0, false, null);

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    if (set.has(num - 1)) {
      snap(
        6,
        `${num - 1} is also in the set — ${num} is mid-run, skip.`,
        i,
        num,
        null,
        best,
        true,
        null,
      );
      continue;
    }
    let length = 1;
    while (set.has(num + length)) length++;
    best = Math.max(best, length);
    snap(
      8,
      `${num} starts a run of length ${length} (${num}..${num + length - 1}) — best = ${best}.`,
      i,
      num,
      length,
      best,
      false,
      null,
    );
  }

  snap(
    9,
    `Longest consecutive run length: ${best}.`,
    null,
    null,
    null,
    best,
    false,
    best,
    `Finished: ${best}`,
  );
  return snaps;
}

export default function LongestConsecutiveSequenceVisualizer() {
  return (
    <DpVisualizerShell<number[], ConsecutiveSnap>
      icon="🔗"
      title="Longest Consecutive Sequence"
      codeLabel="LEETCODE 128"
      pythonCode={longestConsecutiveSequenceCode}
      presets={longestConsecutiveSequencePresets}
      simulate={simulate}
      ariaLabel="Longest consecutive sequence simulator"
      hint="Hash set + skip mid-run numbers. Only count from a number that has no left neighbour — then extend right as far as possible. O(n) time, O(n) space."
      sideTitle="Set & runs"
      randomInput={() => {
        const n = 3 + Math.floor(Math.random() * 6);
        return Array.from({ length: n }, () => Math.floor(Math.random() * 10));
      }}
      renderVisual={({ snap }) => {
        const { nums, num, set, skipped } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {nums.map((n, idx) => {
                const isCur = n === num;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`nums[${idx}] = ${n}`}
                    onClick={() => {
                      soundEffects.playPop();
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-end ${
                      isCur
                        ? skipped
                          ? "is-skipped"
                          : "is-active"
                        : ""
                    }`}
                  >
                    <span className="font-mono text-xs font-bold">{n}</span>
                    <span className="text-[8px] text-muted-foreground font-mono mt-0">[{idx}]</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 text-[9px] text-center text-muted-foreground">
              Set: {set.length === 0 ? "empty" : set.join(", ")}
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { num, length, best, skipped, result } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Set: {snap.set.length === 0 ? "empty" : snap.set.join(", ")}
            </p>
            {skipped && num !== null && (
              <p className="text-[10px] text-rose-600 dark:text-rose-400">
                {num} is mid-run — skipped.
              </p>
            )}
            {length !== null && num !== null && (
              <p className="text-xs font-semibold">
                {num} → run of {length} · best so far: {best}
              </p>
            )}
            {result !== null && (
              <p className="text-xs font-semibold">
                Longest run: <span className="text-emerald-600 dark:text-emerald-400">{result}</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              A number starts a run only when num − 1 is absent — then extend
              right while num + 1, num + 2, … are all present. Each number is
              visited at most twice total.
            </p>
          </div>
        );
      }}
    />
  );
}
