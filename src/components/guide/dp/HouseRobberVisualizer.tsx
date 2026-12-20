import { soundEffects } from "@/lib/soundEffects";
import DpVisualizerShell, { type DpStepBase } from "./DpVisualizerShell";
import { houseRobberCode, houseRobberPresets } from "./data";

interface RobSnap extends DpStepBase {
  nums: number[];
  dp: number[];
  cur: number | null;
  robbed: number[];
  choice: "take" | "skip" | "base" | null;
}

function robbedFor(dp: number[], nums: number[], upto: number): number[] {
  const out: number[] = [];
  let i = upto;
  while (i >= 1) {
    const take = (i >= 2 ? dp[i - 2] : 0) + nums[i];
    const skip = dp[i - 1];
    if (take > skip) {
      out.push(i);
      i -= 2;
    } else {
      i -= 1;
    }
  }
  if (i === 0 && upto >= 0 && dp[0] > 0) out.push(0);
  return out;
}

function simulate(nums: number[]): RobSnap[] {
  const snaps: RobSnap[] = [];
  const n = nums.length;
  const dp: number[] = new Array(n).fill(0);

  const push = (
    line: number,
    msg: string,
    cur: number | null,
    choice: RobSnap["choice"],
    finished?: string,
  ) => {
    const robbed = cur === null || n === 0 ? [] : robbedFor(dp, nums, cur);
    snaps.push({
      line,
      msg,
      nums: nums.slice(),
      dp: dp.slice(),
      cur,
      robbed,
      choice,
      chips: [
        { label: "n", value: n },
        { label: "i", value: cur ?? "-" },
        { label: "dp[i]", value: cur === null ? "-" : dp[cur] },
        { label: "answer", value: n ? dp[n - 1] : 0 },
      ],
      ...(finished ? { finished } : {}),
    });
  };

  if (n === 0) {
    push(2, "n == 0: there are no houses to rob.", null, "base");
    push(3, "Return 0.", null, "base", "Finished: 0");
    return snaps;
  }
  if (n === 1) {
    dp[0] = nums[0];
    push(4, "n == 1: the only house must be taken.", 0, "base");
    push(5, `Return nums[0] = ${nums[0]}.`, 0, "base", `Finished: ${nums[0]}`);
    return snaps;
  }

  push(6, `Create dp of length ${n}. Every entry starts at 0.`, null, "base");
  dp[0] = nums[0];
  dp[1] = Math.max(nums[0], nums[1]);
  push(
    7,
    `Base cases: dp[0] = ${dp[0]}, dp[1] = max(${nums[0]}, ${nums[1]}) = ${dp[1]}.`,
    1,
    "base",
  );

  for (let i = 2; i < n; i++) {
    const skip = dp[i - 1];
    const take = dp[i - 2] + nums[i];
    const choice: RobSnap["choice"] = take > skip ? "take" : "skip";
    dp[i] = Math.max(skip, take);
    push(
      9,
      `House ${i}: skip it → ${skip}, or rob it → dp[${i - 2}] + ${nums[i]} = ${take}. ${choice === "take" ? "Take wins." : "Skip wins."}`,
      i,
      choice,
    );
  }

  push(
    10,
    `Return dp[n - 1] = ${dp[n - 1]}.`,
    n - 1,
    null,
    `Finished: rob ${dp[n - 1]} (houses ${robbedFor(dp, nums, n - 1)
      .slice()
      .reverse()
      .join(", ")})`,
  );
  return snaps;
}

function HouseGlyph({
  robbed,
  dim,
}: Readonly<{ robbed: boolean; dim?: boolean }>) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-9 w-9 ${dim ? "opacity-40" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M3 11.5 12 4l9 7.5"
        fill="none"
        stroke={robbed ? "#b45309" : "#78716c"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M5.5 10.5V20h13v-9.5"
        fill={robbed ? "#f59e0b" : "#a8a29e"}
        fillOpacity={robbed ? 0.35 : 0.25}
        stroke={robbed ? "#b45309" : "#78716c"}
        strokeWidth="1.4"
      />
      <rect
        x="10.2"
        y="13.5"
        width="3.6"
        height="6.5"
        rx="0.6"
        fill={robbed ? "#92400e" : "#78716c"}
      />
      {robbed && (
        <text
          x="12"
          y="11.5"
          textAnchor="middle"
          fontSize="6"
          fontWeight="800"
          fill="#92400e"
        >
          ₹
        </text>
      )}
    </svg>
  );
}

