import type React from "react";
import AlgoVisualizer from "../../components/guide/AlgoVisualizer";
import {
  circularQueueApproaches,
  firstUniqueCharStreamApproaches,
  movingAverageApproaches,
  queueUsingStacksApproaches,
  slidingWindowMaximumApproaches,
} from "../../components/guide/queueVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1bruteJAVA, q1brutePY, q1optJAVA, q1optPY, q2bruteJAVA, q2brutePY, q2optJAVA, q2optPY, q3bruteJAVA, q3brutePY, q3optJAVA, q3optPY, q4bruteJAVA, q4brutePY, q4optJAVA, q4optPY, q5bruteJAVA, q5brutePY, q5optJAVA, q5optPY } from "../../data/QueueDsaGuidePageCode";

export default function QueueDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Queue</div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Implement Queue using Stacks
            </a>
            <a className="side-link" href="#q2">
              02 · Moving Average from Data Stream
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q3">
              03 · First Unique Character in a Stream
            </a>
            <a className="side-link" href="#q4">
              04 · Sliding Window Maximum
            </a>
            <a className="side-link" href="#q5">
              05 · Design Circular Queue
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Queue</span>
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
              <h1>Queue, basic to medium</h1>
              <p>
                Five questions built around first-in-first-out ordering. Each
                brute-force version redoes work on every operation; each optimal
                version keeps a queue (or deque) so stale data leaves from the
                front in constant time instead of being rescanned.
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
                  Brute force (rescans / rebuilds)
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
                  Optimal (queue / deque based)
                </span>
              </div>
            </div>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Implement Queue using Stacks</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Implement a FIFO queue using only two LIFO stacks, supporting{" "}
                <code>enqueue</code> and <code>dequeue</code>.
              </p>
              <div className="example">
                Input: enqueue(1,2,3), dequeue() Output: 1
              </div>

              <AlgoVisualizer
                title="Implement Queue using Stacks"
                approaches={queueUsingStacksApproaches}
                defaultInput={[1, 2, 3, 4]}
                structureVariant="queue"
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
                    Time: <b>O(n)</b> per dequeue · Space: <b>O(n)</b> — reverse
                    the whole stack through a helper every time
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
                    Time: <b>O(1)</b> amortized · Space: <b>O(n)</b> — an
                    in-stack for pushes, an out-stack for pops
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
                <strong>One step further:</strong> Each element moves between
                the stacks at most once in its lifetime — why does that make the
                optimal version amortized O(1) even though a single dequeue call
                can still be O(n)?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Moving Average from Data Stream</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a stream of integers and a window size <code>k</code>,
                calculate the moving average of the last <code>k</code> values
                each time a new value arrives.
              </p>
              <div className="example">
                Input: readings = [1, 10, 3, 5], k = 3 Output: 1, 5.5, 4.67, 6.0
              </div>

              <AlgoVisualizer
                title="Moving Average from Data Stream"
                approaches={movingAverageApproaches}
                defaultInput={[1, 10, 3, 5, 8]}
                structureVariant="queue"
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
                    Time: <b>O(k)</b> per reading · Space: <b>O(n)</b> — re-sum
                    the last k values from scratch every time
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
                    Time: <b>O(1)</b> per reading · Space: <b>O(k)</b> — a queue
                    holds exactly the window, a running sum updates
                    incrementally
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
                <strong>One step further:</strong> What if you needed the moving{" "}
                <i>median</i> instead of the average — would a simple queue
                still be enough?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>First Unique Character in a Stream</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Characters arrive one at a time. After each character, report
                the first character seen so far that has appeared exactly once,
                or "none" if there isn't one.
              </p>
              <div className="example">
                Input: stream = "aabc" Output: 'a', none, 'b', 'b'
              </div>

              <AlgoVisualizer
                title="First Unique Character in a Stream"
                approaches={firstUniqueCharStreamApproaches}
                defaultInput={"aabcb"}
                inputKind="string"
                structureVariant="queue"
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
                    Time: <b>O(n)</b> per query · Space: <b>O(n)</b> — rescan
                    everything seen so far on every new character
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
                    Time: <b>O(1)</b> amortized · Space: <b>O(n)</b> — a queue
                    of candidates, stale duplicates dropped from the front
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
                <strong>One step further:</strong> Why is it safe to only ever
                remove from the front of the candidate queue, never from the
                middle?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Sliding Window Maximum</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array and a window size <code>k</code>, return the
                maximum value in each sliding window of size <code>k</code> as
                it moves from left to right.
              </p>
              <div className="example">
                Input: nums = [1, 3, -1, -3, 5, 3], k = 3 Output: [3, 3, 5, 5]
              </div>

              <AlgoVisualizer
                title="Sliding Window Maximum"
                approaches={slidingWindowMaximumApproaches}
                defaultInput={[1, 3, -1, -3, 5, 3]}
                structureVariant="queue"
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
                    Time: <b>O(n·k)</b> · Space: <b>O(1)</b> extra — scan every
                    window from scratch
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
                    Time: <b>O(n)</b> · Space: <b>O(k)</b> — a monotonic deque
                    of indices; the front is always the window max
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
                <strong>One step further:</strong> The deque stores indices, not
                values — why is that necessary for the eviction check to work?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Design Circular Queue</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Design a fixed-capacity circular queue supporting{" "}
                <code>enqueue</code> and <code>dequeue</code> in O(1), reusing
                freed slots without shifting elements.
              </p>
              <div className="example">
                Input: capacity = 4, enqueue(1,2,3,4,5) Output: slot 0 reused
                for 5 after dequeuing 1
              </div>

              <AlgoVisualizer
                title="Design Circular Queue"
                approaches={circularQueueApproaches}
                defaultInput={[1, 2, 3, 4, 5, 6]}
                structureVariant="queue"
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
                    Time: <b>O(n)</b> per dequeue · Space: <b>O(n)</b> — a plain
                    array; dequeuing shifts every remaining element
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
                    Time: <b>O(1)</b> per operation · Space: <b>O(capacity)</b>{" "}
                    — a fixed array with head/tail indices that wrap via modulo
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
                <strong>One step further:</strong> How do you distinguish a
                completely full buffer from a completely empty one when head ==
                tail, without the separate <code>size</code> counter?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
