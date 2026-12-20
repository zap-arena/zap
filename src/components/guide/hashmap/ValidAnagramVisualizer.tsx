import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import { validAnagramCode, validAnagramPresets } from "./data";

interface AnagramSnap extends DpStepBase {
  s: string;
  t: string;
  i: number | null;
  freq: { char: string; count: number }[];
  result: boolean | null;
}

function simulate(input: { s: string; t: string }): AnagramSnap[] {
  const snaps: AnagramSnap[] = [];
  const { s, t } = input;
  const freq = new Map<string, number>();

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    result: boolean | null,
    finished: string | null = null,
    extra: Partial<AnagramSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      s,
      t,
      freq: [...freq.entries()].map(([c, n]) => ({ char: c, count: n })),
      result,
      finished,
      chips: [
        { label: "s", value: `"${s}"` },
        { label: "t", value: `"${t}"` },
        { label: "i", value: i ?? "-" },
        { label: "result", value: result === null ? "-" : String(result) },
      ],
      ...extra,
    });
  };

  if (s.length !== t.length) {
    snap(
      2,
      `Lengths differ (${s.length} vs ${t.length}) — cannot be anagrams, return false.`,
      null,
      false,
      "Finished: false",
    );
    return snaps;
  }

  snap(3, `Both strings have length ${s.length}. Build a frequency map from both.`, null, null);
  snap(4, "Walk through both strings at once: +1 for s[i], −1 for t[i].", null, null);

  for (let i = 0; i < s.length; i++) {
    freq.set(s[i], (freq.get(s[i]) ?? 0) + 1);
    freq.set(t[i], (freq.get(t[i]) ?? 0) - 1);
    snap(
      5,
      `freq['${s[i]}']++ (from s), freq['${t[i]}']-- (from t).`,
      i,
      null,
      undefined,
    );
  }

  const balanced = [...freq.values()].every((c) => c === 0);
  snap(
    6,
    balanced ? "Every character count nets to zero — return true." : "Some count is non-zero — return false.",
    null,
    balanced,
    `Finished: ${balanced}`,
  );
  return snaps;
}

export default function ValidAnagramVisualizer() {
  return (
    <DpVisualizerShell<{ s: string; t: string }, AnagramSnap>
      icon="🔤"
      title="Valid Anagram"
      codeLabel="LEETCODE 242"
      pythonCode={validAnagramCode}
      presets={validAnagramPresets}
      simulate={simulate}
      ariaLabel="Valid anagram simulator"
      hint="Add +1 for each letter in s and −1 for each letter in t using one hash map. If every count nets to zero, the strings are anagrams — O(n) time, O(k) space where k is distinct characters."
      sideTitle="Frequency map"
      randomInput={() => {
        const words = ["abc", "cba", "abcd", "dcba", "hello", "olleh", "rat", "car", "listen", "silent"];
        const s = words[Math.floor(Math.random() * words.length)];
        const t = words[Math.floor(Math.random() * words.length)];
        return { s, t };
      }}
      renderVisual={({ snap }) => {
        const { s, t, i, freq } = snap;
        return (
          <div className="hashmap-stage">
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[9px] text-muted-foreground font-mono">s</span>
                <div className="hashmap-row">
                  {[...s].map((ch, idx) => (
                    <span
                      key={idx}
                      className={`hashmap-cell flex items-center justify-center ${
                        i === idx ? "is-active" : ""
                      }`}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <span className="text-[9px] text-muted-foreground font-mono">[{s.length}]</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[9px] text-muted-foreground font-mono">t</span>
                <div className="hashmap-row">
                  {[...t].map((ch, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-6 rounded border flex items-center justify-center font-mono text-xs font-bold ${
                        i === idx ? "bg-rose-500/25 border-rose-400 text-rose-700" : "bg-muted/30 border-border/60 text-muted-foreground"
                      }`}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
                <span className="text-[9px] text-muted-foreground font-mono">[{t.length}]</span>
              </div>
            </div>
            {freq.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <p className="text-[9px] font-semibold text-muted-foreground">freq:</p>
                {freq.map(({ char, count }) => (
                  <span
                    key={char}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] ${
                      count === 0 ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-700" : "bg-secondary border-border text-foreground"
                    }`}
                  >
                    '{char}':{count}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { freq, result } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Net counts: {freq.length === 0 ? "empty" : freq.map((e) => `'${e.char}':${e.count}`).join(", ")}
            </p>
            {result !== null && (
              <p className="text-xs font-semibold">
                Result: <span className={result ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>{String(result)}</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              Each letter in s adds +1; each letter in t subtracts −1. If every
              entry returns to zero, the two strings use the same letters the
              same number of times.
            </p>
          </div>
        );
      }}
    />
  );
}
