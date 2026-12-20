import type React from "react";
import CodeColumn from "../../components/guide/CodeColumn";
import ClimbingStairsVisualizer from "../../components/guide/dp/ClimbingStairsVisualizer";
import CoinChangeVisualizer from "../../components/guide/dp/CoinChangeVisualizer";
import DecodeWaysVisualizer from "../../components/guide/dp/DecodeWaysVisualizer";
import HouseRobberVisualizer from "../../components/guide/dp/HouseRobberVisualizer";
import LongestIncreasingSubsequenceVisualizer from "../../components/guide/dp/LongestIncreasingSubsequenceVisualizer";
import MaximumSubarrayVisualizer from "../../components/guide/dp/MaximumSubarrayVisualizer";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1OptimalJava, q1OptimalPython, q1BruteJava, q1BrutePython, q2OptimalJava, q2OptimalPython, q2BruteJava, q2BrutePython, q3OptimalJava, q3OptimalPython, q3BruteJava, q3BrutePython, q4OptimalJava, q4OptimalPython, q4BruteJava, q4BrutePython, q5OptimalJava, q5OptimalPython, q5BruteJava, q5BrutePython, q6OptimalJava, q6OptimalPython, q6BruteJava, q6BrutePython } from "../../data/dp1dCode";

export default function DP1DGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">1D Dynamic Programming</div>
          <div className="side-group">
            <div className="side-group-label">Easy Start</div>
            <a className="side-link" href="#q1">
              01 · Climbing Stairs
            </a>
            <a className="side-link" href="#q2">
              02 · House Robber
            </a>
            <a className="side-link" href="#q3">
              03 · Maximum Subarray
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q4">
              04 · Decode Ways
            </a>
            <a className="side-link" href="#q5">
              05 · Coin Change
            </a>
            <a className="side-link" href="#q6">
              06 · Longest Increasing Subsequence
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">1D DP</span>
              <span className="sub">DSA question bank · Java &amp; Python</span>
            </div>
            <div className="top-actions">
              <div
                className="lang-switch"
                id="langSwitch"
                role="group"
                aria-label="Code language"
              >
                <button
                  type="button"
                  data-lang="both"
                  className="active"
                  aria-pressed="true"
                >
                  Both
                </button>
                <button type="button" data-lang="java" aria-pressed="false">
                  Java
                </button>
                <button type="button" data-lang="py" aria-pressed="false">
                  Python
                </button>
              </div>
            </div>
          </div>

          <div className="question-nav">
            <button type="button" id="prevQuestionBtn">
              ← Previous
            </button>
            <span className="question-nav-progress" id="questionProgress" />
            <button type="button" id="nextQuestionBtn">
              Next →
            </button>
          </div>

          <div className="content">
            <div className="intro">
              <h1>1D Dynamic Programming, basic to medium</h1>
              <p>
                Six questions where the answer for position <code>i</code>{" "}
                depends only on a handful of earlier positions. Each brute-force
                version re-derives every subproblem from scratch through plain
                recursion; each optimal version fills a 1D table once, left to
                right, reusing every answer it already computed.
              </p>
              <div className="legend">
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={
                      {
                        background: "hsl(var(--primary))",
                      } as React.CSSProperties
                    }
                  ></span>
                  Brute force (naive recursion)
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={
                      {
                        background: "hsl(var(--primary))",
                      } as React.CSSProperties
                    }
                  ></span>
                  Optimal (tabulation)
                </span>
              </div>
            </div>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🪜
                  </span>
                  Climbing Stairs
                </h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                You are climbing a staircase with <code>n</code> steps. Each
                move takes either <b>1 step</b> or <b>2 steps</b>. In how many
                distinct ways can you reach the top?
              </p>
              <div className="example">Input: n = 5 Output: 8</div>
              <p className="prompt">
                <b>Core logic:</b> dp[i] = dp[i-1] + dp[i-2]. The last move was
                either one stair or two, so every route to i ends with a route
                to i-1 or a route to i-2. Recursion explores both branches;
                tabulation fills the same recurrence in order.
              </p>

              <ClimbingStairsVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q1-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q1-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q1-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel active" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> (or <b>O(1)</b> with
                    two variables) — the Fibonacci recurrence filled once
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q1OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q1OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack — every
                    stair branches into a 1-step or a 2-step choice
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q1BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q1BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> The optimal solution is just
                Fibonacci. Why does the O(1)-space version need only two
                variables, and where do the base cases dp[0] = 1 and dp[1] = 1
                come from?
              </div>
            </section>
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🏠
                  </span>
                  House Robber
                </h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Given an array of non-negative integers representing money in
                houses along a street, find the maximum amount you can rob
                without robbing two adjacent houses.
              </p>
              <div className="example">
                Input: nums = [2, 7, 9, 3, 1] Output: 12
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[i] = max(dp[i-1], dp[i-2] + nums[i]). The
                best haul up to house i either skips it or takes it plus the
                best haul up to i-2; the recursion explores both choices while
                tabulation fills them left to right.
              </p>

              <HouseRobberVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q2-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q2-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q2-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack — try
                    robbing or skipping every house
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q2OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q2OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — fill dp[i] left to
                    right, each house computed once
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q2BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q2BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would the recurrence
                change if the houses were arranged in a circle (the first and
                last house are now adjacent)?
              </div>
            </section>
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    📈
                  </span>
                  Maximum Subarray
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an integer array, find the contiguous subarray (of any
                length, at least one element) with the largest sum.
              </p>
              <div className="example">
                Input: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4] Output: 6 ([4, -1,
                2, 1])
              </div>
              <p className="prompt">
                <b>Core logic:</b> The best subarray ending at i is either
                nums[i] alone or the previous best extended: cur = max(nums[i],
                cur + nums[i]). Kadane keeps only that running value and the
                global best, which is dp[i] compressed into two variables.
              </p>

              <MaximumSubarrayVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q3-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q3-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q3-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — sum every possible
                    subarray
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q3OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q3OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — Kadane's algorithm,
                    one running best-ending-here value
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q3BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q3BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would you also return the
                start and end indices of the best subarray, not just its sum?
              </div>
            </section>
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🔤
                  </span>
                  Decode Ways
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                A string of digits can be decoded into letters (A=1 ... Z=26).
                Given an encoded string, count the number of ways it can be
                decoded.
              </p>
              <div className="example">
                Input: s = "226" Output: 3 ("BZ", "VF", "BBF")
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[i] counts decodings of the first i
                characters. The last group is either one digit (1-9) or two
                digits from 10 to 26, so dp[i] adds dp[i-1] when s[i-1] is
                nonzero and dp[i-2] when the pair is in range.
              </p>

              <DecodeWaysVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q4-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q4-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q4-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack — branch
                    on every 1-digit or 2-digit decode choice
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q4OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q4OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — dp[i] = number of
                    ways to decode the first i characters
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q4BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q4BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would the recurrence
                change if the string could also contain the wildcard character{" "}
                <code>*</code> (meaning any digit 1-9)?
              </div>
            </section>
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🪙
                  </span>
                  Coin Change
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given coin denominations and a target amount, return the fewest
                number of coins needed to make that amount, or <code>-1</code>{" "}
                if it's impossible.
              </p>
              <div className="example">
                Input: coins = [1, 2, 5], amount = 11 Output: 3 (5 + 5 + 1)
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[a] = min over coins c no larger than a of
                dp[a-c] + 1, with dp[0] = 0. Recursion tries every coin at every
                remaining amount; tabulation walks amounts upward so every
                smaller amount is solved first.
              </p>

              <CoinChangeVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q5-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q5-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q5-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel" id="q5-brute">
                  <div className="complexity">
                    Time: <b>O(coins^amount)</b> · Space: <b>O(amount)</b> call
                    stack — try every coin at every remaining amount
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q5OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q5OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(amount × coins)</b> · Space: <b>O(amount)</b> —
                    fill dp[0..amount] once, bottom-up
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q5BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q5BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would you change this to
                count the <i>number of distinct ways</i> to make the amount,
                instead of the minimum coins?
              </div>
            </section>
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    📊
                  </span>
                  Longest Increasing Subsequence
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an integer array, return the length of the longest
                strictly increasing subsequence.
              </p>
              <div className="example">
                Input: nums = [10, 9, 2, 5, 3, 7, 101, 18] Output: 4 ([2, 3, 7,
                101])
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[i] is the longest increasing subsequence
                ending exactly at i, built by extending every j before i with
                nums[j] smaller than nums[i]. The answer is max(dp), not
                dp[n-1], because the best subsequence can end anywhere.
              </p>

              <LongestIncreasingSubsequenceVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q6-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q6-opt"
                  >
                    Optimal
                  </button>
                  <button className="tab-btn brute" data-target="q6-brute">
                    Brute Force
                  </button>
                </div>
                <div className="approach-panel" id="q6-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack — every
                    element either extends the subsequence or is skipped
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q6OptimalJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q6OptimalPython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — dp[i] = length of
                    the longest increasing subsequence ending at i
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q6BruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q6BrutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> This O(n²) can be improved to
                O(n log n) using binary search on a "tails" array — why does
                that trick work?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
