import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "../dp/DpVisualizerShell";
import { groupAnagramsCode, groupAnagramsPresets } from "./data";

interface GroupSnap extends DpStepBase {
  strs: string[];
  i: number | null;
  groups: Map<string, string[]>;
  currentKey: string | null;
  result: string[][] | null;
}

function signature(w: string): string {
  const freq = new Map<string, number>();
  for (const ch of w) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  return [...freq.entries()]
    .sort()
    .map(([k, v]) => `${k}${v}`)
    .join("#");
}

function simulate(strs: string[]): GroupSnap[] {
  const snaps: GroupSnap[] = [];
  const groups = new Map<string, string[]>();

  const snap = (
    line: number,
    msg: string,
    i: number | null,
    currentKey: string | null,
    result: string[][] | null,
    finished: string | null = null,
    extra: Partial<GroupSnap> = {},
  ) => {
    snaps.push({
      line,
      msg,
      i,
      strs,
      groups: new Map(groups),
      currentKey,
      result,
      finished,
      chips: [
        { label: "n", value: strs.length },
        { label: "i", value: i ?? "-" },
        { label: "groups", value: groups.size },
        { label: "key", value: currentKey ?? "-" },
      ],
      ...extra,
    });
  };

  snap(3, "Create an empty map keyed by each word's count signature.", null, null, null);
  snap(4, "For each word, compute its signature and add it to that bucket.", null, null, null);

  for (let i = 0; i < strs.length; i++) {
    const key = signature(strs[i]);
    const list = groups.get(key) ?? [];
    list.push(strs[i]);
    groups.set(key, list);
    snap(
      5,
      `signature("${strs[i]}") = "${key}" — add to that bucket (${list.length} word(s)).`,
      i,
      key,
      null,
    );
  }

  const result = [...groups.values()];
  snap(
    6,
    `Formed ${result.length} group(s): ${result.map((g) => `[${g.join(", ")}]`).join(" ")}.`,
    null,
    null,
    result,
    `Finished: ${result.length} groups`,
  );
  return snaps;
}

export default function GroupAnagramsVisualizer() {
  return (
    <DpVisualizerShell<string[], GroupSnap>
      icon="🗂️"
      title="Group Anagrams"
      codeLabel="LEETCODE 49"
      pythonCode={groupAnagramsCode}
      presets={groupAnagramsPresets}
      simulate={simulate}
      ariaLabel="Group anagrams simulator"
      hint="Hash each word by a count signature (e.g. 'a1e1t1' for eat). All anagrams share the same signature, so they land in the same bucket — O(n · k) time, O(n · k) space."
      sideTitle="Groups"
      randomInput={() => {
        const pool = ["eat", "tea", "tan", "ate", "nat", "bat", "act", "cat", "tac"];
        const n = 2 + Math.floor(Math.random() * 5);
        return Array.from({ length: n }, () => pool[Math.floor(Math.random() * pool.length)]);
      }}
      renderVisual={({ snap }) => {
        const { strs, i, groups } = snap;
        return (
          <div className="hashmap-stage">
            <div className="hashmap-row">
              {strs.map((word, idx) => {
                const key = signature(word);
                const bucket = groups.get(key) ?? [];
                const isCur = idx === i;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`"${word}"`}
                    onClick={() => {
                      soundEffects.playPop();
                    }}
                    className={`hashmap-cell flex flex-col items-center justify-end ${
                      isCur
                        ? "is-active"
                        : bucket.length > 1
                          ? "is-seen"
                          : ""
                    }`}
                  >
                    <span className="font-mono text-xs font-bold truncate">{word}</span>
                    <span className="text-[8px] text-muted-foreground font-mono mt-0.5">[{idx}]</span>
                  </button>
                );
              })}
            </div>
            {groups.size > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                <p className="text-[9px] font-semibold text-muted-foreground">Buckets:</p>
                {[...groups.entries()].map(([key, list]) => (
                  <span
                    key={key}
                    className="rounded-md border px-2 py-1 font-mono text-[11px] bg-secondary border-border"
                  >
                    "{key}": [{list.join(", ")}]
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const { groups, result } = snap;
        return (
          <div className="space-y-2">
            <p className="font-mono text-xs">
              Buckets: {groups.size === 0 ? "none yet" : [...groups.entries()].map(([k, v]) => `"${k}": [${v.join(", ")}]`).join("; ")}
            </p>
            {result !== null && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {result.map((g, gi) => (
                  <span
                    key={gi}
                    className="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px]"
                  >
                    [{g.join(", ")}]
                  </span>
                ))}
              </div>
            )}
            <p className="text-[11px] text-muted-foreground">
              Words with the same letter counts share a signature key, so they
              collect into one bucket — no sorting needed.
            </p>
          </div>
        );
      }}
    />
  );
}
