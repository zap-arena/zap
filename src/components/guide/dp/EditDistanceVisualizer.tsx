import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, {
  DpGrid,
  type DpStepBase,
} from "./DpVisualizerShell";
import { editDistanceCode, editDistancePresets } from "./data";

interface EditInput {
  a: string;
  b: string;
}

type Op = "match" | "delete" | "insert" | "replace" | "base";

interface EditSnap extends DpStepBase {
  input: EditInput;
  dp: number[][];
  cur: [number, number] | null;
  op: Op | null;
  candidates: { op: Exclude<Op, "match" | "base">; cost: number }[];
  ops: string[];
  traceCells: string[];
}

function tracebackOps(
  dp: number[][],
  a: string,
  b: string,
): { ops: string[]; cells: string[] } {
  let i = dp.length - 1;
  let j = (dp[0]?.length ?? 1) - 1;
  const ops: string[] = [];
  const cells: string[] = [];
  while (i > 0 || j > 0) {
    cells.push(`${i}-${j}`);
    if (
      i > 0 &&
      j > 0 &&
      a[i - 1] === b[j - 1] &&
      dp[i][j] === dp[i - 1][j - 1]
    ) {
      ops.push(`keep '${a[i - 1]}'`);
      i -= 1;
      j -= 1;
    } else if (i > 0 && dp[i][j] === (dp[i - 1]?.[j] ?? Infinity) + 1) {
      ops.push(`delete '${a[i - 1]}'`);
      i -= 1;
    } else if (j > 0 && dp[i][j] === (dp[i][j - 1] ?? Infinity) + 1) {
      ops.push(`insert '${b[j - 1]}'`);
      j -= 1;
    } else if (i > 0 && j > 0) {
      ops.push(`replace '${a[i - 1]}' → '${b[j - 1]}'`);
      i -= 1;
      j -= 1;
    } else if (i > 0) {
      ops.push(`delete '${a[i - 1]}'`);
      i -= 1;
    } else {
      ops.push(`insert '${b[j - 1]}'`);
      j -= 1;
    }
  }
  return { ops: ops.reverse(), cells };
}

