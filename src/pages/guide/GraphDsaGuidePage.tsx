import type React from "react";
import ConceptStoryDeck from "../../components/guide/ConceptStoryDeck";
import GraphTypesGallery from "../../components/guide/GraphTypesGallery";
import GraphVisualizer from "../../components/guide/GraphVisualizer";
import {
  connectedComponentsApproaches,
  cycleDetectionApproaches,
  DEFAULT_COMPONENTS,
  DEFAULT_DAG,
  DEFAULT_UNDIRECTED,
  DEFAULT_WEIGHTED,
  dijkstraApproaches,
  graphBfsApproaches,
  graphDfsApproaches,
  topoSortApproaches,
} from "../../components/guide/graphVisualizations";
import NumberOfIslandsVisualizer from "../../components/guide/graph/NumberOfIslandsVisualizer";
import RottenOrangesVisualizer from "../../components/guide/graph/RottenOrangesVisualizer";
import Navbar from "../../components/Navbar";
import { FEATURES } from "../../config/features";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1bruteJAVA, q1brutePY, q1optJAVA, q1optPY, q2bruteJAVA, q2brutePY, q2optJAVA, q2optPY, q3bruteJAVA, q3brutePY, q3optJAVA, q3optPY, q4bruteJAVA, q4brutePY, q4optJAVA, q4optPY, q5bruteJAVA, q5brutePY, q5optJAVA, q5optPY, q6bruteJAVA, q6brutePY, q6optJAVA, q6optPY, q7bruteJAVA, q7brutePY, q7optJAVA, q7optPY, q8bruteJAVA, q8brutePY, q8optJAVA, q8optPY, q9bruteJAVA, q9brutePY, q9optJAVA, q9optPY } from "../../data/GraphDsaGuidePageCode";

