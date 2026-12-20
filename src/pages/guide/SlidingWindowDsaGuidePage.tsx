import type React from "react";
import AlgoVisualizer from "../../components/guide/AlgoVisualizer";
import {
  containsDuplicateIIApproaches,
  findAllAnagramsApproaches,
  fruitIntoBasketsApproaches,
  longestRepeatingCharReplacementApproaches,
  longestSubstringKDistinctApproaches,
  longestSubstringNoRepeatApproaches,
  maxAverageSubarrayApproaches,
  maxSumSubarrayApproaches,
  minSizeSubarraySumApproaches,
  minWindowSubstringApproaches,
} from "../../components/guide/slidingWindowVisualizations";
import Navbar from "../../components/Navbar";
import ConceptStoryDeck from "../../components/guide/ConceptStoryDeck";
import { SlidingWindow0Java, SlidingWindow10Java, SlidingWindow11Py, SlidingWindow12Java, SlidingWindow13Py, SlidingWindow14Java, SlidingWindow15Py, SlidingWindow16Java, SlidingWindow17Py, SlidingWindow18Java, SlidingWindow19Py, SlidingWindow1Py, SlidingWindow20Java, SlidingWindow21Py, SlidingWindow22Java, SlidingWindow23Py, SlidingWindow24, SlidingWindow25Java, SlidingWindow26Py, SlidingWindow27Java, SlidingWindow28Py, SlidingWindow29, SlidingWindow2Java, SlidingWindow30Java, SlidingWindow31Py, SlidingWindow32Java, SlidingWindow33Py, SlidingWindow34Java, SlidingWindow35Py, SlidingWindow36Java, SlidingWindow37Py, SlidingWindow38Java, SlidingWindow39Py, SlidingWindow3Py, SlidingWindow40Java, SlidingWindow41Py, SlidingWindow42Java, SlidingWindow43Py, SlidingWindow44Java, SlidingWindow45Py, SlidingWindow4Java, SlidingWindow5Py, SlidingWindow6Java, SlidingWindow7Py, SlidingWindow8Java, SlidingWindow9Py } from "../../data/htmlCodeBlocks";

import { useGuideLogic } from "../../hooks/useGuideLogic";
import { FEATURES } from "../../config/features";

