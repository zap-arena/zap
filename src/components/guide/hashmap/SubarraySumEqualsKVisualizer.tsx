import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import {
  subarraySumEqualsKCode,
  subarraySumEqualsKPresets,
} from "./data";

interface SubarraySumSnap extends DpStepBase {
  nums: number[];
  k: number;
  i: number | null;
  sum: number;
  prefixCount: { sum: number; freq: number }[];
  count: number;
  need: number | null;
  result: number | null;
}

function simulate(input: { nums: number[]; k: number }): SubarraySumSnap[] {
  const snaps: SubarraySumSnap[] = [];
  const { nums, k } = input;
  const prefixCount = new Map<number, number>([[0, 1]]);
  let sum = 0;
  let count = 0;

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    sumVal: number,
    countVal: number,
    need: number | null,
    result: number | null,
    finished: string | null = null,
    extra: Partial<SubarraySumSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      nums,
      k,
      sum: sumVal,
      prefixCount: [...prefixCount.entries()].map(([s, f]) => ({ sum: s, freq: f })),
      count: countVal,
      need,
      result,
      finished,
      chips: [
        { label: "k", value: k },
        { label: "i", value: i ?? "-" },
        { label: "sum", value: sumVal },
        { label: "count", value: countVal },
        { label: "result", value: result === null ? "-" : result },
      ],
      ...extra,
    });
  };

  snap(3, `Start with prefix sum 0 seen once. Target sum = ${k}.`, null, 0, 0, null, null);
  snap(4, "Walk through the array, keeping a running sum.", null, 0, 0, null, null);

  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    const need = sum - k;
    const found = prefixCount.get(need) ?? 0;
    count += found;
    snap(
      5,
      `sum = ${sum}, need prefix ${need} seen ${found} time(s) → count ${found > 0 ? "+=" + found : "stays"}.`,
      i,
      sum,
      count,
      need,
      count,
    );
    prefixCount.set(sum, (prefixCount.get(sum) ?? 0) + 1);
  }

  snap(
    6,
    `Total subarrays summing to ${k}: ${count}.`,
    null,
    sum,
    count,
    null,
    count,
    `Finished: ${count}`,
  );
  return snaps;
}

export default function SubarraySumEqualsKVisualizer() {
  return (
    <DpVisualizerShell<{ nums: number[]; k: number }, SubarraySumSnap>
      icon="🔢"
      title="Subarray Sum Equals K"
      codeLabel="LEETCODE 560"
      pythonCode={subarraySumEqualsKCode}
      presets={subarraySumEqualsKPresets}
      simulate={simulate}
      ariaLabel="Subarray sum equals K simulator"
      hint="Keep a running sum and a hash map of how many times each prefix sum has appeared. For each new sum, check how many times (sum − k) appeared before — that's how many subarrays end here with sum k. O(n) time, O(n) space."
      sideTitle="Prefix-sum map"
      randomInput={() => {
        const n = 3 + Math.floor(Math.random() * 4);
        const nums = Array.from({ length: n }, () => -2 + Math.floor(Math.random() * 5));
        const k = -2 + Math.floor(Math.random() * 5);
        return { nums, k };
      }}
      renderVisual={({ snap }) => {
        const { nums, i } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {nums.map((num, idx) => {
                const isCur = idx === i;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`nums[${idx}] = ${num}`}
                    onClick={() => {
                      soundEffects.playPop();
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-end ${
                      isCur ? "is-active" : ""
                    }`}
                  >
                    <span className="font-mono text-xs font-bold">{num}</span>
                    <span className="text-[8px] text-muted-foreground font-mono mt-0">[{idx}]</span>
                  </button>
                );
              })}
            </div>
            {snap.prefixCount.length > 0 && (
              <div className="mt-3">
                <p className="text-[9px] font-semibold text-muted-foreground mb-1">Prefix-sum frequencies:</p>
                <div className="flex flex-wrap gap-1.5">
                  {snap.prefixCount.map(({ sum: s, freq: f }) => (
                    <span
                      key={s}
                      className="rounded-md border px-2 py-1 font-mono text-[11px] bg-secondary border-border"
                    >
                      {s}:{f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { sum, count, need, result } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Running sum: {sum} · Subarrays found: {count}
            </p>
            {need !== null && (
              <p className="text-[10px] text-muted-foreground">
                Needed prefix sum {need} seen before.
              </p>
            )}
            {result !== null && (
              <p className="text-xs font-semibold">
                Total: <span className="text-emerald-600 dark:text-emerald-400">{result}</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              prefix_count[sum - k] tells how many earlier prefixes make a
              subarray ending here sum to k. Seed with {'{0: 1}'} for subarrays
              starting at index 0.
            </p>
          </div>
        );
      }}
    />
  );
}
