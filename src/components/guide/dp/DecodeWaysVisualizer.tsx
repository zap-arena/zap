import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { decodeWaysCode, decodeWaysPresets } from "./data";

interface DecodeSnap extends DpStepBase {
  s: string;
  dp: number[];
  i: number | null;
  pair: [number, number] | null;
  decodings: string[];
}

function decodingsOf(prefix: string): string[] {
  if (prefix.length === 0) return [""];
  const out: string[] = [];
  const walk = (idx: number, acc: string) => {
    if (idx === prefix.length) {
      out.push(acc);
      return;
    }
    const one = Number(prefix[idx]);
    if (one >= 1 && one <= 9)
      walk(idx + 1, acc + String.fromCharCode(64 + one));
    if (idx + 1 < prefix.length) {
      const two = Number(prefix.slice(idx, idx + 2));
      if (two >= 10 && two <= 26)
        walk(idx + 2, acc + String.fromCharCode(64 + two));
    }
  };
  walk(0, "");
  return out;
}

function simulate(s: string): DecodeSnap[] {
  const snaps: DecodeSnap[] = [];
  const n = s.length;
  const dp: number[] = new Array(n + 1).fill(0);

  const push = (
    line: number,
    msg: string,
    i: number | null,
    pair: [number, number] | null,
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      s,
      dp: dp.slice(),
      i,
      pair,
      decodings: i === null ? [] : decodingsOf(s.slice(0, i)),
      chips: [
        { label: "i", value: i ?? "-" },
        { label: "dp[i]", value: i === null ? "-" : dp[i] },
        { label: "answer", value: n ? dp[n] : 0 },
      ],
    });
    if (finished) snaps[snaps.length - 1].finished = finished;
  };

  if (n === 0) {
    push(
      3,
      "Empty string: by this contract there are 0 decodings.",
      0,
      null,
      "Finished: 0",
    );
    return snaps;
  }

  dp[0] = 1;
  push(
    5,
    "dp[0] = 1: the empty prefix has exactly one (empty) decoding.",
    0,
    null,
  );
  dp[1] = s[0] !== "0" ? 1 : 0;
  push(
    6,
    s[0] !== "0"
      ? `dp[1] = 1: '${s[0]}' alone decodes to ${String.fromCharCode(64 + Number(s[0]))}.`
      : "dp[1] = 0: a leading '0' cannot stand alone.",
    1,
    null,
  );

  for (let i = 2; i <= n; i++) {
    const last = s[i - 1] ?? "0";
    if (last !== "0") {
      dp[i] += dp[i - 1];
      push(
        9,
        `One-digit '${last}' is valid, so add dp[${i - 1}] = ${dp[i - 1]}. dp[${i}] is now ${dp[i]} (the pair may still add more).`,
        i,
        [i - 2, i - 1],
      );
    } else {
      push(
        8,
        `Last digit is '0', so the one-digit choice adds nothing. dp[${i}] stays ${dp[i]} for now.`,
        i,
        [i - 2, i - 1],
      );
    }

    const two = Number(s.slice(i - 2, i));
    const pair: [number, number] = [i - 2, i - 1];
    if (two >= 10 && two <= 26) {
      dp[i] += dp[i - 2];
      push(
        12,
        `Two-digit '${s.slice(i - 2, i)}' = ${two} is in range, so add dp[${i - 2}] = ${dp[i - 2]}. dp[${i}] = ${dp[i]}.`,
        i,
        pair,
      );
    } else {
      push(
        11,
        `Two-digit '${s.slice(i - 2, i)}' = ${two} is ${two < 10 ? "below 10 (a leading zero)" : "above 26"}, so it adds nothing.`,
        i,
        pair,
      );
    }
  }

  push(
    13,
    `Return dp[${n}] = ${dp[n]}: ${dp[n]} way${dp[n] === 1 ? "" : "s"} to decode "${s}".`,
    n,
    null,
    `Finished: ${dp[n]} decoding${dp[n] === 1 ? "" : "s"}`,
  );
  return snaps;
}