export default function HouseRobberVisualizer() {
  return (
    <DpVisualizerShell<number[], RobSnap>
      icon="🏠"
      title="House Robber"
      codeLabel="LEETCODE 198"
      pythonCode={houseRobberCode}
      presets={houseRobberPresets}
      simulate={simulate}
      ariaLabel="House robber simulator"
      hint="Click a house to cycle its money ₹1 → ₹9. Robbed houses light up according to the best plan for the current prefix."
      footerNote="dp[i] keeps the best haul using houses up to i. The final robbed set is reconstructed by following take/skip decisions backwards from the last house. Use Left/Right arrow keys to step."
      sideTitle="Decision at the current house"
      legend={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-[11.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-amber-500/50" /> robbed in
            best plan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-rose-500" /> current
            house
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-muted border border-border" />{" "}
            skipped / pending
          </span>
        </div>
      }
      renderVisual={({ snap, setInput }) => (
        <div className="rounded-xl border border-amber-700/25 bg-gradient-to-b from-amber-500/10 to-transparent p-3">
          <div className="flex items-end justify-center gap-2 overflow-x-auto pb-1">
            {snap.nums.map((money, i) => {
              const isCur = snap.cur === i;
              const robbed = snap.robbed.includes(i);
              const computed = snap.cur !== null && i <= snap.cur;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`house ${i}, ${money} rupees${robbed ? ", robbed" : ""}`}
                  onClick={() => {
                    soundEffects.playPop();
                    setInput(
                      snap.nums.map((v, idx) =>
                        idx === i ? (v >= 9 ? 1 : v + 1) : v,
                      ),
                    );
                  }}
                  className={`relative w-[68px] shrink-0 rounded-lg border flex flex-col items-center pt-1.5 pb-2 cursor-pointer transition-transform active:scale-95 ${
                    isCur
                      ? "ring-[3px] ring-rose-500 bg-rose-500/10 border-rose-400"
                      : robbed
                        ? "bg-amber-400/20 border-amber-500/70"
                        : computed
                          ? "bg-card border-border opacity-70"
                          : "bg-card border-border"
                  }`}
                >
                  <HouseGlyph
                    robbed={robbed}
                    dim={!computed && snap.cur !== null}
                  />
                  <span className="font-mono text-sm font-extrabold">
                    ₹{money}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    dp {computed ? snap.dp[i] : "·"}
                  </span>
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {robbed ? "robbed" : computed ? "skipped" : "house " + i}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="h-1.5 rounded bg-amber-900/30 dark:bg-amber-200/20" />
        </div>
      )}
      renderSide={({ snap }) => {
        const i = snap.cur;
        if (i === null || i < 2)
          return (
            <p className="text-xs text-muted-foreground">
              Base cases first: one house, then the better of the first two. The
              take-vs-skip decision starts at house 2.
            </p>
          );
        const skip = snap.dp[i - 1];
        const take = snap.dp[i - 2] + snap.nums[i];
        return (
          <div className="space-y-2 text-xs">
            <div
              className={`rounded-lg border p-2.5 ${snap.choice === "skip" ? "border-emerald-500/60 bg-emerald-500/10" : "border-border bg-card"}`}
            >
              <span className="font-bold">Skip house {i}</span>
              <span className="block font-mono mt-0.5">
                dp[{i - 1}] = {skip}
              </span>
            </div>
            <div
              className={`rounded-lg border p-2.5 ${snap.choice === "take" ? "border-emerald-500/60 bg-emerald-500/10" : "border-border bg-card"}`}
            >
              <span className="font-bold">
                Rob house {i} (₹{snap.nums[i]})
              </span>
              <span className="block font-mono mt-0.5">
                dp[{i - 2}] + {snap.nums[i]} = {snap.dp[i - 2]} + {snap.nums[i]}{" "}
                = {take}
              </span>
            </div>
            <p className="text-muted-foreground">
              dp[{i}] = {snap.dp[i]}. Robbing a house forces skipping its
              neighbour, which is why the formula jumps back two houses.
            </p>
          </div>
        );
      }}
      randomInput={() =>
        Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 9))
      }
    />
  );
}
