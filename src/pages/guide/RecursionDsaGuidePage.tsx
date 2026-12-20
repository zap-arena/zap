import type React from "react";
import RecursionVisualizer from "../../components/guide/RecursionVisualizer";
import {
  climbingStairsApproaches,
  factorialApproaches,
  fibonacciApproaches,
  permutationsApproaches,
  powerApproaches,
  reverseStringRecursiveApproaches,
  subsetsApproaches,
  sumOfDigitsApproaches,
} from "../../components/guide/recursionVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { code0JAVA, code1PY, q1bruteJAVA, q1brutePY, q1optJAVA, q1optPY, q2bruteJAVA, q2brutePY, q2optJAVA, q2optPY, q3bruteJAVA, q3brutePY, q3optJAVA, q3optPY, q4bruteJAVA, q4brutePY, q4optJAVA, q4optPY, q5bruteJAVA, q5brutePY, q5optJAVA, q5optPY, q6bruteJAVA, q6brutePY, q6optJAVA, q6optPY, q7bruteJAVA, q7brutePY, q7optJAVA, q7optPY, q8bruteJAVA, q8brutePY, q8optJAVA, q8optPY } from "../../data/RecursionDsaGuidePageCode";

export default function RecursionDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Recursion</div>
          <div className="side-group">
            <div className="side-group-label">Reference</div>
            <a className="side-link" href="#toolkit">
              Base case &amp; recursive case
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Factorial of N
            </a>
            <a className="side-link" href="#q2">
              02 · Fibonacci Number
            </a>
            <a className="side-link" href="#q3">
              03 · Power(x, n)
            </a>
            <a className="side-link" href="#q4">
              04 · Sum of Digits
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q5">
              05 · Reverse a String
            </a>
            <a className="side-link" href="#q6">
              06 · Climbing Stairs
            </a>
            <a className="side-link" href="#q7">
              07 · Subsets (Power Set)
            </a>
            <a className="side-link" href="#q8">
              08 · Permutations
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Recursion</span>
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
              <h1>Recursion, basic to medium</h1>
              <p>
                Eight questions, every one solved by a function that calls
                itself — a base case that stops the recursion, and a recursive
                case that breaks the problem into a smaller version of itself.
                Each brute-force version repeats work it's already done; each
                optimal version remembers or restructures to avoid it.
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
                  Optimal (memoized / iterative / in-place)
                </span>
              </div>
            </div>

            <section className="question" id="toolkit">
              <div className="q-head">
                <span className="q-index">00</span>
                <h2>Base case &amp; recursive case</h2>
                <span className="level-badge reference">Reference</span>
              </div>
              <p className="prompt">
                Every recursive function needs exactly two parts: a{" "}
                <b>base case</b> that stops the recursion without calling itself
                again, and a <b>recursive case</b> that calls itself with a
                smaller or simpler input, moving toward that base case.
              </p>

              <div className="tabs-wrapper">
                <div className="approach-panel active" id="toolkit-shape">
                  <div className="complexity">
                    Skip the base case and the function never stops — it blows
                    the call stack. Skip progress toward the base case
                    (shrinking the input) and the same thing happens.
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{code0JAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{code1PY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Every recursive call adds a
                frame to the call stack. For an input of size n, how many frames
                are alive at the deepest point — and what happens if n is too
                large for the stack to hold?
              </div>
            </section>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Factorial of N</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a non-negative integer <code>n</code>, compute{" "}
                <code>n!</code> = n × (n-1) × ... × 1, with <code>0! = 1</code>.
              </p>
              <div className="example">Input: n = 5 Output: 120</div>

              <RecursionVisualizer
                title="Factorial of N"
                approaches={factorialApproaches}
                defaultInput={[0, 1, 2, 3, 4, 5]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q1-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q1-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q1-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> call stack — recurse
                    down to 0, multiply back up
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q1bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q1brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — no call stack, just
                    a running product
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q1optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q1optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> For large n, factorial(n)
                overflows a 64-bit integer. What would you change to compute it
                exactly, and what would that cost?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Fibonacci Number</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given <code>n</code>, return the n-th Fibonacci number, where{" "}
                <code>fib(0) = 0</code>, <code>fib(1) = 1</code>, and{" "}
                <code>fib(n) = fib(n-1) + fib(n-2)</code>.
              </p>
              <div className="example">Input: n = 6 Output: 8</div>

              <RecursionVisualizer
                title="Fibonacci Number"
                approaches={fibonacciApproaches}
                defaultInput={[0, 1, 2, 3, 4, 5, 6]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q2-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q2-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q2-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack —
                    recomputes the same fib(k) many times
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q2bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q2brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — build the table
                    bottom-up, each value computed exactly once
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q2optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q2optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> The bottom-up table only ever
                looks at the last two values. Can you solve this with O(1) space
                instead of O(n)?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Power(x, n)</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Implement <code>pow(x, n)</code>, computing <code>x</code>{" "}
                raised to the integer power <code>n</code>.
              </p>
              <div className="example">Input: x = 2, n = 10 Output: 1024</div>

              <RecursionVisualizer
                title="Power(x, n)"
                approaches={powerApproaches}
                defaultInput={[2]}
                needsTarget
                defaultTarget={10}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q3-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q3-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q3-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> call stack — multiply
                    by x, n times
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q3bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q3brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(log n)</b> · Space: <b>O(log n)</b> call stack —
                    square the base, halve the exponent
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q3optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q3optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What changes if{" "}
                <code>n</code> can be negative?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Sum of Digits</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a non-negative integer as a string, return the sum of its
                digits.
              </p>
              <div className="example">Input: s = "12345" Output: 15</div>

              <RecursionVisualizer
                title="Sum of Digits"
                approaches={sumOfDigitsApproaches}
                defaultInput="12345"
                inputKind="string"
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q4-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q4-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q4-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(d)</b> digits · Space: <b>O(d)</b> call stack —
                    peel the last digit, recurse on the rest
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q4bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q4brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(d)</b> · Space: <b>O(1)</b> — same work, no call
                    stack
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q4optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q4optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you had to keep
                summing digits until only one digit remains (the "digital
                root")? Is there a non-recursive formula for that?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Reverse a String</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">Reverse a string using recursion.</p>
              <div className="example">Input: s = "hello" Output: "olleh"</div>

              <RecursionVisualizer
                title="Reverse a String"
                approaches={reverseStringRecursiveApproaches}
                defaultInput="hello"
                inputKind="string"
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q5-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q5-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q5-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q5-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — builds a brand-new
                    reversed string on the way back up
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q5bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q5brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> call stack, O(1)
                    extra data — swap the ends, recurse inward
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q5optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q5optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> This still uses O(n) stack
                frames. What would make it tail-recursive, and does your
                language actually optimize tail calls?
              </div>
            </section>

            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Climbing Stairs</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                You can climb 1 or 2 steps at a time. Given <code>n</code>{" "}
                stairs, return how many distinct ways you can climb to the top.
              </p>
              <div className="example">Input: n = 5 Output: 8</div>

              <RecursionVisualizer
                title="Climbing Stairs"
                approaches={climbingStairsApproaches}
                defaultInput={[0, 1, 2, 3, 4, 5]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q6-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q6-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q6-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q6-brute">
                  <div className="complexity">
                    Time: <b>O(2^n)</b> · Space: <b>O(n)</b> call stack —
                    recomputes ways(k) many times, identical shape to Fibonacci
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q6bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q6brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — build ways[0..n]
                    once, bottom-up
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q6optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q6optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you could also climb
                3 steps at a time? Which line of the DP version needs to change?
              </div>
            </section>

            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Subsets (Power Set)</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array of unique integers <code>nums</code>, return all
                possible subsets (the power set).
              </p>
              <div className="example">
                Input: nums = [1, 2, 3] Output: [[], [1], [2], [1,2], [3],
                [1,3], [2,3], [1,2,3]]
              </div>

              <RecursionVisualizer
                title="Subsets (Power Set)"
                approaches={subsetsApproaches}
                defaultInput={[1, 2, 3]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q7-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q7-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q7-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q7-brute">
                  <div className="complexity">
                    Time: <b>O(n · 2^n)</b> · Space: <b>O(n)</b> call stack —
                    branch on including or excluding each element
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q7bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q7brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q7-opt">
                  <div className="complexity">
                    Time: <b>O(n · 2^n)</b> · Space: <b>O(1)</b> extra per
                    subset — no recursion, one bitmask per subset
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q7optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q7optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What changes if{" "}
                <code>nums</code> can contain duplicates and the subsets
                themselves must be unique?
              </div>
            </section>

            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Permutations</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array of distinct integers <code>nums</code>, return
                all possible permutations, in any order.
              </p>
              <div className="example">
                Input: nums = [1, 2, 3] Output: [[1,2,3], [1,3,2], [2,1,3],
                [2,3,1], [3,1,2], [3,2,1]]
              </div>

              <RecursionVisualizer
                title="Permutations"
                approaches={permutationsApproaches}
                defaultInput={[1, 2, 3]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q8-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q8-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q8-opt">
                    Optimal
                  </button>
                </div>
                <div className="approach-panel active" id="q8-brute">
                  <div className="complexity">
                    Time: <b>O(n · n!)</b> · Space: <b>O(n)</b> per call —
                    copies the remaining list at every level
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q8bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q8brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q8-opt">
                  <div className="complexity">
                    Time: <b>O(n · n!)</b> · Space: <b>O(n)</b> call stack only
                    — swaps in place, no extra lists per call
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q8optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q8optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What changes if{" "}
                <code>nums</code> can contain duplicates and permutations
                themselves must be unique?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
