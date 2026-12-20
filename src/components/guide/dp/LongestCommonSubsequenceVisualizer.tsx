import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import {
  longestCommonSubsequenceCode,
  longestCommonSubsequencePresets,
} from "./data";

interface LcsInput {
  a: string;
  b: string;
}

interface LcsSnap extends DpStepBase {
  input: LcsInput;
  dp: number[][];
  cur: [number, number] | null;
  match: boolean | null;
  subseq: string;
  traceCells: string[];
}

function traceback(
  dp: number[][],
  a: string,
  b: string,
): { text: string; cells: string[] } {
  let i = dp.length - 1;
  let j = (dp[0]?.length ?? 1) - 1;
  const chars: string[] = [];
  const cells: string[] = [];
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      chars.push(a[i - 1]);
      cells.push(`${i}-${j}`);
      i -= 1;
      j -= 1;
    } else if ((dp[i - 1]?.[j] ?? 0) >= (dp[i]?.[j - 1] ?? 0)) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return { text: chars.reverse().join(""), cells };
}

function simulate(input: LcsInput): LcsSnap[] {
  const { a, b } = input;
  const m = a.length;
  const n = b.length;
  const snaps: LcsSnap[] = [];
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    match: boolean | null,
    finished?: string,
  ) => {
    const trace = finished
      ? traceback(dp, a, b)
      : { text: "", cells: [] as string[] };
    snaps.push({
      line,
      msg,
      input: { a, b },
      dp: dp.map((row) => row.slice()),
      cur,
      match,
      subseq: trace.text,
      traceCells: trace.cells,
      chips: [
        { label: "a", value: a || "∅" },
        { label: "b", value: b || "∅" },
        { label: "i, j", value: cur ? `${cur[0]}, ${cur[1]}` : "-" },
        { label: "dp[i][j]", value: cur ? dp[cur[0]][cur[1]] : "-" },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(
    2,
    `dp starts as all zeros: an empty prefix shares nothing with anything.`,
    null,
    null,
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const ca = a[i - 1];
      const cb = b[j - 1];
      if (ca === cb) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
        push(
          6,
          `'${ca}' = '${cb}' match! Take the character and extend the diagonal: 1 + dp[${i - 1}][${j - 1}] (${dp[i - 1][j - 1]}) = ${dp[i][j]}.`,
          [i, j],
          true,
        );
      } else {
        const top = dp[i - 1][j];
        const left = dp[i][j - 1];
        dp[i][j] = Math.max(top, left);
        push(
          8,
          `'${ca}' ≠ '${cb}': skip a character from one string. max(top ${top}, left ${left}) = ${dp[i][j]}.`,
          [i, j],
          false,
        );
      }
    }
  }

  const answer = dp[m]?.[n] ?? 0;
  const finalTrace = traceback(dp, a, b);
  push(
    9,
    `Return dp[${m}][${n}] = ${answer}. One longest common subsequence is "${finalTrace.text}".`,
    [m, n],
    null,
    `Finished: LCS length ${answer} ("${finalTrace.text}")`,
  );
  return snaps;
}

const LETTERS = ["A", "B", "C", "D", "E"];

function nextLetter(ch: string): string {
  const at = LETTERS.indexOf(ch);
  return LETTERS[(at + 1) % LETTERS.length] ?? "A";
}

export default function LongestCommonSubsequenceVisualizer() {
  return (
    <DpVisualizerShell<LcsInput, LcsSnap>
      icon="🧬"
      title="Longest Common Subsequence"
      codeLabel="LEETCODE 1143"
      pythonCode={longestCommonSubsequenceCode}
      presets={longestCommonSubsequencePresets}
      simulate={simulate}
      ariaLabel="Longest common subsequence grid simulator"
      hint="Rows are prefixes of a, columns are prefixes of b (∅ = empty). Click a body cell to cycle that row/column letter A → E. Green dots mark matching character pairs."
      footerNote="Equal characters extend the diagonal; different characters skip from the better of the top/left neighbours. Arrow keys step cell by cell."
      sideTitle="Match or skip?"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/50" /> match →
            diagonal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-violet-400" /> on
            final LCS path
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const { a, b } = snap.input;
        const rows = a.length + 1;
        const cols = b.length + 1;
        return (
          <div className="rounded-xl border border-violet-700/25 bg-gradient-to-b from-violet-500/10 to-transparent p-3">
            <div className="flex justify-center">
              <DpGrid
                ariaPrefix="cell"
                rowCount={rows}
                colCount={cols}
                rowLabels={["∅", ...a.split("")]}
                colLabels={["∅", ...b.split("")]}
                onCell={(r, c) => {
                  soundEffects.playPop();
                  if (r >= 1 && c >= 1) {
                    const nextA = a.split("");
                    nextA[r - 1] = nextLetter(a[r - 1] ?? "A");
                    setInput({ a: nextA.join(""), b });
                  } else if (r === 0 && c >= 1) {
                    const nextB = b.split("");
                    nextB[c - 1] = nextLetter(b[c - 1] ?? "A");
                    setInput({ a, b: nextB.join("") });
                  } else if (c === 0 && r >= 1) {
                    const nextA = a.split("");
                    nextA[r - 1] = nextLetter(a[r - 1] ?? "A");
                    setInput({ a: nextA.join(""), b });
                  }
                }}
                cellClassName={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const isTrace = snap.traceCells.includes(`${r}-${c}`);
                  const isMatch = r >= 1 && c >= 1 && a[r - 1] === b[c - 1];
                  const computed =
                    snap.cur !== null &&
                    (r < snap.cur[0] ||
                      (r === snap.cur[0] && c <= snap.cur[1]));
                  return isCur
                    ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                    : isTrace
                      ? "ring-2 ring-violet-400 bg-violet-500/20 border-violet-400/70"
                      : isMatch && computed
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : "bg-card border-border";
                }}
                renderCell={(r, c) => {
                  const isMatch = r >= 1 && c >= 1 && a[r - 1] === b[c - 1];
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  return (
                    <>
                      <span className="font-mono text-base font-extrabold">
                        {snap.dp[r][c]}
                      </span>
                      {isMatch && (
                        <span className="absolute top-0.5 right-1 h-2 w-2 rounded-full bg-emerald-500" />
                      )}
                      {isCur && snap.match && (
                        <span className="absolute -top-2 -right-2 text-sm">
                          🧬
                        </span>
                      )}
                    </>
                  );
                }}
              />
            </div>
          </div>
        );
      }}
      renderSide={({ snap }) => {
        const cur = snap.cur;
        if (!cur || cur[0] === 0 || cur[1] === 0)
          return (
            <p className="text-xs text-muted-foreground">
              Row 0 and column 0 mean an empty prefix, so they stay 0. Real work
              starts at (1, 1).
            </p>
          );
        const [i, j] = cur;
        const ca = snap.input.a[i - 1];
        const cb = snap.input.b[j - 1];
        return (
          <div className="space-y-2 text-xs">
            <p className="font-mono">
              a[{i - 1}] = '{ca}' vs b[{j - 1}] = '{cb}'
            </p>
            {snap.match ? (
              <div className="rounded-lg border border-emerald-500/60 bg-emerald-500/10 p-2.5">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  Match 🎉
                </span>
                <span className="block font-mono mt-0.5">
                  dp[{i}][{j}] = 1 + dp[{i - 1}][{j - 1}] = 1 +{" "}
                  {snap.dp[i - 1][j - 1]} = {snap.dp[i][j]}
                </span>
              </div>
            ) : (
              <div className="rounded-lg border border-border bg-card p-2.5">
                <span className="font-bold">No match — skip one side</span>
                <span className="block font-mono mt-0.5">
                  top {snap.dp[i - 1][j]} vs left {snap.dp[i][j - 1]} →{" "}
                  {snap.dp[i][j]}
                </span>
              </div>
            )}
            {snap.subseq && (
              <p className="font-mono">
                One LCS: <strong>"{snap.subseq}"</strong>
              </p>
            )}
          </div>
        );
      }}
      randomInput={() => {
        const pick = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
        return {
          a: Array.from({ length: 5 }, pick).join(""),
          b: Array.from({ length: 4 }, pick).join(""),
        };
      }}
    />
  );
}
