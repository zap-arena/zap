import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import {
  topKFrequentElementsCode,
  topKFrequentElementsPresets,
} from "./data";

interface TopKSnap extends DpStepBase {
  nums: number[];
  k: number;
  i: number | null;
  freq: { value: number; count: number }[];
  buckets: { count: number; values: number[] }[];
  result: number[] | null;
  phase: "count" | "bucket" | "read";
}

function simulate(input: { nums: number[]; k: number }): TopKSnap[] {
  const snaps: TopKSnap[] = [];
  const { nums, k } = input;
  const freq = new Map<number, number>();
  const buckets = new Map<number, number[]>();

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    phase: "count" | "bucket" | "read",
    result: number[] | null,
    finished: string | null = null,
    extra: Partial<TopKSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      nums,
      k,
      phase,
      freq: [...freq.entries()].map(([v, c]) => ({ value: v, count: c })),
      buckets: [...buckets.entries()].map(([c, v]) => ({ count: c, values: v.slice() })),
      result,
      finished,
      chips: [
        { label: "k", value: k },
        { label: "i", value: i ?? "-" },
        { label: "freq", value: freq.size },
        { label: "result", value: result ? `[${result.join(", ")}]` : "-" },
      ],
      ...extra,
    });
  };

  snap(3, `Count how often each number appears. Want top ${k}.`, null, "count", null);
  snap(4, "Build the frequency map one number at a time.", null, "count", null);

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    freq.set(num, (freq.get(num) ?? 0) + 1);
    snap(
      5,
      `freq[${num}] = ${freq.get(num)}`,
      i,
      "count",
      null,
    );
  }

  snap(7, "Bucket numbers by their frequency count.", null, "bucket", null);
  snap(8, "Place each number into buckets[count].", null, "bucket", null);

  for (const [num, count] of freq) {
    const list = buckets.get(count) ?? [];
    list.push(num);
    buckets.set(count, list);
  }

  snap(9, "Read buckets from highest frequency down until k values collected.", null, "read", null);

  const result: number[] = [];
  for (let count = nums.length; count >= 1 && result.length < k; count--) {
    for (const num of buckets.get(count) ?? []) {
      result.push(num);
      snap(
        11,
        `Bucket ${count}: take ${num}. Result so far: [${result.join(", ")}].`,
        null,
        "read",
        result.slice(),
      );
      if (result.length === k) break;
    }
  }

  snap(
    12,
    `Top ${k} frequent: [${result.join(", ")}].`,
    null,
    "read",
    result,
    `Finished: [${result.join(", ")}]`,
  );
  return snaps;
}

export default function TopKFrequentElementsVisualizer() {
  return (
    <DpVisualizerShell<{ nums: number[]; k: number }, TopKSnap>
      icon="🏆"
      title="Top K Frequent Elements"
      codeLabel="LEETCODE 347"
      pythonCode={topKFrequentElementsCode}
      presets={topKFrequentElementsPresets}
      simulate={simulate}
      ariaLabel="Top K frequent elements simulator"
      hint="Count frequencies, then bucket by count (no sorting). Read buckets from highest frequency down until you have k answers — O(n) time, O(n) space."
      sideTitle="Buckets"
      randomInput={() => {
        const n = 3 + Math.floor(Math.random() * 5);
        const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4));
        const k = 1 + Math.floor(Math.random() * 3);
        return { nums, k };
      }}
      renderVisual={({ snap }) => {
        const { nums, buckets } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {nums.map((num, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`nums[${idx}] = ${num}`}
                  onClick={() => {
                    soundEffects.playPop();
                  }}
                  className="hashmap-cell flex flex-col items-center justify-end"
                >
                  <span className="font-mono text-xs font-bold">{num}</span>
                  <span className="text-[8px] text-muted-foreground font-mono mt-0">[{idx}]</span>
                </button>
              ))}
            </div>
            {buckets.length > 0 && (
              <div className="mt-3">
                <p className="text-[9px] font-semibold text-muted-foreground mb-1">Buckets (count → values):</p>
                <div className="flex flex-wrap gap-1.5">
                  {buckets.map(({ count, values }) => (
                    <span
                      key={count}
                      className={`rounded-md border px-2 py-1 font-mono text-[11px] ${
                        values.length > 0 ? "bg-emerald-500/10 border-emerald-500/50" : "bg-secondary border-border"
                      }`}
                    >
                      {count}: [{values.join(", ")}]
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { freq, result, phase } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Frequencies: {freq.length === 0 ? "empty" : freq.map((e) => `${e.value}×${e.count}`).join(", ")}
            </p>
            {result !== null && (
              <p className="text-xs font-semibold">
                Top {snap.k}: <span className="text-emerald-600 dark:text-emerald-400">[{result.join(", ")}]</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              {phase === "count" ? "Counting frequencies." : phase === "bucket" ? "Bucketing by count." : "Reading buckets from highest frequency down."}
            </p>
          </div>
        );
      }}
    />
  );
}
