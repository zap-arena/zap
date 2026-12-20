import type React from "react";
import CodeColumn from "../../components/guide/CodeColumn";
import TreeTypesGallery from "../../components/guide/TreeTypesGallery";
import TreeVisualizer from "../../components/guide/TreeVisualizer";
import {
  balancedTreeApproaches,
  buildTreeApproaches,
  countAllNodesApproaches,
  countLeafNodesApproaches,
  countNonLeafNodesApproaches,
  dfsOrderApproaches,
  diameterApproaches,
  lcaApproaches,
  leftSubtreeCountApproaches,
  levelOrderApproaches,
  maxDepthApproaches,
  maxValueApproaches,
  minDepthApproaches,
  mirrorTreeApproaches,
  pathSumApproaches,
  rightSubtreeCountApproaches,
  sameTreeApproaches,
  searchValueApproaches,
  sumAllNodesApproaches,
  sumOfLeftLeavesApproaches,
  symmetricTreeApproaches,
  validateBstApproaches,
} from "../../components/guide/treeVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1bruteJava, q1brutePython, q1optJava, q1optPython, q2iterJava, q2iterPython, q2recJava, q2recPython, q3preJava, q3prePython, q3inJava, q3inPython, q3postJava, q3postPython, q4bruteJava, q4brutePython, q4optJava, q4optPython, q5recJava, q5recPython, q5iterJava, q5iterPython, q6recJava, q6recPython, q6iterJava, q6iterPython, q7recJava, q7recPython, q7iterJava, q7iterPython, q8recJava, q8recPython, q8iterJava, q8iterPython, q9recJava, q9recPython, q9iterJava, q9iterPython, q10recJava, q10recPython, q10iterJava, q10iterPython, q11recJava, q11recPython, q11iterJava, q11iterPython, q12recJava, q12recPython, q12iterJava, q12iterPython, q13recJava, q13recPython, q13iterJava, q13iterPython, q14recJava, q14recPython, q14iterJava, q14iterPython, q15recJava, q15recPython, q15iterJava, q15iterPython, q16recJava, q16recPython, q16iterJava, q16iterPython, q17recJava, q17recPython, q17iterJava, q17iterPython, q18recJava, q18recPython, q18iterJava, q18iterPython, q19recJava, q19recPython, q19iterJava, q19iterPython, q20recJava, q20recPython, q20iterJava, q20iterPython, q21recJava, q21recPython, q21iterJava, q21iterPython, q22recJava, q22recPython, q22iterJava, q22iterPython, q23recJava, q23recPython, q23iterJava, q23iterPython, q24recJava, q24recPython, q24iterJava, q24iterPython, q25recJava, q25recPython, q25iterJava, q25iterPython, q26recJava, q26recPython, q26iterJava, q26iterPython } from "../../data/treeDsaCode";

