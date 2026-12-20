import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { coinChangeCode, coinChangePresets } from "./data";

interface CoinInput {
  coins: number[];
  amount: number;
}

interface CoinSnap extends DpStepBase {
  input: CoinInput;
  dp: (number | null)[];
  a: number | null;
  coin: number | null;
  source: number | null;
  candidates: { coin: number; from: number; cost: number | null }[];
}

function simulate(input: CoinInput): CoinSnap[] {
  const { coins, amount } = input;
  const snaps: CoinSnap[] = [];
  const dp: (number | null)[] = new Array(amount + 1).fill(null);
  if (amount >= 0) dp[0] = 0;

  const push = (
    line: number,
    msg: string,
    a: number | null,
    coin: number | null,
    source: number | null,
    candidates: CoinSnap["candidates"],
    finished?: string,
  ) => {
    snaps.push({
      line,
      msg,
      input: { coins: coins.slice(), amount },
      dp: dp.slice(),
      a,
      coin,
      source,
      candidates: candidates.map((c) => ({ ...c })),
      chips: [
        { label: "amount", value: amount },
        { label: "a", value: a ?? "-" },
        { label: "dp[a]", value: a === null ? "-" : (dp[a] ?? "∞") },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  push(
    1,
    `dp[0] = 0 coins. Every other amount starts unreachable (∞).`,
    null,
    null,
    null,
    [],
  );

  for (let a = 1; a <= amount; a++) {
    const candidates: CoinSnap["candidates"] = [];
    for (const c of coins) {
      if (a - c >= 0) {
        candidates.push({ coin: c, from: a - c, cost: null });
        const prev = dp[a - c];
        const cost = prev === null ? null : prev + 1;
        const current = dp[a] ?? null;
        const improves = cost !== null && (current === null || cost < current);
        if (improves) dp[a] = cost;
        candidates[candidates.length - 1] = { coin: c, from: a - c, cost };
        push(
          5,
          `Amount ${a}: try coin ${c}. dp[${a - c}] + 1 = ${prev === null ? "∞" : prev} + 1 = ${cost ?? "∞"}${improves ? " — new best for this amount" : ""}.`,
          a,
          c,
          a - c,
          candidates,
        );
      } else {
        candidates.push({ coin: c, from: a - c, cost: null });
        push(
          4,
          `Amount ${a}: coin ${c} is too big (${a} - ${c} < 0), skip it.`,
          a,
          c,
          null,
          candidates,
        );
      }
    }
  }

  const answer = dp[amount];
  push(
    6,
    answer === null || answer === undefined
      ? `dp[${amount}] is still ∞ — ${amount} cannot be made from [${coins.join(", ")}].`
      : `Return dp[${amount}] = ${answer}.`,
    amount,
    null,
    null,
    [],
    answer === null || answer === undefined
      ? `Finished: impossible → -1`
      : `Finished: ${answer} coins for ${amount}`,
  );
  return snaps;
}

const COIN_STYLE: Record<number, { bg: string; ring: string }> = {
  1: {
    bg: "bg-amber-600/25 border-amber-700/70 text-amber-800 dark:text-amber-200",
    ring: "ring-amber-500",
  },
  2: {
    bg: "bg-orange-500/20 border-orange-600/70 text-orange-800 dark:text-orange-200",
    ring: "ring-orange-500",
  },
  3: {
    bg: "bg-lime-500/20 border-lime-600/70 text-lime-800 dark:text-lime-200",
    ring: "ring-lime-500",
  },
  4: {
    bg: "bg-emerald-500/20 border-emerald-600/70 text-emerald-800 dark:text-emerald-200",
    ring: "ring-emerald-500",
  },
  5: {
    bg: "bg-yellow-400/30 border-yellow-600/80 text-yellow-800 dark:text-yellow-100",
    ring: "ring-yellow-400",
  },
  10: {
    bg: "bg-sky-500/20 border-sky-600/70 text-sky-800 dark:text-sky-200",
    ring: "ring-sky-500",
  },
  25: {
    bg: "bg-violet-500/20 border-violet-600/70 text-violet-800 dark:text-violet-200",
    ring: "ring-violet-500",
  },
};

export default function CoinChangeVisualizer() {
  return (
    <DpVisualizerShell<CoinInput, CoinSnap>
      icon="🪙"
      title="Coin Change"
      codeLabel="LEETCODE 322"
      pythonCode={coinChangeCode}
      presets={coinChangePresets}
      simulate={simulate}
      ariaLabel="Coin change simulator"
      hint="Click any amount cell to set the target. ∞ means that amount cannot be made yet (or at all)."
      footerNote="dp[a] is the fewest coins for amount a: try every coin c that fits, then take 1 + dp[a - c]. Arrow keys step coin by coin."
      sideTitle="Candidates for the current amount"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-yellow-400/60 border border-yellow-600" />{" "}
            coin being tried
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            amount
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-amber-400" /> source
            dp[a-c]
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {snap.input.coins.map((c) => {
              const style = COIN_STYLE[c] ?? COIN_STYLE[1];
              const size = c >= 25 ? 64 : c >= 10 ? 58 : c >= 5 ? 54 : 48;
              const active = snap.coin === c;
              return (
                <div key={c} className="flex flex-col items-center gap-1">
                  <div
                    className={`rounded-full border-2 flex items-center justify-center font-extrabold shadow-sm ${style.bg} ${
                      active ? `ring-[3px] ${style.ring} scale-110` : ""
                    } transition-transform`}
                    style={{ width: size, height: size }}
                  >
                    <span className="text-base">₹{c}</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    coin {c}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-amber-700/25 bg-amber-500/5 p-2.5 overflow-x-auto">
            <div className="flex gap-1.5 min-w-max">
              {snap.dp.map((value, a) => {
                const isCur = snap.a === a;
                const isSource = snap.source === a;
                return (
                  <button
                    key={a}
                    type="button"
                    aria-label={`amount ${a}, ${value ?? "infinity"} coins`}
                    onClick={() => {
                      soundEffects.playPop();
                      setInput({ coins: snap.input.coins, amount: a });
                    }}
                    className={`w-11 shrink-0 rounded-lg border flex flex-col items-center py-1.5 cursor-pointer transition-transform active:scale-95 ${
                      isCur
                        ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                        : isSource
                          ? "ring-2 ring-amber-400 bg-amber-400/15 border-amber-400/70"
                          : value !== null
                            ? "bg-emerald-500/15 border-emerald-500/50"
                            : "bg-muted/30 border-border/60"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {a}
                    </span>
                    <span className="font-mono text-sm font-extrabold">
                      {value ?? "∞"}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-center text-[11px] text-muted-foreground mt-1.5">
              dp[amount] = fewest coins · click a cell to change the target
            </p>
          </div>
        </div>
      )}
      renderSide={({ snap }) => {
        if (snap.a === null)
          return (
            <p className="text-xs text-muted-foreground">
              The table starts with only amount 0 solved. Each amount tries
              every coin and keeps the cheapest total.
            </p>
          );
        const best = snap.dp[snap.a];
        return (
          <div className="space-y-1.5">
            {snap.candidates.map((cand) => {
              const isBest =
                cand.cost !== null &&
                best !== null &&
                cand.cost === best &&
                snap.coin === cand.coin;
              return (
                <div
                  key={cand.coin}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                    isBest
                      ? "border-emerald-500/60 bg-emerald-500/10 font-bold"
                      : snap.coin === cand.coin
                        ? "border-amber-400/70 bg-amber-400/10"
                        : "border-border bg-card"
                  }`}
                >
                  <span>
                    coin {cand.coin}: dp[{cand.from}] + 1
                  </span>
                  <span>{cand.from < 0 ? "too big" : (cand.cost ?? "∞")}</span>
                </div>
              );
            })}
            <p className="font-mono text-xs text-muted-foreground">
              dp[{snap.a}] = {best ?? "∞"}
            </p>
          </div>
        );
      }}
      randomInput={() => ({
        coins: [1, 2, 5],
        amount: 1 + Math.floor(Math.random() * 15),
      })}
    />
  );
}
