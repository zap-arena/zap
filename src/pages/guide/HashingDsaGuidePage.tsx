import type React from "react";
import ContainsDuplicateVisualizer from "../../components/guide/hashmap/ContainsDuplicateVisualizer";
import TwoSumVisualizer from "../../components/guide/hashmap/TwoSumVisualizer";
import ValidAnagramVisualizer from "../../components/guide/hashmap/ValidAnagramVisualizer";
import FirstUniqueCharacterVisualizer from "../../components/guide/hashmap/FirstUniqueCharacterVisualizer";
import GroupAnagramsVisualizer from "../../components/guide/hashmap/GroupAnagramsVisualizer";
import TopKFrequentElementsVisualizer from "../../components/guide/hashmap/TopKFrequentElementsVisualizer";
import SubarraySumEqualsKVisualizer from "../../components/guide/hashmap/SubarraySumEqualsKVisualizer";
import LongestConsecutiveSequenceVisualizer from "../../components/guide/hashmap/LongestConsecutiveSequenceVisualizer";
import { Hashing0Java, Hashing10Java, Hashing11Py, Hashing12Java, Hashing13Py, Hashing14Java, Hashing15Py, Hashing16Java, Hashing17Py, Hashing18Java, Hashing19Py, Hashing1Py, Hashing20Java, Hashing21Py, Hashing22Java, Hashing23Py, Hashing24Java, Hashing25Py, Hashing26Java, Hashing27Py, Hashing28Java, Hashing29Py, Hashing2Java, Hashing30Java, Hashing31Py, Hashing32Java, Hashing33Py, Hashing34Java, Hashing35Py, Hashing36Java, Hashing37Py, Hashing38Java, Hashing39Py, Hashing3Py, Hashing40Java, Hashing41Py, Hashing42Java, Hashing43Py, Hashing44Java, Hashing45Py, Hashing46Java, Hashing47Py, Hashing48Java, Hashing49Py, Hashing4Java, Hashing5Py, Hashing6Java, Hashing7Py, Hashing8Java, Hashing9Py } from "../../data/htmlCodeBlocks";

import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

