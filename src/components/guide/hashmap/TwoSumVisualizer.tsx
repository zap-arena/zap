import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import { twoSumCode, twoSumPresets } from "./data";

interface TwoSumSnap extends DpStepBase {
  nums: number[];
  target: number;
  i: number | null;
  seen: { value: number; index: number }[];
  result: [number, number] | null;
}

function simulate(input: { nums: number[]; target: number }): TwoSumSnap[] {
  const snaps: TwoSumSnap[] = [];
  const { nums, target } = input;
  const seen: { value: number; index: number }[] = [];

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    result: [number, number] | null,
    finished: string | null = null,
    extra: Partial<TwoSumSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      nums,
      target,
      seen: seen.slice(),
      result,
      finished,
      chips: [
        { label: "target", value: target },
        { label: "i", value: i ?? "-" },
        { label: "seen", value: seen.length },
        { label: "result", value: result ? `[${result[0]},${result[1]}]` : "-" },
      ],
      ...extra,
    });
  };

  snap(1, `Create an empty map value → index. Target = ${target}.`, null, null);
  snap(2, "Start the loop over each number and its index.", null, null);

  for (let i = 0; i < nums.length; i++) {
    const num = nums[i];
    const complement = target - num;
    const found = seen.find((e) => e.value === complement);
    if (found) {
      snap(
        4,
        `Complement ${complement} for nums[${i}] (${num}) found at index ${found.index} — return [${found.index}, ${i}].`,
        i,
        [found.index, i],
        `Finished: [${found.index}, ${i}]`,
        { nums },
      );
      return snaps;
    }
    seen.push({ value: num, index: i });
    snap(
      5,
      `Complement ${complement} not seen yet — store nums[${i}] (${num}) → ${i}.`,
      i,
      null,
      undefined,
      { nums },
    );
  }

  snap(7, "No complement found — return [-1, -1].", null, null, "Finished: [-1, -1]", {
    nums,
  });
  return snaps;
}

export default function TwoSumVisualizer() {
  return (
    <DpVisualizerShell<{ nums: number[]; target: number }, TwoSumSnap>
      icon="➕"
      title="Two Sum"
      codeLabel="LEETCODE 1"
      pythonCode={twoSumCode}
      presets={twoSumPresets}
      simulate={simulate}
      ariaLabel="Two sum simulator"
      hint="Store each value → index in a hash map. For each number, check whether its complement (target − num) was already seen — one pass, O(n) time."
      sideTitle="Map contents"
      randomInput={() => {
        const n = 2 + Math.floor(Math.random() * 5);
        const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 10));
        const target = nums[0] + nums[Math.floor(Math.random() * n)];
        return { nums, target };
      }}
      renderVisual={({ snap, setInput }) => {
        const { nums, i, seen } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {nums.map((num, idx) => {
                const isCur = idx === i;
                const alreadySeen = seen.some((e) => e.index === idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`nums[${idx}] = ${num}`}
                    onClick={() => {
                      soundEffects.playPop();
                      setInput({ nums, target: snap.target });
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-end ${
                      isCur ? "is-active" : alreadySeen ? "is-seen" : ""
                    }`}
                  >
                    <span className="font-mono text-sm font-extrabold">{num}</span>
                    <span className="text-[9px] text-muted-foreground font-mono mt-0.5">[{idx}]</span>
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
              Map (value → index): {seen.length === 0 ? "empty" : seen.map((e) => `${e.value}:${e.index}`).join(", ")}
            </p>
            {seen.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {seen.map((e) => (
                  <span key={`${e.value}-${e.index}`} className="rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px]">
                    {e.value}→{e.index}
                  </span>
                ))}
              </div>
            )}
            {result !== null && (
              <p className="text-xs font-semibold">
                Result: <span className="text-emerald-600 dark:text-emerald-400">[{result[0]}, {result[1]}]</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              For each num, compute complement = target − num. If the map already
              holds the complement, you have the answer — no nested loops needed.
            </p>
          </div>
        );
      }}
    />
  );
}
