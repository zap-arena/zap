import CodeColumn from "../../components/guide/CodeColumn";
import TreeVisualizer from "../../components/guide/TreeVisualizer";
import {
  balancedMediumApproaches,
  distanceKApproaches,
  houseRobberApproaches,
  longestUnivaluePathApproaches,
  longestZigZagApproaches,
  pathSumIIIAproaches,
  sumRootToLeafApproaches,
} from "../../components/guide/treeMediumVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

import { q1recJava, q1recPython, q1iterJava, q1iterPython, q2naiveJava, q2naivePython, q2optJava, q2optPython, q3recJava, q3recPython, q3iterJava, q3iterPython, q4recJava, q4recPython, q4iterJava, q4iterPython, q5recJava, q5recPython, q5iterJava, q5iterPython, q6dfsJava, q6dfsPython, q6bfsJava, q6bfsPython, q7topdownJava, q7topdownPython, q7bottomupJava, q7bottomupPython } from "../../data/treeMediumCode";

export default function TreeMediumDsaGuidePage() {
  useGuideLogic();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
          <a
            className="side-link side-link-overview"
            href="/curriculum/dsa/trees-medium"
          >
            ← Course index
          </a>
          <div className="sidebar-title">Trees - Medium Level</div>
          <div className="side-group">
            <div className="side-group-label">LeetCode Problem Set</div>
            <a className="side-link" href="#q1">
              01 · Sum of Root To Leaf Binary Numbers
            </a>
            <a className="side-link" href="#q2">
              02 · Balanced Binary Tree
            </a>
            <a className="side-link" href="#q3">
              03 · House Robber III
            </a>
            <a className="side-link" href="#q4">
              04 · Longest Univalue Path
            </a>
            <a className="side-link" href="#q5">
              05 · Path Sum III
            </a>
            <a className="side-link" href="#q6">
              06 · All Nodes Distance K in Binary Tree
            </a>
            <a className="side-link" href="#q7">
              07 · Longest ZigZag Path in a Binary Tree
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <a className="guide-crumb" href="/curriculum/dsa/trees-medium">
                ← Course index
              </a>
              <span className="mark">Trees - Medium Level</span>
              <span className="sub">LeetCode practice · Java &amp; Python</span>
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
            {/* ---------------------------------------------- Q1: Sum of Root To Leaf Binary Numbers */}
            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>Sum of Root To Leaf Binary Numbers</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Sum of Root To Leaf Binary Numbers.</b> Every node stores a
                bit, <code>0</code> or <code>1</code>. Each root-to-leaf path
                spells a binary number from most significant bit to least
                significant bit. Return the sum of all those numbers.
              </p>
              <p className="prompt">
                <b>Core logic:</b> the binary prefix is the state passed down.
                At a leaf it becomes one complete number; the recursion returns
                the sum produced by both subtrees.
              </p>
              <div className="example">
                Input: root = [1,0,1,0,1,0,1] → Output: 22 (100₂ = 4, 101₂ = 5,
                110₂ = 6, 111₂ = 7)
              </div>

              <TreeVisualizer
                title="Sum of Root to Leaf Binary Numbers"
                approaches={sumRootToLeafApproaches}
                defaultInput={[1, 0, 1, 0, 1, 0, 1]}
              />

              <div
                className="approach-block"
                id="q1-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Top-Down DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — carry
                  the current binary prefix down each path
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q1recJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q1recPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q1-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Stack
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> — each stack entry
                  carries both the node and its accumulated binary prefix
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q1iterJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q1iterPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Instead of carrying{" "}
                <code>value</code> down, return{" "}
                <code>(pathCount, pathSum)</code> up from each subtree. If the
                left side returns <code>(cL, sL)</code> and the right side{" "}
                <code>(cR, sR)</code>, what are the new count and sum after
                appending the parent's bit <code>b</code>?
              </div>
            </section>

            {/* ---------------------------------------------- Q2: Balanced Binary Tree */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Balanced Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Balanced Binary Tree.</b> A binary tree is height-balanced
                if, at every node, the heights of its left and right subtrees
                differ by at most 1. Determine whether the given tree is
                height-balanced.
              </p>
              <p className="prompt">
                <b>Core logic:</b> return the height of each subtree from a
                bottom-up check, and return <code>-1</code> as soon as any
                subtree is unbalanced. The recursive version uses the call
                stack; the iterative version simulates the same postorder with
                an explicit stack and a height map.
              </p>
              <div className="example">
                Input: root = [3,9,20,null,null,15,7] → Output: true
              </div>

              <TreeVisualizer
                title="Balanced Binary Tree"
                approaches={balancedMediumApproaches}
                defaultInput={[3, 9, 20, null, null, 15, 7]}
              />

              <div
                className="approach-block"
                id="q2-naive"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Height Check
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — each
                  node returns its height, or <code>-1</code> to signal an
                  imbalance early
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q2naiveJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q2naivePython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q2-opt"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Stack + Height Map
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — peek the top of an
                  explicit stack, descend until both children have heights, then
                  store the node's own height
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

              <div className="twist">
                <strong>One step further:</strong> Try{" "}
                <code>[1,2,2,3,3,null,null,4,4]</code> in the visualiser. Which
                node reports a height difference greater than 1, and why can the
                bottom-up method stop immediately there?
              </div>
            </section>

            {/* ---------------------------------------------- Q3: House Robber III */}
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
                <h2>House Robber III</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>House Robber III.</b> A neighborhood is laid out as a binary
                tree, and each node holds the money in that house. A robber
                cannot hit a house and its direct parent or child on the same
                night. What is the maximum amount they can steal?
              </p>
              <p className="prompt">
                <b>Core logic:</b> each node needs two answers — rob this node
                (then both children must be skipped), or skip this node (then
                each child contributes its better option). Postorder combines
                those two states.
              </p>
              <div className="example">
                Input: root = [3,2,3,null,3,null,1] → Output: 7 (rob 3 + 3 + 1)
              </div>

              <TreeVisualizer
                title="House Robber III"
                approaches={houseRobberApproaches}
                defaultInput={[3, 2, 3, null, 3, null, 1]}
              />

              <div
                className="approach-block"
                id="q3-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Tree DP
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — each
                  node returns two values: rob this node, or skip this node
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q3recJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q3recPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q3-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Postorder DP
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — build a postorder
                  sequence, then compute each node's pair bottom-up
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q3iterJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q3iterPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why must the DP return two
                numbers instead of one maximum? Give a parent a choice where
                returning only <code>best(child)</code> would lose information.
              </div>
            </section>

            {/* ---------------------------------------------- Q4: Longest Univalue Path */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Longest Univalue Path</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Longest Univalue Path.</b> Given the root of a binary tree,
                return the length of the longest path where every node on the
                path has the same value. This path may or may not pass through
                the root, and its length is the number of edges between the
                first and last node.
              </p>
              <p className="prompt">
                <b>Core logic:</b> each node returns the longest same-value arm
                going straight down from it. A path that bends at the current
                node is <code>leftArm + rightArm</code>, but only one of those
                arms can continue to the parent.
              </p>
              <div className="example">
                Input: root = [5,4,5,1,1,null,5] → Output: 2 (the chain 5 → 5 →
                5 on the right)
              </div>

              <TreeVisualizer
                title="Longest Univalue Path"
                approaches={longestUnivaluePathApproaches}
                defaultInput={[5, 4, 5, 1, 1, null, 5]}
              />

              <div
                className="approach-block"
                id="q4-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Postorder DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — every
                  node returns one arm, and the best bent path is recorded on
                  the way back up
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q4recJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q4recPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q4-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Postorder
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — build a postorder
                  list, then fill one arm length per node in a map
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q4iterJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q4iterPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why does <code>dfs</code>{" "}
                return <code>max(leftArm, rightArm)</code> instead of{" "}
                <code>leftArm + rightArm</code>? Draw the path a parent would
                create if it tried to use both arms at once.
              </div>
            </section>

            {/* ---------------------------------------------- Q5: Path Sum III */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Path Sum III</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Path Sum III.</b> Given the root of a binary tree and an
                integer <code>targetSum</code>, return the number of paths where
                the sum of the values along the path equals{" "}
                <code>targetSum</code>. The path does not need to start or end
                at the root or a leaf, but it must go downwards — travelling
                only from parent nodes to child nodes.
              </p>
              <p className="prompt">
                <b>Core logic:</b> keep prefix sums for the current root-to-node
                path. A downward path ending here sums to the target exactly
                when an earlier prefix equals{" "}
                <code>runningSum - targetSum</code>; remove the prefix again
                when backtracking.
              </p>
              <div className="example">
                Input: root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8 →
                Output: 3
              </div>

              <TreeVisualizer
                title="Path Sum III"
                approaches={pathSumIIIAproaches}
                defaultInput={[10, 5, -3, 3, 2, null, 11, 3, -2, null, 1]}
                targetFields={[{ label: "targetSum", defaultValue: 8 }]}
              />

              <div
                className="approach-block"
                id="q5-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Prefix-Sum DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — one hash-map lookup
                  per node counts every downward path ending there
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q5recJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q5recPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q5-iter"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative Prefix-Sum DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — an explicit
                  enter/exit stack replaces recursion, and the prefix map is
                  still decremented on exit
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q5iterJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q5iterPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why can&apos;t a sliding
                window handle negative node values here? And what would go wrong
                if you forgot to decrement <code>prefix[running]</code> when
                leaving a node?
              </div>
            </section>

            {/* ---------------------------------------------- Q6: All Nodes Distance K in Binary Tree */}
            <section className="question" id="q6">
              <div className="q-head">
                <span className="q-index">06</span>
                <h2>All Nodes Distance K in Binary Tree</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>All Nodes Distance K in Binary Tree.</b> A messaging network
                is stored as a binary tree. A message starts at a given{" "}
                <em>target</em> node and travels one edge per hop — down to
                children or up to its parent. Return every node exactly{" "}
                <code>k</code> hops away. All node values are unique.
              </p>
              <p className="prompt">
                <b>Core logic:</b> parent pointers turn the tree into an
                undirected graph. From the target, each hop can go left, right,
                or up; the visited set stops the search from walking back along
                the same edge.
              </p>
              <div className="example">
                Input: root = [3,5,1,6,2,0,8,null,null,7,4], target = 5, k = 2 →
                Output: [7, 4, 1]
              </div>

              <TreeVisualizer
                title="All Nodes Distance K"
                approaches={distanceKApproaches}
                defaultInput={[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]}
                targetFields={[
                  { label: "target", defaultValue: 5 },
                  { label: "k", defaultValue: 2 },
                ]}
              />

              <div
                className="approach-block"
                id="q6-dfs"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Parent Map + Recursive DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — same parent links,
                  then recurse in all directions with the previous node as the
                  "do not turn back" guard
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q6dfsJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q6dfsPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q6-bfs"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Parent Map + Iterative BFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — record every node's
                  parent, then expand a BFS frontier one hop at a time
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q6bfsJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q6bfsPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> The recursive version uses{" "}
                <code>from</code> instead of a visited set. Why is that enough
                for a tree? And in the BFS version, which two nodes would keep
                sending the search back and forth forever if you deleted{" "}
                <code>visited</code>?
              </div>
            </section>

            {/* ---------------------------------------------- Q7: Longest ZigZag Path in a Binary Tree */}
            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
                <h2>Longest ZigZag Path in a Binary Tree</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Longest ZigZag Path in a Binary Tree.</b> You are given the
                root of a binary tree.
              </p>
              <p className="prompt">
                A ZigZag path for a binary tree is defined as follow:
              </p>
              <ol className="prompt-list">
                <li>
                  Choose any node in the binary tree and a direction (right or
                  left).
                </li>
                <li>
                  If the current direction is right, move to the right child of
                  the current node; otherwise, move to the left child.
                </li>
                <li>
                  Change the direction from right to left or from left to right.
                </li>
                <li>
                  Repeat the second and third steps until you can&apos;t move in
                  the tree.
                </li>
              </ol>
              <p className="prompt">
                Zigzag length is defined as the number of nodes visited - 1. (A
                single node has a length of 0).
              </p>
              <p className="prompt">
                Return the longest ZigZag path contained in that tree.
              </p>
              <p className="prompt">
                <b>Core logic:</b> track the direction of the edge just used and
                the current zigzag length. A turn extends the length; repeating
                the same direction resets it to 1 and starts a new path.
              </p>
              <div className="example">
                Input: root = [1,null,2,3,null,null,4,5] → Output: 4 (right →
                left → right → left)
              </div>

              <TreeVisualizer
                title="Longest ZigZag Path"
                approaches={longestZigZagApproaches}
                defaultInput={[1, null, 2, 3, null, null, 4, 5]}
              />

              <div
                className="approach-block"
                id="q7-topdown"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Recursive Top-Down DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — carry
                  the previous direction and current zigzag length downward
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q7topdownJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q7topdownPython}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q7-bottomup"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Iterative DFS
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> — an explicit stack
                  carries the node, arrival direction and current zigzag length
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={q7bottomupJava}
                  />
                  <CodeColumn
                    lang="py"
                    code={q7bottomupPython}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why must the iterative stack
                carry both the arrival direction and the current length? What
                goes wrong if you push only the node?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
