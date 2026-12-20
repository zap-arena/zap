import type React from "react";
import AlgoVisualizer from "../../components/guide/AlgoVisualizer";
import { minWindowSubstringApproaches } from "../../components/guide/slidingWindowVisualizations";
import {
  boatsToSavePeopleApproaches,
  containerWithMostWaterApproaches,
  mergeSortedArrayApproaches,
  moveZeroesApproaches,
  removeDuplicatesApproaches,
  reverseStringApproaches,
  sortColorsApproaches,
  squaresOfSortedArrayApproaches,
  threeSumApproaches,
  trappingRainWaterApproaches,
  twoSumSortedApproaches,
  validPalindromeApproaches,
} from "../../components/guide/twoPointerVisualizations";
import Navbar from "../../components/Navbar";
import ConceptStoryDeck from "../../components/guide/ConceptStoryDeck";
import { TwoPointer0Java, TwoPointer10Java, TwoPointer11Py, TwoPointer12Java, TwoPointer13Py, TwoPointer14Java, TwoPointer15Py, TwoPointer16Java, TwoPointer17Py, TwoPointer18Java, TwoPointer19Py, TwoPointer1Py, TwoPointer20Java, TwoPointer21Py, TwoPointer22Java, TwoPointer23Py, TwoPointer24Java, TwoPointer25Py, TwoPointer26Java, TwoPointer27Py, TwoPointer28Java, TwoPointer29Py, TwoPointer2Java, TwoPointer30Java, TwoPointer31Py, TwoPointer32Java, TwoPointer33Py, TwoPointer34Java, TwoPointer35Py, TwoPointer36Java, TwoPointer37Py, TwoPointer38Java, TwoPointer39Py, TwoPointer3Py, TwoPointer40Java, TwoPointer41Py, TwoPointer42Java, TwoPointer43Py, TwoPointer44Java, TwoPointer45Py, TwoPointer46Java, TwoPointer47Py, TwoPointer48Java, TwoPointer49Py, TwoPointer4Java, TwoPointer50Java, TwoPointer51Py, TwoPointer52, TwoPointer53Java, TwoPointer54Py, TwoPointer55Java, TwoPointer56Py, TwoPointer57Java, TwoPointer58Py, TwoPointer59Java, TwoPointer5Py, TwoPointer60Py, TwoPointer61Java, TwoPointer62Py, TwoPointer63Java, TwoPointer64Py, TwoPointer6Java, TwoPointer7Py, TwoPointer8Java, TwoPointer9Py } from "../../data/htmlCodeBlocks";
import { useGuideLogic } from "../../hooks/useGuideLogic";
import { FEATURES } from "../../config/features";