export default function DecodeWaysVisualizer() {
  return (
    <DpVisualizerShell<string, DecodeSnap>
      icon="🔤"
      title="Decode Ways"
      codeLabel="LEETCODE 91"
      pythonCode={decodeWaysCode}
      presets={decodeWaysPresets}
      simulate={simulate}
      ariaLabel="Decode ways simulator"
      hint="Click a digit to cycle it 0 → 9. Letters under a digit show its one-digit decode; a pair chip appears when the last two digits are read together."
      footerNote="dp[i] counts decodings of the first i characters: extend by one letter, or by a two-digit letter (10–26). Arrow keys step line by line."
      sideTitle="Decodings of the current prefix"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/60" /> valid
            group
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> prefix
            end
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" />{" "}
            two-digit pair
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => (
        <div className="rounded-xl border border-sky-700/25 bg-gradient-to-b from-sky-500/10 to-transparent p-3 overflow-x-auto">
          <div className="flex items-stretch justify-center gap-1.5 min-w-max px-2">
            {/* dp[0] cell */}
            <div className="flex flex-col items-center gap-1 w-12 shrink-0">
              <div
                className={`h-14 w-12 rounded-lg border flex items-center justify-center font-mono font-extrabold ${
                  snap.i === 0
                    ? "ring-[3px] ring-rose-500 bg-emerald-500/20 border-emerald-400"
                    : "bg-card border-border"
                }`}
              >
                {snap.dp[0]}
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                ∅
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                dp[0]
              </span>
            </div>
            {snap.s.split("").map((digit, idx) => {
              const letter =
                digit === "0" ? "∅" : String.fromCharCode(64 + Number(digit));
              const isEnd = snap.i === idx + 1;
              const inPair = snap.pair?.includes(idx);
              const consumed = snap.i !== null && idx < snap.i;
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1 w-12 shrink-0"
                >
                  <button
                    type="button"
                    aria-label={`digit ${idx}, value ${digit}`}
                    onClick={() => {
                      soundEffects.playPop();
                      const nextDigit = String((Number(digit) + 1) % 10);
                      setInput(
                        snap.s.slice(0, idx) +
                          nextDigit +
                          snap.s.slice(idx + 1),
                      );
                    }}
                    className={`h-14 w-12 rounded-lg border flex items-center justify-center font-mono text-xl font-extrabold cursor-pointer transition-transform active:scale-95 ${
                      isEnd
                        ? "ring-[3px] ring-rose-500 border-rose-400 bg-rose-500/10"
                        : inPair
                          ? "ring-2 ring-amber-400 border-amber-400 bg-amber-400/15"
                          : consumed
                            ? "bg-emerald-500/15 border-emerald-500/50"
                            : "bg-card border-border"
                    }`}
                  >
                    {digit}
                  </button>
                  <span className="text-xs font-bold text-muted-foreground">
                    {letter}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    dp[{idx + 1}] · {snap.dp[idx + 1] ?? 0}
                  </span>
                </div>
              );
            })}
          </div>
          {snap.pair && (
            <p className="text-center font-mono text-xs mt-2 text-amber-700 dark:text-amber-300">
              pair "{snap.s.slice(snap.pair[0], snap.pair[1] + 1)}" ={" "}
              {Number(snap.s.slice(snap.pair[0], snap.pair[1] + 1))}
              {Number(snap.s.slice(snap.pair[0], snap.pair[1] + 1)) >= 10 &&
              Number(snap.s.slice(snap.pair[0], snap.pair[1] + 1)) <= 26
                ? ` → ${String.fromCharCode(64 + Number(snap.s.slice(snap.pair[0], snap.pair[1] + 1)))}`
                : " → not a letter"}
            </p>
          )}
        </div>
      )}
      renderSide={({ snap }) => (
        <div className="space-y-2">
          {snap.i === null ? (
            <p className="text-xs text-muted-foreground">
              No prefix decoded yet.
            </p>
          ) : snap.decodings.length === 0 ? (
            <p className="text-xs text-rose-600 dark:text-rose-300 font-semibold">
              No valid decoding for "{snap.s.slice(0, snap.i)}".
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {snap.decodings.map((word, idx) => (
                <span
                  key={`${idx}-${word}`}
                  className="rounded-md border border-emerald-500/50 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-bold"
                >
                  {word || "∅"}
                </span>
              ))}
            </div>
          )}
          <p className="text-[11px] text-muted-foreground">
            dp[{snap.i ?? 0}] = {snap.i === null ? "-" : snap.dp[snap.i]} —
            every valid decoding of the current prefix, listed live.
          </p>
        </div>
      )}
      randomInput={() =>
        Array.from({ length: 3 }, () => Math.floor(Math.random() * 3)).join("")
      }
    />
  );
}