export default function TreeDsaGuidePage() {
  useGuideLogic();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <div className="sidebar-title">Trees</div>
          <div className="side-group">
            <div className="side-group-label">Foundations</div>
            <a className="side-link" href="#q1">
              01 · Types of Trees
            </a>
            <a className="side-link" href="#q2">
              02 · Build Tree from Array
            </a>
            <a className="side-link" href="#q3">
              03 · Depth First Search (DFS)
            </a>
            <a className="side-link" href="#q4">
              04 · Breadth First Search (BFS)
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Scenario Problems</div>
            <a className="side-link" href="#q5">
              05 · Max Depth of Binary Tree
            </a>
            <a className="side-link" href="#q6">
              06 · Same Tree
            </a>
            <a className="side-link" href="#q7">
              07 · Invert Binary Tree
            </a>
            <a className="side-link" href="#q8">
              08 · Count Leaf Nodes
            </a>
            <a className="side-link" href="#q9">
              09 · Level Order Traversal
            </a>
            <a className="side-link" href="#q10">
              10 · Path Sum
            </a>
            <a className="side-link" href="#q11">
              11 · Symmetric Tree
            </a>
            <a className="side-link" href="#q12">
              12 · Balanced Binary Tree
            </a>
            <a className="side-link" href="#q13">
              13 · Diameter of Binary Tree
            </a>
            <a className="side-link" href="#q14">
              14 · Validate BST
            </a>
            <a className="side-link" href="#q15">
              15 · Lowest Common Ancestor (BST)
            </a>
            <a className="side-link" href="#q16">
              16 · Sum of Left Leaves
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Easy Story Problems</div>
            <a className="side-link" href="#q17">
              17 · Hospital Employee Registry
            </a>
            <a className="side-link" href="#q18">
              18 · Employees Without Subordinates
            </a>
            <a className="side-link" href="#q19">
              19 · Department Manager Registry
            </a>
            <a className="side-link" href="#q20">
              20 · Hospital Reporting Levels
            </a>
            <a className="side-link" href="#q21">
              21 · Total Employee Salary
            </a>
            <a className="side-link" href="#q22">
              22 · Highest Paid Employee
            </a>
            <a className="side-link" href="#q23">
              23 · Employee ID Verification
            </a>
            <a className="side-link" href="#q24">
              24 · Left Department Employee Count
            </a>
            <a className="side-link" href="#q25">
              25 · Right Department Employee Count
            </a>
            <a className="side-link" href="#q26">
              26 · Organizational Structure Reversal
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Trees</span>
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
              <h1>Binary Trees, basic to medium</h1>
              <p>
                Start with the shapes a tree can take, then learn the only two
                ways to walk one: depth first with a stack (explicit or the call
                stack) and breadth first with a queue. Every problem after that
                is a variation on those two walks — each brute-force version
                here re-walks a tree it has already seen, while each optimal
                version carries just enough state down the edges to finish in a
                single pass.
              </p>
              <p>
                Each visualiser takes a level-order list where <code>null</code>{" "}
                marks a missing child — the same format LeetCode uses — so you
                can paste your own tree and watch the two approaches diverge.
              </p>
              <p>
                Ready for interview practice? Open the{" "}
                <a
                  href="/curriculum/dsa/trees-medium"
                  style={{ color: "hsl(var(--primary))", fontWeight: 700 }}
                >
                  Trees - Medium Level Course Index
                </a>{" "}
                — Sum of Root To Leaf Binary Numbers, Balanced Binary Tree,
                House Robber III, Longest Univalue Path, Path Sum III, All Nodes
                Distance K in Binary Tree and Longest ZigZag Path in a Binary
                Tree, with step-by-step visualisers and Java/Python solutions.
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
                  Brute force (re-traverses / stores paths)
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
                  Optimal (single pass, bounded memory)
                </span>
              </div>
            </div>

            {/* ---------------------------------------------- Q1: Types of Trees */}
            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Types of Trees</h2>
                <span className="level-badge basic">Reference</span>
              </div>
              <p className="prompt">
                Before any algorithm, know what shape you are standing on. Every
                complexity claim in this course depends on it: the same BST
                lookup is O(log n) on a balanced tree and O(n) on a skewed one,
                and the array-backed heap trick only works because the tree is
                complete.
              </p>

              <TreeTypesGallery />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q1-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q1-brute"
                  >
                    Shape → Cost
                  </button>
                  <button className="tab-btn optimal" data-target="q1-opt">
                    Node Definitions
                  </button>
                </div>
                <div className="approach-panel active" id="q1-brute">
                  <div className="complexity">
                    Height <b>h</b> is the only thing that matters: a balanced
                    tree gives <b>h ≈ log n</b>, a skewed tree gives{" "}
                    <b>h = n</b>
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q1bruteJava} />
                    <CodeColumn lang="py" code={q1brutePython} />
                  </div>
                </div>
                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Binary nodes hold two fields; an N-ary node holds a list —
                    DFS and BFS are otherwise identical
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q1optJava} />
                    <CodeColumn lang="py" code={q1optPython} />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Insert 1, 2, 3, 4, 5 into an
                empty BST in that order. What shape do you get, and what does a
                lookup for 5 now cost? Which single property of the input caused
                it?
              </div>
            </section>

            {/* ---------------------------------------------- Q2: Build Tree from Array */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Build Tree from Array</h2>
                <span className="level-badge basic">Foundations</span>
              </div>
              <p className="prompt">
                Given a level-order array where <code>null</code> (or{" "}
                <code>None</code>) marks a missing child, construct the binary
                tree and return its root node.
              </p>
              <div className="example">
                Input: data = [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] →
                root = Node(8)
              </div>

              <TreeVisualizer
                title="Build Tree from Array"
                approaches={buildTreeApproaches}
                defaultInput={[8, 3, 10, 1, 6, null, 14, null, null, 4, 7]}
              />

              <div className="approach-block" id="q2-iter" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Iterative (Queue)
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — pop each parent
                  from the queue and attach its next two array entries as left
                  and right children
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn lang="java" code={q2iterJava} />
                  <CodeColumn lang="py" code={q2iterPython} />
                </div>
              </div>

              <div className="approach-block" id="q2-rec" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Recursive (Complete-Tree Indexing)
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — works
                  when the array uses heap indices (<code>2*i + 1</code>,{" "}
                  <code>2*i + 2</code>)
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn lang="java" code={q2recJava} />
                  <CodeColumn lang="py" code={q2recPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q3: Depth First Search (DFS) */}
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>Depth First Search (DFS)</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Walk the whole tree by following one branch all the way down
                before backtracking. The traversal itself never changes — the
                only decision is <em>when</em> you record the node relative to
                its children, and that single choice gives you preorder, inorder
                and postorder.
              </p>
              <div className="example">
                Input: [8,3,10,1,6,null,14,null,null,4,7] → preorder [8, 3, 1,
                6, 4, 7, 10, 14] · inorder [1, 3, 4, 6, 7, 8, 10, 14] ·
                postorder [1, 4, 7, 6, 3, 14, 10, 8]
              </div>

              <TreeVisualizer
                title="Depth First Search"
                approaches={dfsOrderApproaches}
                defaultInput={[8, 3, 10, 1, 6, null, 14, null, null, 4, 7]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q3-approach">
                  <button className="tab-btn brute active" data-target="q3-pre">
                    Preorder
                  </button>
                  <button className="tab-btn optimal" data-target="q3-in">
                    Inorder
                  </button>
                  <button className="tab-btn optimal" data-target="q3-post">
                    Postorder
                  </button>
                </div>
                <div className="approach-panel active" id="q3-pre">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded on
                    arrival, so the output always starts at the root
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q3preJava} />
                    <CodeColumn lang="py" code={q3prePython} />
                  </div>
                </div>
                <div className="approach-panel" id="q3-in">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded
                    between the two subtrees, which sorts a BST
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q3inJava} />
                    <CodeColumn lang="py" code={q3inPython} />
                  </div>
                </div>
                <div className="approach-panel" id="q3-post">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded
                    last, so children are always finished first
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q3postJava} />
                    <CodeColumn lang="py" code={q3postPython} />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Reverse the preorder
                iterative loop (push left first, then right) and reverse the
                final list. Which of the three orders did you just build, and
                why does that trick work?
              </div>
            </section>

            {/* ---------------------------------------------- Q4: Breadth First Search (BFS) */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Breadth First Search (BFS)</h2>
                <span className="level-badge basic">Basic</span>
              </div>
              <p className="prompt">
                Walk the tree one level at a time with a queue instead of a
                stack. Because a level is fully drained before the next one
                starts, the first node of a kind that BFS meets is always the
                shallowest one — which is exactly what <em>minimum depth</em>{" "}
                needs. Return the number of nodes on the shortest root-to-leaf
                path.
              </p>
              <div className="example">
                Input: [8,3,10,1,6,null,14,null,null,4,7] Output: 3 (8 → 3 → 1)
              </div>

              <TreeVisualizer
                title="Minimum Depth via BFS"
                approaches={minDepthApproaches}
                defaultInput={[8, 3, 10, 1, 6, null, 14, null, null, 4, 7]}
              />

              <div className="tabs-wrapper">
                <div className="approach-tabs" data-tabgroup="q4-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q4-brute"
                  >
                    DFS
                  </button>
                  <button className="tab-btn optimal" data-target="q4-opt">
                    BFS
                  </button>
                </div>
                <div className="approach-panel active" id="q4-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> always · Space: <b>O(h)</b> — DFS has to
                    finish every branch before it can compare them, so it can
                    never stop early
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q4bruteJava} />
                    <CodeColumn lang="py" code={q4brutePython} />
                  </div>
                </div>
                <div className="approach-panel" id="q4-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> worst case, far less in practice · Space:{" "}
                    <b>O(w)</b> — the first leaf dequeued is provably the
                    shallowest, so BFS returns on the spot
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q4optJava} />
                    <CodeColumn lang="py" code={q4optPython} />
                  </div>
                </div>
              </div>
              <div className="twist">
                <strong>One step further:</strong> Swap the queue for a stack in
                the BFS version and nothing crashes — but the early return
                becomes wrong. Why does the FIFO order, and only the FIFO order,
                make "first leaf found" mean "shallowest leaf"?
              </div>
            </section>

            {/* ---------------------------------------------- Q5: Max Depth of Binary Tree */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Max Depth of Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                An org chart has a CEO at the root. Find the <b>longest reporting chain</b> (maximum depth) from the CEO down to any employee.
              </p>
              <div className="example">
                Input: root = [3, 9, 20, null, null, 15, 7] Output: 3
              </div>
              <TreeVisualizer
                title="Max Depth of Binary Tree"
                approaches={maxDepthApproaches}
                defaultInput={[3, 9, 20, null, null, 15, 7]}
              />
                            <div className="approach-block" id="q5-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q5recJava} />
                <CodeColumn lang="py" code={q5recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q5-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count levels with BFS
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q5iterJava} />
                    <CodeColumn lang="py" code={q5iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q6: Same Tree */}
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>Same Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Two config trees come from different environments. Check whether they are <b>identical in structure and values</b>.
              </p>
              <div className="example">
                Input: p = [1, 2, 3], q = [1, 2, 3] Output: true
              </div>
              <TreeVisualizer
                title="Same Tree"
                approaches={sameTreeApproaches}
                defaultInput={[1, 2, 3]}
              />
                            <div className="approach-block" id="q6-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q6recJava} />
                <CodeColumn lang="py" code={q6recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q6-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — compare pairs iteratively
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q6iterJava} />
                    <CodeColumn lang="py" code={q6iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q7: Invert Binary Tree */}
            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Invert Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A UI layout needs a mirrored RTL version. <b>Swap left and right children</b> at every node in the tree.
              </p>
              <div className="example">
                Input: root = [4, 2, 7, 1, 3, 6, 9] Output: [4, 7, 2, 9, 6, 3, 1]
              </div>
              <TreeVisualizer
                title="Invert Binary Tree"
                approaches={mirrorTreeApproaches}
                defaultInput={[4, 2, 7, 1, 3, 6, 9]}
              />
                            <div className="approach-block" id="q7-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q7recJava} />
                <CodeColumn lang="py" code={q7recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q7-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — swap children level by level
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q7iterJava} />
                    <CodeColumn lang="py" code={q7iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q8: Count Leaf Nodes */}
            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
                <h2>Count Leaf Nodes</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A product category tree. How many <b>leaf categories</b> have no subcategories?
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 3
              </div>
              <TreeVisualizer
                title="Count Leaf Nodes"
                approaches={countLeafNodesApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q8-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q8recJava} />
                <CodeColumn lang="py" code={q8recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q8-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count nodes with no children
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q8iterJava} />
                    <CodeColumn lang="py" code={q8iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q9: Level Order Traversal */}
            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
                <h2>Level Order Traversal</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                A DOM tree. Print the nodes <b>level by level</b>, as a browser would render layers.
              </p>
              <div className="example">
                Input: root = [3, 9, 20, null, null, 15, 7] Output: [[3], [9, 20], [15, 7]]
              </div>
              <TreeVisualizer
                title="Level Order Traversal"
                approaches={levelOrderApproaches}
                defaultInput={[3, 9, 20, null, null, 15, 7]}
              />
                            <div className="approach-block" id="q9-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — collect nodes by passing depth level
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q9recJava} />
                    <CodeColumn lang="py" code={q9recPython} />
                  </div>
                
              </div>

              <div className="approach-block" id="q9-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q9iterJava} />
                <CodeColumn lang="py" code={q9iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q10: Path Sum */}
            <section className="question" id="q10">
              <div className="q-head">
                <span className="q-index">10</span>
                <h2>Path Sum</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A file system tree stores size at each node. Does any <b>root-to-leaf path</b> total exactly the target size?
              </p>
              <div className="example">
                Input: root = [5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], targetSum = 22 Output: true
              </div>
              <TreeVisualizer
                title="Path Sum"
                approaches={pathSumApproaches}
                defaultInput={[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]}
                targetFields={[{ label: "targetSum", defaultValue: 22 }]}
              />
                            <div className="approach-block" id="q10-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q10recJava} />
                <CodeColumn lang="py" code={q10recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q10-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> stack — track remaining sum
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q10iterJava} />
                    <CodeColumn lang="py" code={q10iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q11: Symmetric Tree */}
            <section className="question" id="q11">
              <div className="q-head">
                <span className="q-index">11</span>
                <h2>Symmetric Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A menu layout must be visually symmetric. Verify it <b>mirrors around the center</b>.
              </p>
              <div className="example">
                Input: root = [1, 2, 2, 3, 4, 4, 3] Output: true
              </div>
              <TreeVisualizer
                title="Symmetric Tree"
                approaches={symmetricTreeApproaches}
                defaultInput={[1, 2, 2, 3, 4, 4, 3]}
              />
                            <div className="approach-block" id="q11-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q11recJava} />
                <CodeColumn lang="py" code={q11recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q11-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — compare mirror pairs
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q11iterJava} />
                    <CodeColumn lang="py" code={q11iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q12: Balanced Binary Tree */}
            <section className="question" id="q12">
              <div className="q-head">
                <span className="q-index">12</span>
                <h2>Balanced Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A search index. Check that <b>left and right heights differ by at most 1</b> at every node.
              </p>
              <div className="example">
                Input: root = [3, 9, 20, null, null, 15, 7] Output: true
              </div>
              <TreeVisualizer
                title="Balanced Binary Tree"
                approaches={balancedTreeApproaches}
                defaultInput={[3, 9, 20, null, null, 15, 7]}
              />
                            <div className="approach-block" id="q12-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q12recJava} />
                <CodeColumn lang="py" code={q12recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q12-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> stack + map — postorder height check
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q12iterJava} />
                    <CodeColumn lang="py" code={q12iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q13: Diameter of Binary Tree */}
            <section className="question" id="q13">
              <div className="q-head">
                <span className="q-index">13</span>
                <h2>Diameter of Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A network topology. Find the <b>longest path (in edges) between any two nodes</b>.
              </p>
              <div className="example">
                Input: root = [1, 2, 3, 4, 5] Output: 3
              </div>
              <TreeVisualizer
                title="Diameter of Binary Tree"
                approaches={diameterApproaches}
                defaultInput={[1, 2, 3, 4, 5]}
              />
                            <div className="approach-block" id="q13-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q13recJava} />
                <CodeColumn lang="py" code={q13recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q13-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> stack + map — postorder height calculation
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q13iterJava} />
                    <CodeColumn lang="py" code={q13iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q14: Validate BST */}
            <section className="question" id="q14">
              <div className="q-head">
                <span className="q-index">14</span>
                <h2>Validate BST</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                A price-range index must obey the BST rule. Check that <b>every node falls within its valid (min, max) bounds</b>.
              </p>
              <div className="example">
                Input: root = [8, 3, 10, 1, 6, null, 14] Output: true
              </div>
              <TreeVisualizer
                title="Validate BST"
                approaches={validateBstApproaches}
                defaultInput={[8, 3, 10, 1, 6, null, 14]}
              />
                            <div className="approach-block" id="q14-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q14recJava} />
                <CodeColumn lang="py" code={q14recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q14-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> stack — inorder traversal must be strictly increasing
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q14iterJava} />
                    <CodeColumn lang="py" code={q14iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q15: Lowest Common Ancestor (BST) */}
            <section className="question" id="q15">
              <div className="q-head">
                <span className="q-index">15</span>
                <h2>Lowest Common Ancestor (BST)</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                Two employees in a BST hierarchy. Find their <b>closest common manager</b>.
              </p>
              <div className="example">
                Input: root = [6, 2, 8, 0, 4, 7, 9], p = 2, q = 8 Output: 6
              </div>
              <TreeVisualizer
                title="Lowest Common Ancestor (BST)"
                approaches={lcaApproaches}
                defaultInput={[6, 2, 8, 0, 4, 7, 9]}
                targetFields={[
                  { label: "p", defaultValue: 2 },
                  { label: "q", defaultValue: 8 },
                ]}
              />
                            <div className="approach-block" id="q15-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(h)</b> · Space: <b>O(h)</b> recursion stack — step left or right using BST order
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q15recJava} />
                    <CodeColumn lang="py" code={q15recPython} />
                  </div>
                
              </div>

              <div className="approach-block" id="q15-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(h)</b> · Space: <b>O(1)</b> iterative
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q15iterJava} />
                <CodeColumn lang="py" code={q15iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q16: Sum of Left Leaves */}
            <section className="question" id="q16">
              <div className="q-head">
                <span className="q-index">16</span>
                <h2>Sum of Left Leaves</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A directory tree. Sum the values of <b>leaf files that are left children</b>.
              </p>
              <div className="example">
                Input: root = [3, 9, 20, null, null, 15, 7] Output: 24 (9 + 15)
              </div>
              <TreeVisualizer
                title="Sum of Left Leaves"
                approaches={sumOfLeftLeavesApproaches}
                defaultInput={[3, 9, 20, null, null, 15, 7]}
              />
                            <div className="approach-block" id="q16-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q16recJava} />
                <CodeColumn lang="py" code={q16recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q16-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — track whether each node is a left child
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q16iterJava} />
                    <CodeColumn lang="py" code={q16iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Easy Story Problems Subsection (Q17 - Q26) */}
            {/* ---------------------------------------------- Q17: Hospital Employee Registry */}
            <section className="question" id="q17">
              <div className="q-head">
                <span className="q-index">17</span>
                <h2>Hospital Employee Registry</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                A hospital stores its staff hierarchy as a binary tree where each
                node is an employee. Count the <b>total number of employees</b>{" "}
                (all nodes) in the registry.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 5
              </div>
              <TreeVisualizer
                title="Hospital Employee Registry"
                approaches={countAllNodesApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q17-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q17recJava} />
                <CodeColumn lang="py" code={q17recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q17-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count nodes with BFS
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q17iterJava} />
                    <CodeColumn lang="py" code={q17iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q18: Employees Without Subordinates */}
            <section className="question" id="q18">
              <div className="q-head">
                <span className="q-index">18</span>
                <h2>Employees Without Subordinates</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                In the company tree, employees who do not manage anyone have no
                left or right child. Count how many{" "}
                <b>employees have no subordinates</b> (leaf nodes).
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 3 (nodes 2, 7, 15)
              </div>
              <TreeVisualizer
                title="Employees Without Subordinates"
                approaches={countLeafNodesApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q18-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q18recJava} />
                <CodeColumn lang="py" code={q18recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q18-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count nodes with no children
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q18iterJava} />
                    <CodeColumn lang="py" code={q18iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q19: Department Manager Registry */}
            <section className="question" id="q19">
              <div className="q-head">
                <span className="q-index">19</span>
                <h2>Department Manager Registry</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Every employee who has at least one direct report is a
                department manager. Count all <b>non-leaf nodes</b> in the
                hierarchy tree.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 2 (nodes 10, 5)
              </div>
              <TreeVisualizer
                title="Department Manager Registry"
                approaches={countNonLeafNodesApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q19-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q19recJava} />
                <CodeColumn lang="py" code={q19recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q19-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count nodes with at least one child
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q19iterJava} />
                    <CodeColumn lang="py" code={q19iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q20: Hospital Reporting Levels */}
            <section className="question" id="q20">
              <div className="q-head">
                <span className="q-index">20</span>
                <h2>Hospital Reporting Levels</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Find the <b>maximum number of reporting levels</b> (maximum
                height) from the hospital director at the root down to the
                furthest staff member.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 3
              </div>
              <TreeVisualizer
                title="Hospital Reporting Levels"
                approaches={maxDepthApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q20-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q20recJava} />
                <CodeColumn lang="py" code={q20recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q20-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — count levels with BFS
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q20iterJava} />
                    <CodeColumn lang="py" code={q20iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q21: Total Employee Salary */}
            <section className="question" id="q21">
              <div className="q-head">
                <span className="q-index">21</span>
                <h2>Total Employee Salary</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Each node stores an employee's salary. Compute the{" "}
                <b>total salary budget</b> by summing all node values in the
                tree.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 39
              </div>
              <TreeVisualizer
                title="Total Employee Salary"
                approaches={sumAllNodesApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q21-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q21recJava} />
                <CodeColumn lang="py" code={q21recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q21-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — sum values level by level
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q21iterJava} />
                    <CodeColumn lang="py" code={q21iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q22: Highest Paid Employee */}
            <section className="question" id="q22">
              <div className="q-head">
                <span className="q-index">22</span>
                <h2>Highest Paid Employee</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Each node's value represents an employee's salary. Find the{" "}
                <b>maximum salary</b> (maximum value) anywhere in the tree.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 15
              </div>
              <TreeVisualizer
                title="Highest Paid Employee"
                approaches={maxValueApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q22-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q22recJava} />
                <CodeColumn lang="py" code={q22recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q22-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — track maximum across BFS
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q22iterJava} />
                    <CodeColumn lang="py" code={q22iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q23: Employee ID Verification */}
            <section className="question" id="q23">
              <div className="q-head">
                <span className="q-index">23</span>
                <h2>Employee ID Verification</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Given a target employee ID, check whether that{" "}
                <b>ID exists</b> anywhere in the binary tree. Return{" "}
                <code>true</code> if found, otherwise <code>false</code>.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7], target = 7 Output: true
              </div>
              <TreeVisualizer
                title="Employee ID Verification"
                approaches={searchValueApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
                targetFields={[{ label: "target", defaultValue: 7 }]}
              />
                            <div className="approach-block" id="q23-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q23recJava} />
                <CodeColumn lang="py" code={q23recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q23-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — scan nodes with BFS
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q23iterJava} />
                    <CodeColumn lang="py" code={q23iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q24: Left Department Employee Count */}
            <section className="question" id="q24">
              <div className="q-head">
                <span className="q-index">24</span>
                <h2>Left Department Employee Count</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                The root's left child leads the Left Department. Count all{" "}
                <b>employees in the left subtree</b> of the root.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 3 (nodes 5, 2, 7)
              </div>
              <TreeVisualizer
                title="Left Department Employee Count"
                approaches={leftSubtreeCountApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q24-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q24recJava} />
                <CodeColumn lang="py" code={q24recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q24-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — BFS starting from root.left
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q24iterJava} />
                    <CodeColumn lang="py" code={q24iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q25: Right Department Employee Count */}
            <section className="question" id="q25">
              <div className="q-head">
                <span className="q-index">25</span>
                <h2>Right Department Employee Count</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                The root's right child leads the Right Department. Count all{" "}
                <b>employees in the right subtree</b> of the root.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: 1 (node 15)
              </div>
              <TreeVisualizer
                title="Right Department Employee Count"
                approaches={rightSubtreeCountApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q25-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q25recJava} />
                <CodeColumn lang="py" code={q25recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q25-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — BFS starting from root.right
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q25iterJava} />
                    <CodeColumn lang="py" code={q25iterPython} />
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q26: Organizational Structure Reversal */}
            <section className="question" id="q26">
              <div className="q-head">
                <span className="q-index">26</span>
                <h2>Organizational Structure Reversal</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                Swap the left and right teams at every level to{" "}
                <b>mirror (invert) the binary tree</b>.
              </p>
              <div className="example">
                Input: root = [10, 5, 15, 2, 7] Output: [10, 15, 5, null, null, 7, 2]
              </div>
              <TreeVisualizer
                title="Organizational Structure Reversal"
                approaches={mirrorTreeApproaches}
                defaultInput={[10, 5, 15, 2, 7]}
              />
                            <div className="approach-block" id="q26-rec" style={{ marginTop: 18 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 1 · Recursive
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
                  </div>
<div className="lang-wrapper code-split">
                <CodeColumn lang="java" code={q26recJava} />
                <CodeColumn lang="py" code={q26recPython} />
              </div>
                
              </div>

              <div className="approach-block" id="q26-iter" style={{ marginTop: 22 }}>
                <div className="code-label" style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}>
                  Approach 2 · Iterative
                </div>
                <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(n)</b> queue — swap children level by level
                  </div>
                  <div className="lang-wrapper code-split">
                    <CodeColumn lang="java" code={q26iterJava} />
                    <CodeColumn lang="py" code={q26iterPython} />
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