export default function TwoPointerDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Two Pointers</div>
          <div className="side-group">
            <div className="side-group-label">Reference</div>
            {/* 4-Beat Concept Story link gated by features flag */}
            {FEATURES.conceptStory.showDeck && (
              <a className="side-link" href="#concept-story">
                ✨ Concept Story (4-Beat)
              </a>
            )}
            <a className="side-link" href="#toolkit">
              How two pointers work
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Reverse String
            </a>
            <a className="side-link" href="#q2">
              02 · Valid Palindrome
            </a>
            <a className="side-link" href="#q3">
              03 · Two Sum II — Sorted Array
            </a>
            <a className="side-link" href="#q4">
              04 · Move Zeroes
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q5">
              05 · Remove Duplicates from Sorted Array
            </a>
            <a className="side-link" href="#q6">
              06 · Container With Most Water
            </a>
            <a className="side-link" href="#q7">
              07 · 3Sum
            </a>
            <a className="side-link" href="#q8">
              08 · Trapping Rain Water
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">More Practice</div>
            <a className="side-link" href="#q9">
              09 · Squares of a Sorted Array
            </a>
            <a className="side-link" href="#q10">
              10 · Sort Colors
            </a>
            <a className="side-link" href="#q11">
              11 · Merge Sorted Array
            </a>
            <a className="side-link" href="#q12">
              12 · Boats to Save People
            </a>
            <a className="side-link" href="#q13">
              13 · Minimum Window Substring
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Two Pointers</span>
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
                  storyId="two-pointer"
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
              <h1>Two pointers, basic to medium</h1>
              <p>
                Eight questions, every single one solved by walking two index
                variables through the array or string — no hash maps, no sets,
                no extra arrays. Just a brute-force baseline next to the
                two-pointer version that gets you to linear time.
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
                  Two pointer
                </span>
              </div>
            </div>

            <section className="question" id="toolkit">
              <div className="q-head">
                <span className="q-index">00</span>
                <h2>How two pointers work</h2>
                <span className="level-badge reference">Reference</span>
              </div>
              <p className="prompt">
                Instead of one index crawling through the array, you keep{" "}
                <b>two</b> index variables and move them based on a rule — no
                extra data structure required. Almost every problem below is one
                of two shapes:
              </p>

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="toolkit-approach">
                  <button
                    className="tab-btn tool active"
                    data-target="toolkit-converge"
                  >
                    Converging pointers
                  </button>
                  <button
                    className="tab-btn tool"
                    data-target="toolkit-fastslow"
                  >
                    Fast &amp; slow pointers
                  </button>
                </div>

                <div className="approach-panel active" id="toolkit-converge">
                  <div className="complexity">
                    One pointer starts at each end and they move toward each
                    other — used when the array is sorted, or you're comparing
                    from both sides in (like checking a palindrome).
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-converge-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer0Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-converge-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer1Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="toolkit-fastslow">
                  <div className="complexity">
                    Both pointers start at the front and move the same
                    direction, but at different speeds — used to compact an
                    array in place (skip, overwrite, or shift elements) in one
                    pass.
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-fastslow-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer2Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-fastslow-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer3Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Both patterns get you to O(n)
                time with O(1) extra space. What do they have in common that
                makes an extra array or hash map unnecessary here?
              </div>
            </section>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Reverse String</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a character array{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code>, reverse
                it in place.
              </p>
              <div className="example">
                Input: s = ['h','e','l','l','o'] Output: ['o','l','l','e','h']
              </div>

              <AlgoVisualizer
                title="Reverse String"
                approaches={reverseStringApproaches}
                defaultInput="hello"
                inputKind="string"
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — build a new
                    reversed copy, then write it back
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer4Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer5Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — swap from both ends
                    inward, no copy needed
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer6Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer7Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you needed to reverse
                only the letters in the string, leaving digits and punctuation
                exactly where they were?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Valid Palindrome</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a string{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code>, return{" "}
                <code dangerouslySetInnerHTML={{ __html: "true" }}></code> if
                it's a palindrome once you ignore case and skip anything that
                isn't a letter or digit.
              </p>
              <div className="example">
                Input: s = "A man, a plan, a canal: Panama" Output: true Input:
                s = "race a car" Output: false
              </div>

              <AlgoVisualizer
                title="Valid Palindrome"
                approaches={validPalindromeApproaches}
                defaultInput="A man, a plan, a canal: Panama"
                inputKind="string"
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — build a cleaned
                    copy, then compare it to its own reverse
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer8Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer9Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — walk in from both
                    ends, skipping non-alphanumeric characters as you go
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer10Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer11Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you were allowed to
                delete at most one character to still call it a palindrome —
                does the same two-pointer walk still work, or does it need a
                fallback?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Two Sum II — Sorted Array</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a <b>sorted</b> array{" "}
                <code dangerouslySetInnerHTML={{ __html: "numbers" }}></code>{" "}
                and an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>,
                return the 1-indexed positions of the two numbers that add up to{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>.
              </p>
              <div className="example">
                Input: numbers = [2, 7, 11, 15], target = 9 Output: [1, 2]
              </div>

              <AlgoVisualizer
                title="Two Sum II — Sorted Array"
                approaches={twoSumSortedApproaches}
                defaultInput={[2, 7, 11, 15]}
                needsTarget
                defaultTarget={9}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — check every pair,
                    ignoring that the array is sorted
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer12Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer13Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — the sort order
                    tells each pointer which way to move
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer14Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer15Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if the array wasn't
                sorted? Would two pointers still work directly, or would you
                need an extra step first — and what would that step cost you?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Move Zeroes</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>, move
                all <code dangerouslySetInnerHTML={{ __html: "0" }}></code>s to
                the end while keeping the relative order of the non-zero
                elements — in place.
              </p>
              <div className="example">
                Input: nums = [0, 1, 0, 3, 12] Output: [1, 3, 12, 0, 0]
              </div>

              <AlgoVisualizer
                title="Move Zeroes"
                approaches={moveZeroesApproaches}
                defaultInput={[0, 1, 0, 3, 12]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — copy all non-zero
                    elements into a new array, then copy it back
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer16Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer17Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — fast/slow pointers,
                    swap non-zero values forward as you go
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer18Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer19Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if, instead of zeroes,
                you had to push all negative numbers to the end while keeping
                everyone else's relative order — does the same fast/slow rule
                still apply?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Remove Duplicates from Sorted Array</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given a <b>sorted</b> array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>,
                remove the duplicates in place so each value appears once, and
                return the new length.
              </p>
              <div className="example">
                Input: nums = [1, 1, 2, 2, 3] Output: 3 (nums becomes [1, 2, 3,
                ...])
              </div>

              <AlgoVisualizer
                title="Remove Duplicates from Sorted Array"
                approaches={removeDuplicatesApproaches}
                defaultInput={[1, 1, 2, 2, 3]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q5-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — collect unique
                    values in a new list, then copy them back
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer20Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer21Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — fast/slow pointers,
                    slow only advances when a new value shows up
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer22Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer23Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if each value were
                allowed to appear at most twice, instead of once — how would the
                condition that moves{" "}
                <code dangerouslySetInnerHTML={{ __html: "slow" }}></code>{" "}
                forward need to change?
              </div>
            </section>

            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Container With Most Water</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "height" }}></code>{" "}
                where{" "}
                <code dangerouslySetInnerHTML={{ __html: "height[i]" }}></code>{" "}
                is the height of a vertical line at position{" "}
                <code dangerouslySetInnerHTML={{ __html: "i" }}></code>, find
                two lines that, together with the x-axis, hold the most water.
              </p>
              <div className="example">
                Input: height = [1, 8, 6, 2, 5, 4, 8, 3, 7] Output: 49
              </div>

              <AlgoVisualizer
                title="Container With Most Water"
                approaches={containerWithMostWaterApproaches}
                defaultInput={[1, 8, 6, 2, 5, 4, 8, 3, 7]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q6-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — check every pair
                    of lines
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer24Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer25Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — start at both ends,
                    always move the pointer at the shorter line
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer26Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer27Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Why is it always safe to move
                the pointer at the shorter line inward, and never the taller
                one?
              </div>
            </section>

            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>3Sum</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>,
                return all unique triplets{" "}
                <code dangerouslySetInnerHTML={{ __html: "[a, b, c]" }}></code>{" "}
                such that{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "a + b + c == 0" }}
                ></code>
                . No duplicate triplets in the output.
              </p>
              <div className="example">
                Input: nums = [-1, 0, 1, 2, -1, -4] Output: [[-1, -1, 2], [-1,
                0, 1]]
              </div>

              <AlgoVisualizer
                title="3Sum"
                approaches={threeSumApproaches}
                defaultInput={[-1, 0, 1, 2, -1, -4]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q7-brute">
                  <div className="complexity">
                    Time: <b>O(n³)</b> · Space: <b>O(1)</b> extra — sort first
                    so duplicates sit next to each other, then check every
                    triple
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer28Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer29Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q7-opt">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> extra — fix one
                    number, then two-pointer sweep the rest for a pair that
                    cancels it out
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer30Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer31Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you needed 4 numbers
                that sum to a target instead of 3 — how would you extend this
                same fix-one-and-sweep pattern?
              </div>
            </section>

            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Trapping Rain Water</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "height" }}></code>{" "}
                representing an elevation map, return how much water it can trap
                after raining.
              </p>
              <div className="example">
                Input: height = [0,1,0,2,1,0,1,3,2,1,2,1] Output: 6
              </div>

              <AlgoVisualizer
                title="Trapping Rain Water"
                approaches={trappingRainWaterApproaches}
                defaultInput={[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q8-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — for every
                    position, rescan left and right to find the tallest wall on
                    each side
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer32Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer33Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q8-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — track the running
                    max from each side, move whichever pointer sees the shorter
                    wall
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer34Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer35Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Why is comparing{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "height[left]" }}
                ></code>{" "}
                and{" "}
                <code
                  dangerouslySetInnerHTML={{ __html: "height[right]" }}
                ></code>{" "}
                enough to know that one side's trapped water is already fully
                decided?
              </div>
            </section>

            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
                <h2>Squares of a Sorted Array</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an integer array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>{" "}
                sorted in non-decreasing order (it may contain negatives),
                return an array of the squares of each number, also sorted in
                non-decreasing order.
              </p>
              <div className="example">
                Input: nums = [-4, -1, 0, 3, 10] Output: [0, 1, 9, 16, 100]
              </div>

              <AlgoVisualizer
                title="Squares of a Sorted Array"
                approaches={squaresOfSortedArrayApproaches}
                defaultInput={[-4, -1, 0, 3, 10]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q9-brute">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(n)</b> — square every
                    element, then sort the result
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q9-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer36Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q9-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer37Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q9-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> for the output — the
                    largest square always sits at one of the two ends, so fill
                    the answer from the back
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q9-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer38Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q9-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer39Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if the array had no
                negative numbers at all — could you skip the two-pointer
                comparison entirely? How would your code detect that case?
              </div>
            </section>

            <section className="question" id="q10">
              <div className="q-head">
                <span className="q-index">10</span>
                <h2>Sort Colors</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> with
                only the values{" "}
                <code dangerouslySetInnerHTML={{ __html: "0" }}></code>,{" "}
                <code dangerouslySetInnerHTML={{ __html: "1" }}></code>, and{" "}
                <code dangerouslySetInnerHTML={{ __html: "2" }}></code>{" "}
                (representing red, white, and blue), sort it in place — without
                using a sorting library — so equal values end up adjacent, in
                the order 0, 1, 2.
              </p>
              <div className="example">
                Input: nums = [2, 0, 2, 1, 1, 0] Output: [0, 0, 1, 1, 2, 2]
              </div>

              <AlgoVisualizer
                title="Sort Colors"
                approaches={sortColorsApproaches}
                defaultInput={[2, 0, 2, 1, 1, 0]}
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
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q10-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — bubble the larger
                    values toward the end, one adjacent swap at a time
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q10-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer40Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q10-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer41Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q10-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> — Dutch National Flag
                    partition: three pointers split the array into 0s, 1s, and
                    2s in a single pass
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q10-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer42Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q10-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer43Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if there were 4 distinct
                values instead of 3 — does the three-pointer partition still
                generalize, or would you need a different approach entirely?
              </div>
            </section>

            <section className="question" id="q11">
              <div className="q-head">
                <span className="q-index">11</span>
                <h2>Merge Sorted Array</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                You're given two sorted arrays{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums1" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums2" }}></code>.{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums1" }}></code> has
                length{" "}
                <code dangerouslySetInnerHTML={{ __html: "m + n" }}></code> —
                its first{" "}
                <code dangerouslySetInnerHTML={{ __html: "m" }}></code> elements
                are valid, and the last{" "}
                <code dangerouslySetInnerHTML={{ __html: "n" }}></code> are
                placeholders. Merge{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums2" }}></code> into{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums1" }}></code> in
                place so{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums1" }}></code>{" "}
                becomes one sorted array.
              </p>
              <div className="example">
                Input: nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n =
                3 Output: [1, 2, 2, 3, 5, 6]
              </div>

              <AlgoVisualizer
                title="Merge Sorted Array"
                approaches={mergeSortedArrayApproaches}
                defaultInput={[1, 2, 3, 0, 0, 0]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q11-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q11-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q11-opt">
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q11-brute">
                  <div className="complexity">
                    Time: <b>O((m+n) log(m+n))</b> · Space: <b>O(1)</b> extra —
                    copy nums2 into the empty slots, then sort the whole array
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q11-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer44Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q11-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer45Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q11-opt">
                  <div className="complexity">
                    Time: <b>O(m + n)</b> · Space: <b>O(1)</b> — fill nums1 from
                    the back, always placing the larger of the two current tails
                    so nothing gets overwritten before it's read
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q11-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer46Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q11-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer47Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Why does merging from the
                back avoid the overwrite problem that merging from the front
                would cause?
              </div>
            </section>

            <section className="question" id="q12">
              <div className="q-head">
                <span className="q-index">12</span>
                <h2>Boats to Save People</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array of people's weights and a weight{" "}
                <code dangerouslySetInnerHTML={{ __html: "limit" }}></code> per
                boat (at most 2 people per boat), return the minimum number of
                boats needed to carry everyone across.
              </p>
              <div className="example">
                Input: people = [3, 2, 2, 1], limit = 3 Output: 3 ([1,2], [2],
                [3])
              </div>

              <AlgoVisualizer
                title="Boats to Save People"
                approaches={boatsToSavePeopleApproaches}
                defaultInput={[3, 2, 2, 1]}
                needsTarget
                defaultTarget={3}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q12-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q12-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn optimal" data-target="q12-opt">
                    Two Pointer
                  </button>
                </div>

                <div className="approach-panel active" id="q12-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — sort first, then
                    for each unused person scan from the heaviest end for a
                    partner that still fits
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q12-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer48Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q12-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer49Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q12-opt">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> (sorting dominates) · Space:{" "}
                    <b>O(1)</b> extra — sort once, then pair the lightest
                    remaining person with the heaviest; if they fit, both go,
                    otherwise the heaviest goes alone
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q12-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer50Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q12-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer51Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Why does it always work to
                pair the lightest remaining person with the heaviest remaining
                person, rather than trying other combinations?
              </div>
            </section>

            <section className="question" id="q13">
              <div className="q-head">
                <span className="q-index">13</span>
                <h2>Minimum Window Substring</h2>
                <span className="level-badge hard">Medium-Hard</span>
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
                <code dangerouslySetInnerHTML={{ __html: TwoPointer52}}></code> if none
                exists.
              </p>
              <div className="example">
                Input: s = "ADOBECODEBANC", t = "ABC" Output: "BANC"
              </div>
              <p
                className="note"
                style={{ margin: "0 0 16px" } as React.CSSProperties}
              >
                Six ways to solve this one, from slowest to fastest-in-practice.
                Every solution uses a HashMap for the letter counts.
              </p>

              <AlgoVisualizer
                title="Minimum Window Substring"
                approaches={minWindowSubstringApproaches}
                defaultInput="ADOBECODEBANC,ABC"
                inputKind="string"
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q13-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q13-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn brute" data-target="q13-better">
                    Better Brute
                  </button>
                  <button className="tab-btn optimal" data-target="q13-map">
                    Two Pointer + HashMap
                  </button>
                  <button className="tab-btn optimal" data-target="q13-counter">
                    Single-Map Counter
                  </button>
                  <button className="tab-btn tool" data-target="q13-filtered">
                    Filtered String
                  </button>
                  <button className="tab-btn tool" data-target="q13-binary">
                    Binary Search
                  </button>
                </div>

                <div className="approach-panel active" id="q13-brute">
                  <div className="complexity">
                    Time: <b>O(n³)</b> · Space: <b>O(n + m)</b> — try every
                    substring; for each one, build a HashMap of its letters and
                    check it covers t
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer53Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer54Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q13-better">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(m)</b> — fix a start, grow
                    the end one letter at a time, stop at the first end that
                    covers t
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-better-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer55Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-better-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer56Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                  <p className="note">
                    Saves the O(n) re-check per substring by updating the counts
                    incrementally, but still restarts the whole scan from every
                    start.
                  </p>
                </div>

                <div className="approach-panel" id="q13-map">
                  <div className="complexity">
                    Time: <b>O(n + m)</b> · Space: <b>O(k)</b> (distinct
                    letters) —{" "}
                    <code dangerouslySetInnerHTML={{ __html: "need" }}></code>{" "}
                    and{" "}
                    <code dangerouslySetInnerHTML={{ __html: "window" }}></code>{" "}
                    maps, plus{" "}
                    <code dangerouslySetInnerHTML={{ __html: "formed" }}></code>{" "}
                    = how many distinct letters of t are fully satisfied
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-map-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer57Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-map-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer58Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                  <p className="note">
                    The standard interview answer. Comparing counts with{" "}
                    <code
                      dangerouslySetInnerHTML={{ __html: ".equals()" }}
                    ></code>{" "}
                    matters in Java:{" "}
                    <code dangerouslySetInnerHTML={{ __html: "==" }}></code> on
                    two Integer objects breaks for values above 127.
                  </p>
                </div>

                <div className="approach-panel" id="q13-counter">
                  <div className="complexity">
                    Time: <b>O(n + m)</b> · Space: <b>O(k)</b> — one map only:
                    it starts as t's counts, and every letter that enters the
                    window subtracts from it
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-counter-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer59Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-counter-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer60Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                  <p className="note">
                    A positive value means that letter is still missing; zero or
                    negative means covered (or not needed).{" "}
                    <code
                      dangerouslySetInnerHTML={{ __html: "missing" }}
                    ></code>{" "}
                    is the total number of letters still owed, so the window is
                    valid exactly when it reaches 0.
                  </p>
                </div>

                <div className="approach-panel" id="q13-filtered">
                  <div className="complexity">
                    Time: <b>O(n + f)</b> where f = letters of s that appear in
                    t · Space: <b>O(f)</b> — drop every letter that can't
                    matter, then run the two pointers over what's left
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-filtered-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer61Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-filtered-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer62Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                  <p className="note">
                    Best when s is huge and t is tiny (e.g. s has a million
                    letters, t is "ABC"): the two-pointer phase only touches the
                    letters that matter. Each kept letter remembers its original
                    index so the answer can still be sliced from s.
                  </p>
                </div>

                <div className="approach-panel" id="q13-binary">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(k)</b> — binary search
                    the answer's length; for each guess, slide one fixed-size
                    window across s and ask "does any window of this length
                    cover t?"
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q13-binary-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer63Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q13-binary-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: TwoPointer64Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                  <p className="note">
                    Works because coverage is monotonic: if some window of
                    length L covers t, then some window of length L + 1 does
                    too. Slower than the two-pointer answer, but a good example
                    of "binary search on the answer".
                  </p>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> In the two-pointer versions
                neither pointer ever moves backward, yet the inner{" "}
                <code dangerouslySetInnerHTML={{ __html: "while" }}></code> loop
                sits inside the{" "}
                <code dangerouslySetInnerHTML={{ __html: "for" }}></code> loop.
                Why is the total work still O(n) and not O(n²)?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
