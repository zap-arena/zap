import type React from "react";
import CodeColumn from "../../components/guide/CodeColumn";
import EditDistanceVisualizer from "../../components/guide/dp/EditDistanceVisualizer";
import KnapsackVisualizer from "../../components/guide/dp/KnapsackVisualizer";
import LongestCommonSubsequenceVisualizer from "../../components/guide/dp/LongestCommonSubsequenceVisualizer";
import MinimumPathSumVisualizer from "../../components/guide/dp/MinimumPathSumVisualizer";
import UniquePathsVisualizer from "../../components/guide/dp/UniquePathsVisualizer";
import UniquePathsWithObstaclesVisualizer from "../../components/guide/dp/UniquePathsWithObstaclesVisualizer";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1bruteJava, q1brutePython, q1optJava, q1optPython, q2optJava, q2optPython, q2bruteJava, q2brutePython, q3bruteJava, q3brutePython, q3optJava, q3optPython, q4bruteJava, q4brutePython, q4optJava, q4optPython, q5bruteJava, q5brutePython, q5optJava, q5optPython, q6bruteJava, q6brutePython, q6optJava, q6optPython } from "../../data/dp2dCode";

export default function DP2DGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">2D Dynamic Programming</div>
          <div className="side-group">
            <div className="side-group-label">Easy Start</div>
            <a className="side-link" href="#q1">
              01 · Unique Paths
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q2">
              02 · Unique Paths II (Obstacles)
            </a>
            <a className="side-link" href="#q3">
              03 · Minimum Path Sum
            </a>
            <a className="side-link" href="#q4">
              04 · Longest Common Subsequence
            </a>
            <a className="side-link" href="#q5">
              05 · Edit Distance
            </a>
            <a className="side-link" href="#q6">
              06 · 0/1 Knapsack
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">2D DP</span>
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
              <h1>2D Dynamic Programming, basic to medium</h1>
              <p>
                Six questions where the answer for a pair of positions{" "}
                <code>(i, j)</code> depends on a handful of neighboring cells —
                a grid to walk across, or two sequences to compare index by
                index. Each brute-force version re-derives every cell through
                plain recursion; each optimal version fills a 2D table once,
                reusing every answer it already computed.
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
                    🤖
                  </span>
                  Unique Paths
                </h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A robot starts at the top-left corner of an <code>m × n</code>{" "}
                grid and can only move right or down. How many unique paths are
                there to the bottom-right corner?
              </p>
              <div className="example">Input: m = 3, n = 3 Output: 6</div>
              <p className="prompt">
                <b>Core logic:</b> dp[r][c] = dp[r-1][c] + dp[r][c-1]: every
                path into a cell comes from above or from the left, and the
                first row/column has exactly one path. The recursion re-walks
                the same cells exponentially; tabulation fills each cell once.
              </p>

              <UniquePathsVisualizer />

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
                <div className="approach-panel" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(2^(m+n))</b> · Space: <b>O(m+n)</b> call stack —
                    try moving right or down from every cell
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q1bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q1brutePython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(m×n)</b> · Space: <b>O(m×n)</b> — dp[r][c] =
                    dp[r-1][c] + dp[r][c-1], filled row by row
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q1optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q1optPython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would you handle
                obstacles in the grid that the robot can"t pass through?
              </div>
            </section>
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🧱
                  </span>
                  Unique Paths II (Obstacles)
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                The same robot as Unique Paths, but some cells contain obstacles
                marked <code>1</code> (open cells are <code>0</code>). Count the
                unique paths from the top-left to the bottom-right that never
                step on an obstacle.
              </p>
              <div className="example">
                Input: grid = [[0,0,0],[0,1,0],[0,0,0]] Output: 2
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[r][c] = paths from the top plus paths from
                the left, but an obstacle resets the cell to 0 so it blocks both
                directions. The start cell is 1 only when it is open, and the
                first row/column stop contributing after the first obstacle.
              </p>

              <UniquePathsWithObstaclesVisualizer />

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
                <div className="approach-panel active" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(m×n)</b> · Space: <b>O(m×n)</b> — one pass, with
                    obstacles resetting the cell to 0
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q2optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q2optPython}
                    />
                  </div>
                </div>
                <div className="approach-panel" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(2^(m+n))</b> · Space: <b>O(m+n)</b> call stack —
                    explore right and down, stop at obstacles
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q2bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q2brutePython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> With obstacles, why can you
                no longer use the 1D rolling-array trick from Unique Paths
                unchanged? What must the update do when a cell is blocked?
              </div>
            </section>
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🛣️
                  </span>
                  Minimum Path Sum
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given a grid filled with non-negative numbers, find a path from
                top-left to bottom-right that minimizes the sum of all numbers
                along it, moving only right or down.
              </p>
              <div className="example">
                Input: grid = [[1,3,1],[1,5,1],[4,2,1]] Output: 7
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[r][c] = grid[r][c] + min(dp[r-1][c],
                dp[r][c-1]), with the first row/column forced along the border.
                Each cell keeps the cheapest cost to reach it, so the
                bottom-right cell is the answer.
              </p>

              <MinimumPathSumVisualizer />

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
                    Time: <b>O(2^(m+n))</b> · Space: <b>O(m+n)</b> call stack —
                    try every right/down path, keep the cheapest
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q3bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q3brutePython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(m×n)</b> · Space: <b>O(m×n)</b> — dp[r][c] =
                    cost[r][c] + min(dp[r-1][c], dp[r][c-1])
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q3optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q3optPython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Could you solve this with
                only O(cols) extra space instead of a full 2D table?
              </div>
            </section>
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🧬
                  </span>
                  Longest Common Subsequence
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given two strings, return the length of their longest common
                subsequence (not necessarily contiguous, but in order).
              </p>
              <div className="example">
                Input: a = "ABCBDAB", b = "BDCABA" Output: 4 ("BCBA")
              </div>
              <p className="prompt">
                <b>Core logic:</b> If a[i-1] equals b[j-1] the characters extend
                the answer: dp[i][j] = 1 + dp[i-1][j-1]. Otherwise at least one
                character must be dropped: dp[i][j] = max(dp[i-1][j],
                dp[i][j-1]). The first row and column are zero for an empty
                prefix.
              </p>

              <LongestCommonSubsequenceVisualizer />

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
                    Time: <b>O(2^(m+n))</b> · Space: <b>O(m+n)</b> call stack —
                    match characters or skip from either prefix
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q4bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q4brutePython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(m×n)</b> · Space: <b>O(m×n)</b> — dp[i][j] = LCS
                    length of a[0:i] and b[0:j], filled top to bottom using the
                    top, left, and diagonal cells
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q4optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q4optPython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would you reconstruct the
                actual subsequence string, not just its length?
              </div>
            </section>
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    ✏️
                  </span>
                  Edit Distance
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given two strings, return the minimum number of insert, delete,
                or replace operations to convert one into the other.
              </p>
              <div className="example">
                Input: a = "horse", b = "ros" Output: 3
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[i][j] is the edit cost between the first i
                and first j characters. A match copies the diagonal; otherwise
                take 1 + the cheapest of delete (top), insert (left), or replace
                (diagonal). The base row and column are the prefix lengths
                themselves.
              </p>

              <EditDistanceVisualizer />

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
                    Time: <b>O(3^(m+n))</b> · Space: <b>O(m+n)</b> call stack —
                    try insert, delete, or replace at every mismatch
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q5bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q5brutePython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(m×n)</b> · Space: <b>O(m×n)</b> — dp[i][j] =
                    edits to turn a[0:i] into b[0:j], filled top to bottom using
                    the top, left, and diagonal cells
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q5optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q5optPython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How would you change the
                recurrence if insert/delete/replace each had different costs?
              </div>
            </section>
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>
                  <span aria-hidden="true" style={{ marginRight: 6 }}>
                    🎒
                  </span>
                  0/1 Knapsack
                </h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given item weights and values and a knapsack capacity, choose a
                subset of items (each used at most once) that maximizes total
                value without exceeding the capacity.
              </p>
              <div className="example">
                Input: weights = [1,3,4,5], values = [1,4,5,7], capacity = 7
                Output: 9
              </div>
              <p className="prompt">
                <b>Core logic:</b> dp[i][c] is the best value using the first i
                items within capacity c. Each item is either skipped (copy the
                cell above) or taken (value + the cell above at c - weight). The
                second dimension is the capacity, so the table is (n + 1) by
                (capacity + 1).
              </p>

              <KnapsackVisualizer />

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
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack — try
                    including or excluding every item
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q6bruteJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q6brutePython}
                    />
                  </div>
                </div>
                <div className="approach-panel active" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n×capacity)</b> · Space: <b>O(n×capacity)</b> —
                    dp[i][c] = best value using the first i items within
                    capacity c, filled top to bottom using the top and diagonal
                    cells
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn
                      lang="java"
                      code={q6optJava}
                    />
                    <CodeColumn
                      lang="py"
                      code={q6optPython}
                    />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> How does the recurrence
                change for the "unbounded knapsack" where each item can be used
                any number of times?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
