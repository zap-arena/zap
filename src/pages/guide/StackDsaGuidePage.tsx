import type React from "react";
import AlgoVisualizer from "../../components/guide/AlgoVisualizer";
import {
  dailyTemperaturesApproaches,
  evalRPNApproaches,
  largestRectangleHistogramApproaches,
  minStackApproaches,
  nextGreaterElementApproaches,
  validParenthesesApproaches,
} from "../../components/guide/stackVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1bruteJAVA, q1brutePY, q1optJAVA, q1optPY, q2bruteJAVA, q2brutePY, q2optJAVA, q2optPY, q3bruteJAVA, q3brutePY, q3optJAVA, q3optPY, q4bruteJAVA, q4brutePY, q4optJAVA, q4optPY, q5bruteJAVA, q5brutePY, q5optJAVA, q5optPY, q6bruteJAVA, q6brutePY, q6optJAVA, q6optPY } from "../../data/StackDsaGuidePageCode";

export default function StackDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Stack</div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Valid Parentheses
            </a>
            <a className="side-link" href="#q2">
              02 · Next Greater Element
            </a>
            <a className="side-link" href="#q3">
              03 · Daily Temperatures
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q4">
              04 · Min Stack
            </a>
            <a className="side-link" href="#q5">
              05 · Evaluate Reverse Polish Notation
            </a>
            <a className="side-link" href="#q6">
              06 · Largest Rectangle in Histogram
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Stack</span>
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
              <h1>Stack, basic to medium</h1>
              <p>
                Six questions built around last-in-first-out ordering. Each
                brute-force version re-scans data it has already looked at; each
                optimal version keeps a stack of "still relevant" candidates so
                every element is pushed and popped at most once.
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
                  Brute force (no stack)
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
                  Optimal (stack-based)
                </span>
              </div>
            </div>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Valid Parentheses</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a string containing just the characters <code>(</code>,{" "}
                <code>)</code>, <code>{"{"}</code>, <code>{"}"}</code>,{" "}
                <code>[</code>, and <code>]</code>, determine whether every
                bracket is closed in the correct order.
              </p>
              <div className="example">
                Input: s = "{"{[()]}"}" Output: true
              </div>

              <AlgoVisualizer
                title="Valid Parentheses"
                approaches={validParenthesesApproaches}
                defaultInput={"{[()]}"}
                inputKind="string"
                structureVariant="stack"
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
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — repeatedly delete
                    adjacent matching pairs until none remain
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
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — push openers, pop
                    and compare on every closer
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
                <strong>One step further:</strong> What if the string also
                contains other characters that should be ignored? Where would
                that check go in the stack version?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Next Greater Element</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                For each element in an array, find the first element to its
                right that is greater. If none exists, the answer is{" "}
                <code>-1</code>.
              </p>
              <div className="example">
                Input: nums = [2, 1, 2, 4, 3] Output: [4, 2, 4, -1, -1]
              </div>

              <AlgoVisualizer
                title="Next Greater Element"
                approaches={nextGreaterElementApproaches}
                defaultInput={[2, 1, 2, 4, 3]}
                structureVariant="stack"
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
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — scan rightward
                    from every index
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
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — walk right to left
                    with a decreasing monotonic stack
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
                <strong>One step further:</strong> What changes if the array is
                circular (the last element can see wrap-around to the first)?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Daily Temperatures</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a list of daily temperatures, return an array where{" "}
                <code>answer[i]</code> is the number of days you'd have to wait
                after day <code>i</code> for a warmer temperature.
              </p>
              <div className="example">
                Input: temps = [73, 74, 75, 71, 69, 72] Output: [1, 1, 3, 2, 1,
                0]
              </div>

              <AlgoVisualizer
                title="Daily Temperatures"
                approaches={dailyTemperaturesApproaches}
                defaultInput={[73, 74, 75, 71, 69, 72]}
                structureVariant="stack"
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
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — scan forward from
                    every day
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
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — a stack of indices
                    still waiting for a warmer day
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
                <strong>One step further:</strong> This is the same pattern as
                Next Greater Element — what's different about what gets stored
                in the stack?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Min Stack</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Design a stack that supports push, pop, top, and retrieving the
                minimum element — all in <code>O(1)</code> time.
              </p>
              <div className="example">
                Input: push(5), push(2), push(7), getMin() Output: 2
              </div>

              <AlgoVisualizer
                title="Min Stack"
                approaches={minStackApproaches}
                defaultInput={[5, 2, 7, 1, 8]}
                structureVariant="stack"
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
                    Time: <b>O(n)</b> per getMin() · Space: <b>O(n)</b> — rescan
                    the whole stack every time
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
                    Time: <b>O(1)</b> per operation · Space: <b>O(n)</b> — a
                    second stack tracks the running minimum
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
                <strong>One step further:</strong> How would you reduce the
                min-stack's memory use when there are long runs without a new
                minimum?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Evaluate Reverse Polish Notation</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Evaluate an arithmetic expression given in Reverse Polish
                (postfix) Notation, where operands and operators are
                whitespace-separated tokens.
              </p>
              <div className="example">
                Input: tokens = "2 1 + 3 *" Output: 9
              </div>

              <AlgoVisualizer
                title="Evaluate Reverse Polish Notation"
                approaches={evalRPNApproaches}
                defaultInput={"2 1 + 3 *"}
                inputKind="string"
                structureVariant="stack"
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
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — repeatedly find
                    the first operator and collapse it with its operands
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
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — push numbers, pop
                    two operands whenever an operator arrives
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
                <strong>One step further:</strong> Integer division in RPN
                truncates toward zero — how does that differ from Python's{" "}
                <code>//</code> for negative numbers, and what would you change?
              </div>
            </section>

            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Largest Rectangle in Histogram</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array of bar heights forming a histogram, find the area
                of the largest rectangle that fits entirely under the skyline.
              </p>
              <div className="example">
                Input: heights = [2, 1, 5, 6, 2, 3] Output: 10
              </div>

              <AlgoVisualizer
                title="Largest Rectangle in Histogram"
                approaches={largestRectangleHistogramApproaches}
                defaultInput={[2, 1, 5, 6, 2, 3]}
                structureVariant="stack"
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
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — for each bar,
                    expand left and right while the height holds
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
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — an increasing
                    monotonic stack of bar indices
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
                <strong>One step further:</strong> How would you extend this to
                find the largest rectangle in a 2D binary matrix (the "Maximal
                Rectangle" problem)?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
