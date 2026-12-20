import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import {
  firstUniqueCharacterCode,
  firstUniqueCharacterPresets,
} from "./data";

interface UniqueSnap extends DpStepBase {
  s: string;
  i: number | null;
  phase: "count" | "scan";
  freq: { char: string; count: number }[];
  result: number | null;
}

function simulate(s: string): UniqueSnap[] {
  const snaps: UniqueSnap[] = [];
  const freq = new Map<string, number>();

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    phase: "count" | "scan",
    result: number | null,
    finished: string | null = null,
    extra: Partial<UniqueSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      s,
      phase,
      freq: [...freq.entries()].map(([c, n]) => ({ char: c, count: n })),
      result,
      finished,
      chips: [
        { label: "s", value: `"${s}"` },
        { label: "i", value: i ?? "-" },
        { label: "phase", value: phase },
        { label: "result", value: result === null ? "-" : result },
      ],
      ...extra,
    });
  };

  snap(2, "Phase 1 — count every character's frequency.", null, "count", null);
  snap(3, "Build the frequency map one character at a time.", null, "count", null);

  for (let i = 0; i < s.length; i++) {
    freq.set(s[i], (freq.get(s[i]) ?? 0) + 1);
    snap(
      4,
      `freq['${s[i]}'] = ${freq.get(s[i])}`,
      i,
      "count",
      null,
    );
  }

  snap(5, "Phase 2 — scan left to right for the first character with count 1.", null, "scan", null);

  for (let i = 0; i < s.length; i++) {
    if (freq.get(s[i]) === 1) {
      snap(
        6,
        `s[${i}] = '${s[i]}' has count 1 — first unique, return ${i}.`,
        i,
        "scan",
        i,
        `Finished: ${i}`,
      );
      return snaps;
    }
    snap(
      6,
      `s[${i}] = '${s[i]}' has count ${freq.get(s[i])} — keep scanning.`,
      i,
      "scan",
      null,
    );
  }

  snap(8, "Every character repeats — return -1.", null, "scan", -1, "Finished: -1");
  return snaps;
}

export default function FirstUniqueCharacterVisualizer() {
  return (
    <DpVisualizerShell<string, UniqueSnap>
      icon="🔍"
      title="First Unique Character"
      codeLabel="LEETCODE 387"
      pythonCode={firstUniqueCharacterCode}
      presets={firstUniqueCharacterPresets}
      simulate={simulate}
      ariaLabel="First unique character simulator"
      hint="Two passes: first count every character, then scan for the first with frequency 1. O(n) time, O(k) space where k is distinct characters."
      sideTitle="Frequency map"
      randomInput={() => {
        const words = ["leetcode", "loveleetcode", "aabb", "z", "abaccdeff", "apple", "banana"];
        return words[Math.floor(Math.random() * words.length)];
      }}
      renderVisual={({ snap }) => {
        const { s, i, phase, freq } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {[...s].map((ch, idx) => {
                const isCur = idx === i;
                const count = freq.find((f) => f.char === ch)?.count ?? 0;
                const isUnique = count === 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`s[${idx}] = '${ch}'`}
                    onClick={() => {
                      soundEffects.playPop();
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-center ${
                      isCur
                        ? "is-active"
                        : isUnique
                          ? "is-unique"
                          : count > 1
                            ? "is-repeated"
                            : ""
                    }`}
                  >
                    <span className="font-mono text-xs font-bold">{ch}</span>
                    <span className="text-[8px] text-muted-foreground font-mono mt-0">{count}</span>
                  </button>
                );
              })}
            </div>
            <div className="text-[9px] text-center text-muted-foreground mt-1">
              Phase: {phase === "count" ? "counting" : "scanning"}
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { freq, result, phase } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Counts: {freq.length === 0 ? "empty" : freq.map((e) => `'${e.char}':${e.count}`).join(", ")}
            </p>
            {result !== null && (
              <p className="text-xs font-semibold">
                Result: <span className={result === -1 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}>{result === -1 ? "-1" : String(result)}</span>
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              {phase === "count" ? "Building the frequency map first." : "Scanning left to right — the first count-of-1 wins."}
            </p>
          </div>
        );
      }}
    />
  );
}