export default function GraphDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Graphs</div>
          <div className="side-group">
            <div className="side-group-label">Foundations</div>
            <a className="side-link" href="#q1">
              01 · Types of Graphs
            </a>
            <a className="side-link" href="#q2">
              02 · Depth First Search (DFS)
            </a>
            <a className="side-link" href="#q3">
              03 · Breadth First Search (BFS)
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Medium</div>
            <a className="side-link" href="#q4">
              04 · Cycle Detection
            </a>
            <a className="side-link" href="#q5">
              05 · Topological Sort
            </a>
            <a className="side-link" href="#q6">
              06 · Number of Connected Components
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Weighted</div>
            <a className="side-link" href="#q7">
              07 · Shortest Path with Weights
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">LeetCode · 2D Grid</div>
            <a className="side-link" href="#q8">
              08 · Number of Islands (LC 200)
            </a>
            <a className="side-link" href="#q9">
              09 · Rotten Oranges
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Graphs</span>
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
            {FEATURES.conceptStory.showDeck && (
              <section className="question" id="concept-story">
                <ConceptStoryDeck
                  storyId="number-of-islands"
                  onJumpToVisualizer={() => {
                    const targetBtn = document.querySelector<HTMLAnchorElement>(
                      '.side-link[href="#q8"]',
                    );
                    targetBtn?.click();
                  }}
                />
              </section>
            )}

            <div className="intro">
              <h1>Graphs, foundations to shortest paths</h1>
              <p>
                A graph is a tree that stopped promising anything: edges can
                point back, two paths can meet, and whole chunks can be
                unreachable. Exactly one line of code buys back all of that
                safety — the visited set — and almost every algorithm here is
                DFS or BFS plus one extra piece of bookkeeping carried alongside
                it.
              </p>
              <p>
                Every visualiser takes an <b>edge list</b>: write{" "}
                <code>A-B</code> for an undirected edge, <code>A&gt;B</code> for
                a directed one, and add <code>:4</code> for a weight. A bare
                name like <code>F</code> adds an isolated vertex, so you can
                build disconnected graphs too.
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
                  Brute force (re-searches / ignores structure)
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
                  Optimal (one pass, each edge touched once)
                </span>
              </div>
            </div>

            {/* ---------------------------------------------- Q1 */}
            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Types of Graphs</h2>
                <span className="level-badge basic">Reference</span>
              </div>
              <p className="prompt">
                Four independent questions decide which algorithm you are even
                allowed to use: are the edges directed, are they weighted, is
                there a cycle, and is the whole thing connected? Get one of them
                wrong and a correct-looking algorithm returns a wrong answer —
                BFS on a weighted graph is the classic example.
              </p>

              <GraphTypesGallery />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q1-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q1-brute"
                  >
                    Adjacency Matrix
                  </button>
                  <button className="tab-btn optimal" data-target="q1-opt">
                    Adjacency List
                  </button>
                </div>
                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Space: <b>O(V²)</b> always · edge lookup <b>O(1)</b> ·
                    iterating one vertex&apos;s neighbours <b>O(V)</b> even if
                    it has none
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
                    Space: <b>O(V + E)</b> · iterating neighbours is
                    proportional to the real degree, which is what makes DFS and
                    BFS <b>O(V + E)</b>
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
                <strong>One step further:</strong> A social network has 1
                billion users and roughly 300 friends each. Work out the memory
                for both representations. Which one is physically impossible,
                and by how many orders of magnitude?
              </div>
            </section>

            {/* ---------------------------------------------- Q2 */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Depth First Search (DFS)</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Follow one edge as deep as it goes, then back up and try the
                next. The code is tree DFS with one addition: a visited set.
                Without it a single cycle makes the walk run forever, and with
                it every vertex is entered exactly once.
              </p>
              <div className="example">
                Input: A-B, A-C, B-D, C-D, C-E, D-F, E-F from A → visits [A, B,
                D, C, E, F] — D is reachable from both B and C, and the second
                attempt is skipped
              </div>

              <GraphVisualizer
                title="Graph DFS"
                approaches={graphDfsApproaches}
                defaultInput={DEFAULT_UNDIRECTED}
                targetFields={[{ label: "Start", defaultValue: "A" }]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q2-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q2-brute"
                  >
                    Recursive
                  </button>
                  <button className="tab-btn optimal" data-target="q2-opt">
                    Iterative
                  </button>
                </div>
                <div className="approach-panel active" id="q2-brute">
                  <div className="complexity">
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — the recursion
                    depth is the longest path, so a 100 000-vertex chain
                    overflows the call stack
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — same work, but
                    the stack lives on the heap, so depth is limited by memory
                    rather than by the runtime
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
                <strong>One step further:</strong> The iterative version can
                push the same vertex several times before it is ever popped. Why
                does that not break correctness, and what is the worst-case size
                the stack can reach?
              </div>
            </section>

            {/* ---------------------------------------------- Q3 */}
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Breadth First Search (BFS)</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Find the fewest edges between two vertices. BFS drains distance
                0, then distance 1, then distance 2 — so the first time it
                dequeues the goal, no shorter route can possibly exist. DFS has
                no such guarantee and must finish every path before it can be
                sure.
              </p>
              <div className="example">
                Input: A-B, A-C, B-D, C-D, C-E, D-F, E-F · from A to F → 3 edges
                (A → B → D → F), found after dequeuing only part of the graph
              </div>

              <GraphVisualizer
                title="Shortest Path, Unweighted"
                approaches={graphBfsApproaches}
                defaultInput={DEFAULT_UNDIRECTED}
                targetFields={[
                  { label: "Start", defaultValue: "A" },
                  { label: "Goal", defaultValue: "F" },
                ]}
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
                    Time: <b>O(V!)</b> worst case · Space: <b>O(V)</b> — every
                    simple path has to be enumerated and compared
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — the queue is
                    sorted by distance for free, so the first arrival is already
                    the shortest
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
                <strong>One step further:</strong> Run BFS from both the start
                and the goal at the same time and stop when the two frontiers
                meet. If the branching factor is b and the distance is d, why
                does that turn b^d into roughly 2·b^(d/2)?
              </div>
            </section>

            {/* ---------------------------------------------- Q4 */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Cycle Detection</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                &quot;Does following the edges ever bring me back?&quot; The
                answer needs two genuinely different rules. Undirected: an
                already-visited neighbour is a cycle <em>unless</em> it is the
                vertex you came from. Directed: an already-visited vertex is
                fine — only one that is still on the current path counts.
              </p>
              <div className="example">
                Undirected A-B, B-C, C-D, D-B, D-E → cycle B–C–D–B · Directed
                A&gt;B, B&gt;C, C&gt;D, D&gt;B, A&gt;E → cycle B→C→D→B
              </div>

              <GraphVisualizer
                title="Undirected: visited + parent"
                approaches={{ undirected: cycleDetectionApproaches.undirected }}
                defaultInput="A-B, B-C, C-D, D-B, D-E"
              />

              <GraphVisualizer
                title="Directed: recursion stack"
                approaches={{ directed: cycleDetectionApproaches.directed }}
                defaultInput="A>B, B>C, C>D, D>B, A>E"
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q4-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q4-brute"
                  >
                    Undirected
                  </button>
                  <button className="tab-btn optimal" data-target="q4-opt">
                    Directed
                  </button>
                </div>
                <div className="approach-panel active" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — skipping the
                    parent is mandatory, because every undirected edge exists in
                    both adjacency lists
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — a vertex
                    reachable by two different paths is legal, so only an edge
                    into the <em>active</em> path is a cycle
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
                <strong>One step further:</strong> In the directed version,
                resetting <code>onStack[u]</code> on the way out is the whole
                trick. Build a 4-vertex DAG that is wrongly reported as cyclic
                if you forget that line.
              </div>
            </section>

            {/* ---------------------------------------------- Q5 */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Topological Sort</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Order the vertices of a DAG so every edge points forwards —
                tasks before the tasks that depend on them. The obvious version
                recomputes every indegree each round; Kahn&apos;s algorithm
                counts them once and then only adjusts the neighbours of the
                vertex it just removed.
              </p>
              <div className="example">
                Input: A&gt;C, B&gt;C, C&gt;D, C&gt;E, D&gt;F, E&gt;F → [A, B,
                C, D, E, F] — A and B are interchangeable, which is why a
                topological order is not unique
              </div>

              <GraphVisualizer
                title="Topological Sort"
                approaches={topoSortApproaches}
                defaultInput={DEFAULT_DAG}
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
                    Time: <b>O(V² + V·E)</b> · Space: <b>O(V)</b> — a full
                    indegree rebuild per output vertex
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — one pass to
                    count, one decrement per edge, and cycle detection comes
                    free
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
                <strong>One step further:</strong> Swap the queue for a
                min-heap. You now get the lexicographically smallest valid
                order. What does that cost, and why can you not get the same
                result by sorting the output afterwards?
              </div>
            </section>

            {/* ---------------------------------------------- Q6 */}
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Number of Connected Components</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Count the separate islands. The brute force asks &quot;can u
                reach v?&quot; for every pair and runs a fresh search each time.
                The optimal version notices that one flood fill permanently
                claims an entire component, so a single sweep of the vertex list
                is enough.
              </p>
              <div className="example">
                Input: A-B, B-C, D-E, F → 3 components: &#123;A, B, C&#125;,
                &#123;D, E&#125; and the isolated &#123;F&#125;
              </div>

              <GraphVisualizer
                title="Connected Components"
                approaches={connectedComponentsApproaches}
                defaultInput={DEFAULT_COMPONENTS}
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
                    Time: <b>O(V² · (V + E))</b> · Space: <b>O(V)</b> — a
                    complete search per pair of vertices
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — every vertex
                    and every edge is touched exactly once, regardless of the
                    number of components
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
                <strong>One step further:</strong> Edges now arrive one at a
                time and you must report the component count after each one.
                Flood fill would restart every time — which structure gives you
                the answer in near-constant time per edge, and why?
              </div>
            </section>

            {/* ---------------------------------------------- Q7 */}
            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Shortest Path with Weights</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Weights break BFS. BFS minimises the number of edges, which has
                nothing to do with total cost — it will happily pick a single
                edge of weight 10 over two edges of weight 2. Dijkstra fixes it
                by always expanding the cheapest unsettled vertex instead of the
                nearest one.
              </p>
              <div className="example">
                Input: A-B:4, A-C:2, B-C:5, B-D:10, C-E:3, E-D:4, D-F:11 · A → D
                → BFS says A→B→D (2 hops, cost 14); Dijkstra says A→C→E→D (3
                hops, cost 9)
              </div>

              <GraphVisualizer
                title="Dijkstra vs BFS"
                approaches={dijkstraApproaches}
                defaultInput={DEFAULT_WEIGHTED}
                targetFields={[
                  { label: "Start", defaultValue: "A" },
                  { label: "Goal", defaultValue: "D" },
                ]}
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
                    Time: <b>O(V + E)</b> · Space: <b>O(V)</b> — fast, and
                    answers the wrong question on a weighted graph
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
                    Time: <b>O(E log V)</b> with a binary heap · Space:{" "}
                    <b>O(V)</b> — needs non-negative weights, which is what
                    makes a settled distance final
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
                <strong>One step further:</strong> Dijkstra&apos;s proof rests
                on &quot;no later path can be cheaper&quot;. Construct a
                3-vertex graph with one negative edge where it returns the wrong
                answer, then name the algorithm you would reach for instead.
              </div>
            </section>

            {/* ---------------------------------------------- Q8 */}
            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Number of Islands (LeetCode 200)</h2>
                <span className="level-badge medium">LeetCode · Medium</span>
              </div>
              <p className="prompt">
                Given an <code>m × n</code> 2D binary grid where{" "}
                <code>&apos;1&apos;</code> represents land and{" "}
                <code>&apos;0&apos;</code> represents water, count how many
                distinct islands exist. An island is formed by connecting
                adjacent lands horizontally or vertically (4-directionally) —
                diagonal cells never connect.
              </p>
              <div className="example">
                Input: grid = 4×5
                [[&quot;1&quot;,&quot;1&quot;,&quot;0&quot;,&quot;0&quot;,&quot;0&quot;],
                [&quot;1&quot;,&quot;1&quot;,&quot;0&quot;,&quot;0&quot;,&quot;0&quot;],
                [&quot;0&quot;,&quot;0&quot;,&quot;1&quot;,&quot;0&quot;,&quot;0&quot;],
                [&quot;0&quot;,&quot;0&quot;,&quot;0&quot;,&quot;1&quot;,&quot;1&quot;]]
                → Output: 3 islands
              </div>

              <NumberOfIslandsVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q8-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q8-brute"
                  >
                    Read-Only Visited Matrix
                  </button>
                  <button className="tab-btn optimal" data-target="q8-opt">
                    Optimal · In-Place Flood-Sink DFS
                  </button>
                </div>
                <div className="approach-panel active" id="q8-brute">
                  <div className="complexity">
                    Time: <b>O(M × N)</b> · Space: <b>O(M × N)</b> — keeps the
                    input grid unmodified by allocating a separate boolean
                    visited matrix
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
                    Time: <b>O(M × N)</b> · Space: <b>O(M × N)</b> worst-case
                    recursion stack (zero extra visited array allocation — sinks
                    land in-place)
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
                <strong>One step further:</strong> What happens if a{" "}
                <code>300 × 300</code> grid is a single winding land snake
                covering <code>90,000</code> cells? Recursive DFS can overflow
                the call stack (<code>RecursionError</code>). Rewrite the flood
                fill with an explicit BFS <code>deque</code> (and notice the
                difference in peak memory: BFS holds only the perimeter wave,
                roughly <code>min(M, N)</code>, rather than <code>M × N</code>).
              </div>
            </section>

            {/* ---------------------------------------------- Q9 */}
            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
                <h2>Rotten Oranges</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                A warehouse floor is an m × n grid: 0 is an empty cell, 1 is a
                fresh orange and 2 is a rotten one. Every minute, each fresh
                orange that is 4-directionally adjacent to a rotten orange
                becomes rotten. Return the minimum minutes until no fresh orange
                remains, or -1 if some orange can never rot.
              </p>
              <p className="prompt">
                <b>Core logic:</b> this is a multi-source BFS. Seed the queue
                with every rotten cell at time 0, then expand one full queue
                layer per minute: each layer rots every fresh neighbour it can
                reach. The number of layers that actually rotted something is
                the answer. If any cell is still fresh afterwards, it was
                unreachable, so return -1.
              </p>
              <div className="example">
                Input: mat = [[2,1,0,2,1],[1,0,1,2,1],[1,0,0,2,1]] → Output: 2
                (all fresh oranges rot in two waves)
              </div>

              <RottenOrangesVisualizer />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q9-approach">
                  <button
                    className="tab-btn optimal active"
                    data-target="q9-opt"
                  >
                    Optimal · Multi-Source BFS
                  </button>
                  <button className="tab-btn brute" data-target="q9-brute">
                    Brute Force · Minute Scan
                  </button>
                </div>
                <div className="approach-panel" id="q9-brute">
                  <div className="complexity">
                    Time: <b>O((n·m)²)</b> worst case · Space: <b>O(n·m)</b> —
                    each minute rescans the whole grid and copies it, and a long
                    chain can need O(n·m) minutes
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q9bruteJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q9brutePY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel active" id="q9-opt">
                  <div className="complexity">
                    Time: <b>O(n·m)</b> · Space: <b>O(n·m)</b> — every cell
                    enters the queue at most once, and each BFS level is exactly
                    one minute
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{q9optJAVA}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{q9optPY}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> The BFS increments the minute
                counter only when a layer actually rots something. Why is that
                condition needed, and what would the answer be for [[2,2,1]] if
                you incremented for every layer instead? Then try [[1]] and
                explain why the final fresh-cell check is unavoidable.
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