function simulate(input: EditInput): EditSnap[] {
  const { a, b } = input;
  const m = a.length;
  const n = b.length;
  const snaps: EditSnap[] = [];
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0),
  );

  const push = (
    line: number,
    msg: string,
    cur: [number, number] | null,
    op: Op | null,
    candidates: EditSnap["candidates"] = [],
    finished?: string,
  ) => {
    const trace = finished
      ? tracebackOps(dp, a, b)
      : { ops: [] as string[], cells: [] as string[] };
    snaps.push({
      line,
      msg,
      input: { a, b },
      dp: dp.map((row) => row.slice()),
      cur,
      op,
      candidates: candidates.map((c) => ({ ...c })),
      ops: trace.ops,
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
    "dp starts as zeros; the base row/column will fill in the insert/delete costs.",
    null,
    "base",
  );

  for (let j = 0; j <= n; j++) dp[0][j] = j;
  push(
    4,
    `Top row: turning "" into a prefix of "${b}" takes ${n} insertion${n === 1 ? "" : "s"} — dp[0][j] = j.`,
    [0, n],
    "base",
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  push(
    6,
    `Left column: turning a prefix of "${a}" into "" takes that many deletions — dp[i][0] = i.`,
    [m, 0],
    "base",
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const ca = a[i - 1];
      const cb = b[j - 1];
      if (ca === cb) {
        dp[i][j] = dp[i - 1][j - 1];
        push(
          10,
          `'${ca}' = '${cb}': no edit needed, copy the diagonal dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`,
          [i, j],
          "match",
        );
      } else {
        const top = dp[i - 1][j];
        const left = dp[i][j - 1];
        const diag = dp[i - 1][j - 1];
        const best = Math.min(top, left, diag);
        dp[i][j] = 1 + best;
        const op: Op =
          best === top ? "delete" : best === left ? "insert" : "replace";
        const opText =
          op === "delete"
            ? `delete '${ca}' (from top)`
            : op === "insert"
              ? `insert '${cb}' (from left)`
              : `replace '${ca}' → '${cb}' (diagonal)`;
        push(
          12,
          `'${ca}' ≠ '${cb}': cheapest is 1 + min(top ${top}, left ${left}, diagonal ${diag}) — ${opText}.`,
          [i, j],
          op,
          [
            { op: "delete", cost: top + 1 },
            { op: "insert", cost: left + 1 },
            { op: "replace", cost: diag + 1 },
          ],
        );
      }
    }
  }

  const answer = dp[m]?.[n] ?? 0;
  const finalTrace = tracebackOps(dp, a, b);
  push(
    13,
    `Return dp[${m}][${n}] = ${answer} edits: ${finalTrace.ops.join(" · ") || "none needed"}.`,
    [m, n],
    null,
    [],
    `Finished: ${answer} edit${answer === 1 ? "" : "s"}`,
  );
  return snaps;
}

function nextLetter(ch: string): string {
  const code = ch.charCodeAt(0);
  return String.fromCharCode(97 + ((code - 97 + 1) % 26));
}

const OP_LABEL: Record<Exclude<Op, "match" | "base">, string> = {
  delete: "delete",
  insert: "insert",
  replace: "replace",
};

export default function EditDistanceVisualizer() {
  return (
    <DpVisualizerShell<EditInput, EditSnap>
      icon="✏️"
      title="Edit Distance"
      codeLabel="LEETCODE 72"
      pythonCode={editDistanceCode}
      presets={editDistancePresets}
      simulate={simulate}
      ariaLabel="Edit distance grid simulator"
      hint="Click a cell to cycle that row/column letter a → z. The violet path at the end is one cheapest edit script, traced backwards."
      footerNote="Match = free diagonal move. Otherwise one edit plus the cheapest of delete (top), insert (left) or replace (diagonal). Arrow keys step cell by cell."
      sideTitle="Which edit is cheapest here?"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-emerald-500/50" /> free match
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-violet-400" /> final
            edit path
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => {
        const { a, b } = snap.input;
        const rows = a.length + 1;
        const cols = b.length + 1;
        const cycleAt = (r: number, c: number) => {
          soundEffects.playPop();
          if (r >= 1) {
            const nextA = a.split("");
            nextA[r - 1] = nextLetter(a[r - 1] ?? "a");
            setInput({ a: nextA.join(""), b });
          } else if (c >= 1) {
            const nextB = b.split("");
            nextB[c - 1] = nextLetter(b[c - 1] ?? "a");
            setInput({ a, b: nextB.join("") });
          }
        };
        return (
          <div className="rounded-xl border border-rose-700/25 bg-gradient-to-b from-rose-500/10 to-transparent p-3">
            <div className="flex justify-center">
              <DpGrid
                ariaPrefix="edit cell"
                rowCount={rows}
                colCount={cols}
                rowLabels={["∅", ...a.split("")]}
                colLabels={["∅", ...b.split("")]}
                onCell={cycleAt}
                cellClassName={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const isTrace = snap.traceCells.includes(`${r}-${c}`);
                  const isMatch = r >= 1 && c >= 1 && a[r - 1] === b[c - 1];
                  const isBase = r === 0 || c === 0;
                  return isCur
                    ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                    : isTrace
                      ? "ring-2 ring-violet-400 bg-violet-500/20 border-violet-400/70"
                      : isMatch
                        ? "bg-emerald-500/15 border-emerald-500/50"
                        : isBase
                          ? "bg-sky-500/10 border-sky-500/40"
                          : "bg-card border-border";
                }}
                renderCell={(r, c) => {
                  const isCur = snap.cur?.[0] === r && snap.cur?.[1] === c;
                  const tracePos = snap.traceCells.indexOf(`${r}-${c}`);
                  return (
                    <>
                      <span className="font-mono text-base font-extrabold">
                        {snap.dp[r][c]}
                      </span>
                      {isCur && snap.op === "match" && (
                        <span className="absolute -top-2 -right-2 text-sm">
                          ✏️
                        </span>
                      )}
                      {tracePos >= 0 && (
                        <span className="absolute -top-2 -left-1.5 rounded-full bg-violet-600 text-white font-sans text-[9px] font-bold px-1.5 py-px">
                          {snap.traceCells.length - tracePos}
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
        if (snap.op === "base" || snap.op === null) {
          return snap.ops.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {snap.ops.map((op, idx) => (
                <span
                  key={`${idx}-${op}`}
                  className="rounded-md border border-violet-500/50 bg-violet-500/10 px-2 py-1 font-mono text-[11px]"
                >
                  {op}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Base row/column: inserting into "" or deleting everything costs
              one edit per character.
            </p>
          );
        }
        return (
          <div className="space-y-2">
            {snap.op === "match" ? (
              <div className="rounded-lg border border-emerald-500/60 bg-emerald-500/10 p-2.5 text-xs">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  Free match
                </span>
                <span className="block font-mono mt-0.5">
                  copy diagonal dp[{snap.cur?.[0]}][{snap.cur?.[1]}] ={" "}
                  {snap.dp[snap.cur?.[0] ?? 0]?.[snap.cur?.[1] ?? 0]}
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {snap.candidates.map((cand) => {
                  const chosen =
                    snap.op !== null && OP_LABEL[cand.op] === snap.op;
                  return (
                    <div
                      key={cand.op}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                        chosen
                          ? "border-emerald-500/60 bg-emerald-500/10 font-bold"
                          : "border-border bg-card"
                      }`}
                    >
                      <span>{OP_LABEL[cand.op]}</span>
                      <span>1 + … = {cand.cost}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {snap.ops.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {snap.ops.map((op, idx) => (
                  <span
                    key={`${idx}-${op}`}
                    className="rounded-md border border-violet-500/50 bg-violet-500/10 px-2 py-1 font-mono text-[11px]"
                  >
                    {op}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      }}
      randomInput={() => {
        const word = () =>
          Array.from({ length: 4 }, () =>
            String.fromCharCode(97 + Math.floor(Math.random() * 5)),
          ).join("");
        return { a: word(), b: word() };
      }}
    />
  );
}