export default function SlidingWindowDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Sliding Window</div>
          <div className="side-group">
            <div className="side-group-label">Reference</div>
            {/* 4-Beat Concept Story link gated by features flag */}
            {FEATURES.conceptStory.showDeck && (
              <a className="side-link" href="#concept-story">
                ✨ Concept Story (4-Beat)
              </a>
            )}
            <a className="side-link" href="#toolkit">
              How sliding window works
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Maximum Sum Subarray of Size K
            </a>
            <a className="side-link" href="#q2">
              02 · Maximum Average Subarray I
            </a>
            <a className="side-link" href="#q3">
              03 · Minimum Size Subarray Sum
            </a>
            <a className="side-link" href="#q4">
              04 · Longest Substring Without Repeating Characters
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q5">
              05 · Longest Substring with At Most K Distinct Characters
            </a>
            <a className="side-link" href="#q6">
              06 · Minimum Window Substring
            </a>
            <a className="side-link" href="#q7">
              07 · Find All Anagrams in a String
            </a>
            <a className="side-link" href="#q8">
              08 · Fruit Into Baskets
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">More Practice</div>
            <a className="side-link" href="#q9">
              09 · Contains Duplicate II
            </a>
            <a className="side-link" href="#q10">
              10 · Longest Repeating Character Replacement
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Sliding Window</span>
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
            {/* 4-Beat Concept Story Deck - disabled by default via FEATURES.conceptStory.showDeck */}
            {FEATURES.conceptStory.showDeck && (
              <section className="question" id="concept-story">
                <ConceptStoryDeck
                  storyId="sliding-window"
                  onJumpToVisualizer={() => {
                    const targetBtn = document.querySelector<HTMLAnchorElement>(
                      '.side-link[href="#toolkit"]',
                    );
                    targetBtn?.click();
                  }}
                />
              </section>
            )}

            <div className="intro">
              <h1>Sliding window, basic to medium</h1>
              <p>
                Eight questions, every one solved by growing and shrinking a
                window over the array or string — never by re-scanning from
                scratch. Each brute-force version recomputes a window from
                nothing; each optimal version slides it, updating only what
                changed.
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
                  Brute force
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
                  Sliding window
                </span>
              </div>
            </div>

            <section className="question" id="toolkit">
              <div className="q-head">
                <span className="q-index">00</span>
                <h2>How sliding window works</h2>
                <span className="level-badge reference">Reference</span>
              </div>
              <p className="prompt">
                A window is just a contiguous range{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "[left, right]" }}
                ></code>{" "}
                that you slide across the array or string, instead of restarting
                from scratch at every position. Every problem below is one of
                two shapes:
              </p>

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="toolkit-approach">
                  <button
                    className="tab-btn tool active"
                    data-target="toolkit-fixed"
                  >
                    Fixed-size window
                  </button>
                  <button
                    className="tab-btn tool"
                    data-target="toolkit-variable"
                  >
                    Variable-size window
                  </button>
                </div>

                <div className="approach-panel active" id="toolkit-fixed">
                  <div className="complexity">
                    The window is always exactly k elements wide — build it
                    once, then slide it one step at a time: add what enters on
                    the right, remove what leaves on the left.
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-fixed-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow0Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-fixed-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow1Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="toolkit-variable">
                  <div className="complexity">
                    The window grows on the right to explore, and shrinks on the
                    left whenever it breaks a rule — both pointers only ever
                    move forward, which is what keeps this O(n) instead of
                    O(n²).
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-variable-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow2Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-variable-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow3Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Both patterns only ever move{" "}
                <code dangerouslySetInnerHTML={{ __html: "left" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "right" }}></code>{" "}
                forward, never backward. Why does that alone guarantee the
                optimal version runs in O(n) instead of O(n·k) or O(n²)?
              </div>
            </section>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Maximum Sum Subarray of Size K</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, find
                the maximum sum of any contiguous subarray of exactly{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>{" "}
                elements.
              </p>
              <div className="example">
                Input: nums = [2, 1, 5, 1, 3, 2], k = 3 Output: 9 ([5, 1, 3])
              </div>

              <AlgoVisualizer
                title="Maximum Sum Subarray of Size K"
                approaches={maxSumSubarrayApproaches}
                defaultInput={[2, 1, 5, 1, 3, 2]}
                needsTarget
                defaultTarget={3}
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(n · k)</b> · Space: <b>O(1)</b> — re-sum all k
                    elements at every starting position
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow4Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow5Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — build the first
                    window once, then slide: add the entering element, drop the
                    leaving one
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow6Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow7Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code> could be
                larger than the array itself — what should the function do, and
                does your sliding window handle that safely?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Maximum Average Subarray I</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, find
                the maximum average value of any contiguous subarray of exactly{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>{" "}
                elements.
              </p>
              <div className="example">
                Input: nums = [1, 12, -5, -6, 50, 3], k = 4 Output: 12.75 ([12,
                -5, -6, 50] -&gt; 51 / 4)
              </div>

              <AlgoVisualizer
                title="Maximum Average Subarray I"
                approaches={maxAverageSubarrayApproaches}
                defaultInput={[1, 12, -5, -6, 50, 3]}
                needsTarget
                defaultTarget={4}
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(n · k)</b> · Space: <b>O(1)</b> — re-sum all k
                    elements at every starting position, then divide
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow8Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow9Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — track the running
                    sum, only divide by k once at the very end
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow10Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow11Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if some elements were
                negative — does the same slide-and-compare logic still find the
                true maximum average?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Minimum Size Subarray Sum</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array of <b>positive</b> integers{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>,
                return the length of the shortest contiguous subarray whose sum
                is at least{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>.
                Return <code dangerouslySetInnerHTML={{ __html: "0" }}></code>{" "}
                if no such subarray exists.
              </p>
              <div className="example">
                Input: target = 7, nums = [2, 3, 1, 2, 4, 3] Output: 2 ([4, 3])
              </div>

              <AlgoVisualizer
                title="Minimum Size Subarray Sum"
                approaches={minSizeSubarraySumApproaches}
                defaultInput={[2, 3, 1, 2, 4, 3]}
                needsTarget
                defaultTarget={7}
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — from every start,
                    grow the window from scratch until it's big enough
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow12Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow13Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — grow right to
                    gather sum, shrink left while the sum is already enough
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow14Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow15Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if the array could
                contain negative numbers — would shrinking the window while{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "sum &gt;= target" }}
                ></code>{" "}
                still be safe?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Longest Substring Without Repeating Characters</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a string{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code>, find
                the length of the longest substring that has no repeated
                characters.
              </p>
              <div className="example">
                Input: s = "abcabcbb" Output: 3 ("abc")
              </div>

              <AlgoVisualizer
                title="Longest Substring Without Repeating Characters"
                approaches={longestSubstringNoRepeatApproaches}
                defaultInput="abcabcbb"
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    from every start, grow the window from scratch until a
                    repeat shows up
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow16Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow17Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    track each character's last position, jump left past a
                    repeat instead of restarting
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow18Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow19Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you needed the actual
                substring, not just its length — what extra bit of information
                would you need to track alongside{" "}
                <code dangerouslySetInnerHTML={{ __html: "maxLen" }}></code>?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Longest Substring with At Most K Distinct Characters</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given a string{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> and an
                integer <code dangerouslySetInnerHTML={{ __html: "k" }}></code>,
                find the length of the longest substring that contains at most{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code> distinct
                characters.
              </p>
              <div className="example">
                Input: s = "eceba", k = 2 Output: 3 ("ece")
              </div>

              <AlgoVisualizer
                title="Longest Substring with At Most K Distinct Characters"
                approaches={longestSubstringKDistinctApproaches}
                defaultInput="eceba"
                inputKind="string"
                needsTarget
                defaultTarget={2}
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q5-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    from every start, grow the window from scratch, counting
                    distinct characters as you go
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow20Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow21Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    grow right, shrink left only while there are more than k
                    distinct characters
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow22Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow23Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code> were 0 —
                what should the longest valid substring be, and does your loop
                handle that edge case correctly?
              </div>
            </section>

            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Minimum Window Substring</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given strings{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "t" }}></code>, find
                the shortest substring of{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> that
                contains every character of{" "}
                <code dangerouslySetInnerHTML={{ __html: "t" }}></code>,
                including repeats. Return{" "}
                <code dangerouslySetInnerHTML={{ __html: SlidingWindow24}}></code> if none
                exists.
              </p>
              <div className="example">
                Input: s = "ADOBECODEBANC", t = "ABC" Output: "BANC"
              </div>

              <AlgoVisualizer
                title="Minimum Window Substring"
                approaches={minWindowSubstringApproaches}
                defaultInput="ADOBECODEBANC,ABC"
                inputKind="string"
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q6-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    from every start, grow the window from scratch until it
                    covers all of t
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow25Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow26Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    grow right until valid, then shrink left as far as it stays
                    valid
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow27Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow28Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> If{" "}
                <code dangerouslySetInnerHTML={{ __html: "t" }}></code> has
                repeated characters, like{" "}
                <code dangerouslySetInnerHTML={{ __html: SlidingWindow29}}></code>,
                why does counting{" "}
                <code dangerouslySetInnerHTML={{ __html: "matched" }}></code>{" "}
                characters (not just distinct ones) matter here?
              </div>
            </section>

            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Find All Anagrams in a String</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given strings{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "p" }}></code>, return
                every starting index in{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> where a
                substring is an anagram of{" "}
                <code dangerouslySetInnerHTML={{ __html: "p" }}></code>.
              </p>
              <div className="example">
                Input: s = "cbaebabacd", p = "abc" Output: [0, 6]
              </div>

              <AlgoVisualizer
                title="Find All Anagrams in a String"
                approaches={findAllAnagramsApproaches}
                defaultInput="cbaebabacd,abc"
                inputKind="string"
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q7-brute">
                  <div className="complexity">
                    Time: <b>O(n · m)</b> · Space: <b>O(1)</b> (fixed alphabet)
                    — rebuild the window's letter counts from scratch at every
                    position
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow30Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow31Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q7-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    the window is always exactly m wide: add what enters, remove
                    what leaves
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow32Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow33Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Comparing two 128-length
                arrays on every step works fine here — but why would that become
                the slow part if this ran inside another, larger loop?
              </div>
            </section>

            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Fruit Into Baskets</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "fruits" }}></code>{" "}
                where each value is a fruit type, find the length of the longest
                contiguous run that contains <b>at most 2</b> distinct fruit
                types.
              </p>
              <div className="example">
                Input: fruits = [1, 2, 3, 2, 2] Output: 4 ([2, 3, 2, 2])
              </div>

              <AlgoVisualizer
                title="Fruit Into Baskets"
                approaches={fruitIntoBasketsApproaches}
                defaultInput={[1, 2, 3, 2, 2]}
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
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q8-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> extra per window —
                    from every start, grow the window from scratch, counting
                    distinct types as you go
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow34Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow35Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q8-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> extra (at most 3
                    types tracked at once) — grow right, shrink left only while
                    more than 2 types are in the window
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow36Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow37Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you were allowed 3
                basket types instead of 2 — what's the only line in this
                solution that needs to change?
              </div>
            </section>

            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
                <h2>Contains Duplicate II</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, return{" "}
                <code dangerouslySetInnerHTML={{ __html: "true" }}></code> if
                there are two distinct indices{" "}
                <code dangerouslySetInnerHTML={{ __html: "i" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "j" }}></code> such
                that{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "nums[i] == nums[j]" }}
                ></code>{" "}
                and{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "abs(i - j) &lt;= k" }}
                ></code>
                .
              </p>
              <div className="example">
                Input: nums = [1, 2, 3, 1], k = 3 Output: true
              </div>

              <AlgoVisualizer
                title="Contains Duplicate II"
                approaches={containsDuplicateIIApproaches}
                defaultInput={[1, 2, 3, 1]}
                needsTarget
                defaultTarget={3}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q9-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q9-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q9-opt">
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q9-brute">
                  <div className="complexity">
                    Time: <b>O(n · k)</b> · Space: <b>O(1)</b> — from every
                    index, check the next k positions for a match
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q9-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow38Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q9-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow39Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q9-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(min(n, k))</b> — keep a
                    window of the last k elements in a set; check membership
                    before adding, drop what falls out the back
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q9-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow40Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q9-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow41Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code> were 0 —
                should the function ever return true, and does your window's
                size check handle that automatically?
              </div>
            </section>

            <section className="question" id="q10">
              <div className="q-head">
                <span className="q-index">10</span>
                <h2>Longest Repeating Character Replacement</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given a string{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> of
                uppercase letters and an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, you may
                replace up to{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>{" "}
                characters with any other uppercase letter. Return the length of
                the longest substring you can make consist of a single repeating
                character.
              </p>
              <div className="example">
                Input: s = "AABABBA", k = 1 Output: 4 ("AABA" -&gt; "AAAA")
              </div>

              <AlgoVisualizer
                title="Longest Repeating Character Replacement"
                approaches={longestRepeatingCharReplacementApproaches}
                defaultInput="AABABBA"
                inputKind="string"
                needsTarget
                defaultTarget={1}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q10-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q10-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q10-opt">
                    Sliding Window
                  </button>
                </div>

                <div className="approach-panel active" id="q10-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    from every start, grow the window from scratch, recomputing
                    the most frequent letter as you go
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q10-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow42Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q10-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow43Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q10-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    grow right, shrink left by exactly one step whenever the
                    window can't be fixed with k replacements
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q10-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow44Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q10-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: SlidingWindow45Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong>{" "}
                <code dangerouslySetInnerHTML={{ __html: "maxFreq" }}></code> is
                never decreased, even after the window shrinks — why doesn't
                that let the algorithm accept an invalid window?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