export default function HashingDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Hashing</div>
          <div className="side-group">
            <div className="side-group-label">Reference</div>
            <a className="side-link" href="#toolkit">
              Map &amp; set basics
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Basics</div>
            <a className="side-link" href="#q1">
              01 · Contains Duplicate
            </a>
            <a className="side-link" href="#q2">
              02 · Two Sum
            </a>
            <a className="side-link" href="#q3">
              03 · Valid Anagram
            </a>
            <a className="side-link" href="#q4">
              04 · First Unique Character
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q5">
              05 · Group Anagrams
            </a>
            <a className="side-link" href="#q6">
              06 · Top K Frequent Elements
            </a>
            <a className="side-link" href="#q7">
              07 · Subarray Sum Equals K
            </a>
            <a className="side-link" href="#q8">
              08 · Longest Consecutive Sequence
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Hashing</span>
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
              <h1>Hashing, basic to medium</h1>
              <p>
                Eight questions, each worked through in more than one way —
                starting from the first idea that comes to mind, through to the
                hash-based approach that gets you to linear time. Every approach
                ships with runnable Java and Python.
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
                  Sub-optimal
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
                  Optimal
                </span>
              </div>
            </div>

            <section className="question" id="toolkit">
              <div className="q-head">
                <span className="q-index">00</span>
                <h2>Map &amp; set basics</h2>
                <span className="level-badge reference">Reference</span>
              </div>
              <p className="prompt">
                Every approach below leans on one of two structures: a{" "}
                <b>map</b> (key → value, for counting or remembering "where have
                I seen this before") or a <b>set</b> (just membership, no value
                attached). Here's how to create, store into, read from, and
                print each one — in Java and Python — before the questions put
                them to use.
              </p>

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="toolkit-approach">
                  <button
                    className="tab-btn tool active"
                    data-target="toolkit-map"
                  >
                    Map / Dictionary
                  </button>
                  <button className="tab-btn tool" data-target="toolkit-set">
                    Set
                  </button>
                </div>

                <div className="approach-panel active" id="toolkit-map">
                  <div className="complexity">
                    Java: <b>HashMap&lt;K, V&gt;</b> · Python: <b>dict</b> —
                    average O(1) insert, lookup, and delete
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-map-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing0Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-map-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing1Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="toolkit-set">
                  <div className="complexity">
                    Java: <b>HashSet&lt;T&gt;</b> · Python: <b>set</b> — average
                    O(1) add, lookup, and delete; no values, no duplicates
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="toolkit-set-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing2Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="toolkit-set-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing3Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Iteration order isn't
                guaranteed for a{" "}
                <code dangerouslySetInnerHTML={{ __html: "HashMap" }}></code>/
                <code dangerouslySetInnerHTML={{ __html: "HashSet" }}></code> or
                a plain Python{" "}
                <code dangerouslySetInnerHTML={{ __html: "set" }}></code> — if
                you need insertion order preserved, what structure would you
                reach for in each language?
              </div>
            </section>

            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Contains Duplicate</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an integer array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>,
                return{" "}
                <code dangerouslySetInnerHTML={{ __html: "true" }}></code> if
                any value appears at least twice, and{" "}
                <code dangerouslySetInnerHTML={{ __html: "false" }}></code> if
                every element is distinct.
              </p>
              <div className="example">
                Input: nums = [1, 2, 3, 1] Output: true Input: nums = [1, 2, 3,
                4] Output: false
              </div>

              <ContainsDuplicateVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q1-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q1-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q1-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q1-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — compare every pair
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing4Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing5Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q1-sub">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(1)</b> extra (in-place
                    sort) — sort, then check neighbours
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing6Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing7Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — hash map, one pass,
                    stop the moment a key repeats
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q1-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing8Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q1-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing9Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you needed to return
                the duplicate value itself — and there could be more than one?
                Would a set still be enough, or do you need counts too?
              </div>
            </section>

            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Two Sum</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given an array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>,
                return the indices of the two numbers that add up to{" "}
                <code dangerouslySetInnerHTML={{ __html: "target" }}></code>.
                Assume exactly one solution exists.
              </p>
              <div className="example">
                Input: nums = [2, 7, 11, 15], target = 9 Output: [0, 1]
              </div>

              <TwoSumVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q2-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q2-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q2-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q2-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — check every pair
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing10Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing11Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q2-sub">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(n)</b> — sort with
                    original indices, then two pointers
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing12Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing13Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q2-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — hash map of value →
                    index, one pass
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q2-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing14Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q2-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing15Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if more than one pair
                could sum to the target and you had to return every pair, with
                no duplicate pairs in the output?
              </div>
            </section>

            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Valid Anagram</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given two strings{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> and{" "}
                <code dangerouslySetInnerHTML={{ __html: "t" }}></code>, return{" "}
                <code dangerouslySetInnerHTML={{ __html: "true" }}></code> if{" "}
                <code dangerouslySetInnerHTML={{ __html: "t" }}></code> is an
                anagram of{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code> — same
                letters, same counts, any order.
              </p>
              <div className="example">
                Input: s = "anagram", t = "nagaram" Output: true Input: s =
                "rat", t = "car" Output: false
              </div>

              <ValidAnagramVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q3-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q3-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q3-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q3-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — for each letter in
                    s, remove its first match in t
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing16Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing17Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q3-sub">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(n)</b> — sort both
                    strings and compare
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing18Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing19Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(k)</b> distinct characters —
                    one hash map counting pass
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q3-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing20Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q3-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing21Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Your optimal solution assumes
                lowercase a–z. What breaks if the strings can contain uppercase
                letters, digits, or Unicode — and how would you fix it?
              </div>
            </section>

            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>First Unique Character in a String</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Given a string{" "}
                <code dangerouslySetInnerHTML={{ __html: "s" }}></code>, return
                the index of the first character that does not repeat. Return{" "}
                <code dangerouslySetInnerHTML={{ __html: "-1" }}></code> if
                every character repeats.
              </p>
              <div className="example">
                Input: s = "leetcode" Output: 0 ('l' is first and never repeats)
                Input: s = "loveleetcode" Output: 2 ('v')
              </div>
              <p className="note">
                Two natural approaches here — the hash-map version already
                reaches linear time, so there's no meaningful middle tier.
              </p>

              <FirstUniqueCharacterVisualizer />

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
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — for each
                    character, rescan the whole string to count it
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing22Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing23Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(1)</b> (fixed alphabet) —
                    count once, then scan for the first count-of-1
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q4-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing24Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q4-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing25Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you needed the first
                character that occurs exactly twice instead of exactly once?
                Does the same frequency-array idea still get you there in one
                pass?
              </div>
            </section>

            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Group Anagrams</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an array of strings{" "}
                <code dangerouslySetInnerHTML={{ __html: "strs" }}></code>,
                group the anagrams together. Return the groups in any order.
              </p>
              <div className="example">
                Input: strs = ["eat","tea","tan","ate","nat","bat"] Output:
                [["eat","tea","ate"], ["tan","nat"], ["bat"]]
              </div>

              <GroupAnagramsVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q5-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q5-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q5-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q5-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q5-brute">
                  <div className="complexity">
                    Time: <b>O(n² · k)</b> · Space: <b>O(n · k)</b> — compare
                    every string against every group's representative
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing26Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing27Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q5-sub">
                  <div className="complexity">
                    Time: <b>O(n · k log k)</b> · Space: <b>O(n · k)</b> — hash
                    map keyed by the sorted string
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing28Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing29Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q5-opt">
                  <div className="complexity">
                    Time: <b>O(n · k)</b> · Space: <b>O(n · k)</b> — hash map
                    keyed by a count signature built from another hash map, no
                    per-string sort
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q5-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing30Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q5-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing31Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> The key is built by looping
                over a fixed 'a' to 'z' range. What would you need to change
                about the key if the strings could contain uppercase letters or
                any Unicode character?
              </div>
            </section>

            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Top K Frequent Elements</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an integer array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, return
                the <code dangerouslySetInnerHTML={{ __html: "k" }}></code> most
                frequent elements, in any order.
              </p>
              <div className="example">
                Input: nums = [1,1,1,2,2,3], k = 2 Output: [1, 2]
              </div>

              <TopKFrequentElementsVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q6-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q6-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q6-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q6-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q6-brute">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(n)</b> — count with a
                    hash map, sort all keys by frequency
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing32Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing33Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q6-sub">
                  <div className="complexity">
                    Time: <b>O(n log k)</b> · Space: <b>O(n)</b> — count, then
                    keep a min-heap of size k
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing34Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing35Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q6-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — bucket by frequency
                    using a second hash map, no comparisons needed
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q6-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing36Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q6-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing37Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if the result had to be
                sorted by frequency (highest first), with ties broken by the
                smaller value? Which of the three approaches adapts most easily?
              </div>
            </section>

            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Subarray Sum Equals K</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an integer array{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code> and
                an integer{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>, return
                the number of contiguous subarrays whose sum equals{" "}
                <code dangerouslySetInnerHTML={{ __html: "k" }}></code>.
              </p>
              <div className="example">
                Input: nums = [1, 1, 1], k = 2 Output: 2 ([1,1] appears twice)
              </div>

              <SubarraySumEqualsKVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q7-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q7-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q7-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q7-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q7-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(1)</b> — every start index,
                    growing the running sum as the end index moves
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing38Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing39Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q7-sub">
                  <div className="complexity">
                    Time: <b>O(n²)</b> · Space: <b>O(n)</b> — precompute prefix
                    sums, then check every pair of endpoints
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing40Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing41Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q7-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — running prefix sum
                    + hash map of prefix-sum frequencies
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q7-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing42Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q7-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing43Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if, instead of counting
                subarrays, you had to return the length of the longest subarray
                that sums to k? Does the same prefix-sum map still work, or does
                it need to store something different?
              </div>
            </section>

            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Longest Consecutive Sequence</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Given an unsorted array of integers{" "}
                <code dangerouslySetInnerHTML={{ __html: "nums" }}></code>,
                return the length of the longest run of consecutive integers.
                Must run in{" "}
                <code dangerouslySetInnerHTML={{ __html: "O(n)" }}></code> for
                full credit.
              </p>
              <div className="example">
                Input: nums = [100, 4, 200, 1, 3, 2] Output: 4 (the sequence is
                1, 2, 3, 4)
              </div>

              <LongestConsecutiveSequenceVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q8-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q8-brute"
                  >
                    Brute Force
                  </button>
                  <button className="tab-btn subopt" data-target="q8-sub">
                    Sub-Optimal
                  </button>
                  <button className="tab-btn optimal" data-target="q8-opt">
                    Optimal
                  </button>
                </div>

                <div className="approach-panel active" id="q8-brute">
                  <div className="complexity">
                    Time: <b>O(n²)</b> (≈O(n³) with a naive linear{" "}
                    <code
                      dangerouslySetInnerHTML={{ __html: "contains" }}
                    ></code>
                    ) · Space: <b>O(1)</b> — from every number, walk forward
                    while the next value exists somewhere in the array
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-brute-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing44Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-brute-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing45Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q8-sub">
                  <div className="complexity">
                    Time: <b>O(n log n)</b> · Space: <b>O(n)</b> (or O(1) with
                    in-place sort) — sort, then scan once for the longest run
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-sub-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing46Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-sub-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing47Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="approach-panel" id="q8-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> — hash map for O(1)
                    membership; only start counting from a number whose
                    predecessor is absent
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel" id="q8-opt-java">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing48Java,
                          }}
                        ></code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel" id="q8-opt-py">
                        <code
                          dangerouslySetInnerHTML={{
                            __html: Hashing49Py,
                          }}
                        ></code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> What if you had to return the
                actual sequence of numbers, not just its length? Which approach
                makes that easiest to reconstruct?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
