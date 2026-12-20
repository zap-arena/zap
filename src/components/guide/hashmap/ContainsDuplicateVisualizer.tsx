import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import {
  containsDuplicateCode,
  containsDuplicatePresets,
} from "./data";

interface DupSnap extends DpStepBase {
  nums: number[];
  i: number | null;
  seen: number[];
  result: boolean | null;
}

function simulate(nums: number[]): DupSnap[] {
  const snaps: DupSnap[] = [];
  const seen: number[] = [];

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    result: boolean | null,
    finished: string | null = null,
    extra: Partial<DupSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      nums: nums.slice(),
      seen: seen.slice(),
      result,
      finished,
      chips: [
        { label: "i", value: i ?? "-" },
        { label: "seen", value: seen.length },
        { label: "result", value: result === null ? "-" : String(result) },
      ],
      ...extra,
    });
  };

  snap(1, "Create an empty set to remember values we have seen.", null, null);
  snap(2, "Start the loop over every number in the array.", null, null);

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    if (seen.includes(num)) {
      snap(
        3,
        `nums[${i}] = ${num} is already in the set — duplicate found, return true.`,
        i,
        true,
        `Finished: true (${num} appears twice)`,
        { nums },
      );
      return snaps;
    }
    seen.push(num);
    snap(
      4,
      `nums[${i}] = ${num} not seen before — add it to the set (now ${seen.length} values).`,
      i,
      null,
      undefined,
      { nums },
    );
  }

  snap(5, "Reached the end with no repeats — return false.", null, false, "Finished: false", {
    nums,
  });
  return snaps;
}

export default function ContainsDuplicateVisualizer() {
  return (
    <DpVisualizerShell<number[], DupSnap>
      icon="🔁"
      title="Contains Duplicate"
      codeLabel="LEETCODE 217"
      pythonCode={containsDuplicateCode}
      presets={containsDuplicatePresets}
      simulate={simulate}
      ariaLabel="Contains duplicate simulator"
      hint="The optimal approach uses a hash set: one pass, O(n) time, O(n) space. Click any array cell to jump to the step that touches it."
      sideTitle="Set contents"
      randomInput={() => {
        const n = 1 + Math.floor(Math.random() * 6);
        return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4));
      }}
      renderVisual={({ snap, setInput }) => {
        const { nums, i, seen } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {nums.map((num, idx) => {
                const isCur = idx === i;
                const alreadySeen = seen.includes(num);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`nums[${idx}] = ${num}`}
                    onClick={() => {
                      soundEffects.playPop();
                      setInput(nums);
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-end ${
                      isCur
                        ? "is-active"
                        : alreadySeen
                          ? "is-seen"
                          : ""
                    }`}
                  >
                    <span className="font-mono text-sm font-extrabold">
                      {num}
                    </span>
                    <span className="text-[9px] text-muted-foreground font-mono mt-0.5">
                      [{idx}]
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { seen, result } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Seen set: {seen.length === 0 ? "empty" : seen.join(", ")}
            </p>
            {seen.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {seen.map((v) => (
                  <span
                    key={v}
                    className="rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px]"
                  >
                    {v}
                  </span>
                ))}
              </div>
            )}
            {result !== null && (
              <p className="text-xs font-semibold">
                Result: <span className={result ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>{String(result)}</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              A set gives O(1) average membership checks, so each number is
              inspected exactly once — linear time, linear space.
            </p>
          </div>
        );
      }}
    />
  );
}
