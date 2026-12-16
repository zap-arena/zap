import type React from "react";
import TreeTypesGallery from "../../components/guide/TreeTypesGallery";
import TreeVisualizer from "../../components/guide/TreeVisualizer";
import {
  balancedTreeApproaches,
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
              02 · Depth First Search (DFS)
            </a>
            <a className="side-link" href="#q3">
              03 · Breadth First Search (BFS)
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Scenario Problems</div>
            <a className="side-link" href="#q4">
              04 · Max Depth of Binary Tree
            </a>
            <a className="side-link" href="#q5">
              05 · Invert Binary Tree
            </a>
            <a className="side-link" href="#q6">
              06 · Same Tree
            </a>
            <a className="side-link" href="#q7">
              07 · Symmetric Tree
            </a>
            <a className="side-link" href="#q8">
              08 · Path Sum
            </a>
            <a className="side-link" href="#q9">
              09 · Count Leaf Nodes
            </a>
            <a className="side-link" href="#q10">
              10 · Level Order Traversal
            </a>
            <a className="side-link" href="#q11">
              11 · Lowest Common Ancestor (BST)
            </a>
            <a className="side-link" href="#q12">
              12 · Validate BST
            </a>
            <a className="side-link" href="#q13">
              13 · Sum of Left Leaves
            </a>
            <a className="side-link" href="#q14">
              14 · Diameter of Binary Tree
            </a>
            <a className="side-link" href="#q15">
              15 · Balanced Binary Tree
            </a>
          </div>
          <div className="side-group">
            <div className="side-group-label">Easy Story Problems</div>
            <a className="side-link" href="#q16">
              16 · Hospital Employee Registry
            </a>
            <a className="side-link" href="#q17">
              17 · Employees Without Subordinates
            </a>
            <a className="side-link" href="#q18">
              18 · Department Manager Registry
            </a>
            <a className="side-link" href="#q19">
              19 · Hospital Reporting Levels
            </a>
            <a className="side-link" href="#q20">
              20 · Total Employee Salary
            </a>
            <a className="side-link" href="#q21">
              21 · Highest Paid Employee
            </a>
            <a className="side-link" href="#q22">
              22 · Employee ID Verification
            </a>
            <a className="side-link" href="#q23">
              23 · Left Department Employee Count
            </a>
            <a className="side-link" href="#q24">
              24 · Right Department Employee Count
            </a>
            <a className="side-link" href="#q25">
              25 · Organizational Structure Reversal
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

            {/* ---------------------------------------------- Q1 */}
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
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`// Search cost is h, not n — the shape decides h.
//
// Perfect / balanced     h = O(log n)   -> search O(log n)
// Complete               h = O(log n)   -> array indexing works:
//                                          left = 2i + 1, right = 2i + 2
// Random BST             h = O(log n)   on average
// Degenerate / skewed    h = n          -> search O(n), recursion
//                                          can overflow the stack
//
// A BST only gives you O(log n) if something keeps it balanced:
// AVL and red-black trees rotate on insert and delete to do exactly that.`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`# Nodes in a complete tree can skip pointers entirely:
heap = [1, 3, 2, 7, 4, 9]

def left(i):   return 2 * i + 1
def right(i):  return 2 * i + 2
def parent(i): return (i - 1) // 2

# This is why heapq stores a plain list — the "tree" is implied
# by the indices, and no gaps are allowed anywhere but the end.`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q1-opt">
                  <div className="complexity">
                    Binary nodes hold two fields; an N-ary node holds a list —
                    DFS and BFS are otherwise identical
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`class TreeNode {        // binary
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}

class NaryNode {        // general / N-ary
    int val;
    List<NaryNode> children = new ArrayList<>();
    NaryNode(int val) { this.val = val; }
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`class TreeNode:          # binary
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None


class NaryNode:          # general / N-ary
    def __init__(self, val):
        self.val = val
        self.children = []`}</code>
                      </pre>
                    </div>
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

            {/* ---------------------------------------------- Q2 */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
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
                <div className="approach-tabs" data-tabgroup="q2-approach">
                  <button className="tab-btn brute active" data-target="q2-pre">
                    Preorder
                  </button>
                  <button className="tab-btn optimal" data-target="q2-in">
                    Inorder
                  </button>
                  <button className="tab-btn optimal" data-target="q2-post">
                    Postorder
                  </button>
                </div>
                <div className="approach-panel active" id="q2-pre">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded on
                    arrival, so the output always starts at the root
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`void preorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    out.add(node.val);          // before the children
    preorder(node.left, out);
    preorder(node.right, out);
}

// Iterative: a stack, right pushed first so left pops first.
List<Integer> preorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Deque<TreeNode> stack = new ArrayDeque<>();
    if (root != null) stack.push(root);
    while (!stack.isEmpty()) {
        TreeNode node = stack.pop();
        out.add(node.val);
        if (node.right != null) stack.push(node.right);
        if (node.left != null) stack.push(node.left);
    }
    return out;
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`def preorder(node, out):
    if not node:
        return
    out.append(node.val)        # before the children
    preorder(node.left, out)
    preorder(node.right, out)


def preorder_iter(root):
    out, stack = [], [root] if root else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right:
            stack.append(node.right)
        if node.left:
            stack.append(node.left)
    return out`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q2-in">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded
                    between the two subtrees, which sorts a BST
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`void inorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    inorder(node.left, out);
    out.add(node.val);          // between the children
    inorder(node.right, out);
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`def inorder(node, out):
    if not node:
        return
    inorder(node.left, out)
    out.append(node.val)        # between the children
    inorder(node.right, out)`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q2-post">
                  <div className="complexity">
                    Time: <b>O(n)</b> · Space: <b>O(h)</b> — node is recorded
                    last, so children are always finished first
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`void postorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    postorder(node.left, out);
    postorder(node.right, out);
    out.add(node.val);          // after the children
}

// Bottom-up results fall out of postorder naturally:
int height(TreeNode node) {
    if (node == null) return 0;
    int left = height(node.left);
    int right = height(node.right);
    return 1 + Math.max(left, right);
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`def postorder(node, out):
    if not node:
        return
    postorder(node.left, out)
    postorder(node.right, out)
    out.append(node.val)        # after the children


def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))`}</code>
                      </pre>
                    </div>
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

            {/* ---------------------------------------------- Q3 */}
            <section className="question" id="q3">
              <div className="q-head">
                <span className="q-index">03</span>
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
                <div className="approach-tabs" data-tabgroup="q3-approach">
                  <button
                    className="tab-btn brute active"
                    data-target="q3-brute"
                  >
                    DFS
                  </button>
                  <button className="tab-btn optimal" data-target="q3-opt">
                    BFS
                  </button>
                </div>
                <div className="approach-panel active" id="q3-brute">
                  <div className="complexity">
                    Time: <b>O(n)</b> always · Space: <b>O(h)</b> — DFS has to
                    finish every branch before it can compare them, so it can
                    never stop early
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`int minDepth(TreeNode root) {
    if (root == null) return 0;
    if (root.left == null) return 1 + minDepth(root.right);
    if (root.right == null) return 1 + minDepth(root.left);
    return 1 + Math.min(minDepth(root.left), minDepth(root.right));
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`def min_depth(root):
    if not root:
        return 0
    if not root.left:
        return 1 + min_depth(root.right)
    if not root.right:
        return 1 + min_depth(root.left)
    return 1 + min(min_depth(root.left), min_depth(root.right))`}</code>
                      </pre>
                    </div>
                  </div>
                </div>
                <div className="approach-panel" id="q3-opt">
                  <div className="complexity">
                    Time: <b>O(n)</b> worst case, far less in practice · Space:{" "}
                    <b>O(w)</b> — the first leaf dequeued is provably the
                    shallowest, so BFS returns on the spot
                  </div>
                  <div className="lang-wrapper code-split">
                    <div className="code-col col-java">
                      <div className="code-label java">Java</div>
                      <pre className="code-panel">
                        <code>{`int minDepth(TreeNode root) {
    if (root == null) return 0;
    Queue<TreeNode> queue = new LinkedList<>();
    queue.add(root);
    int depth = 1;
    while (!queue.isEmpty()) {
        int levelSize = queue.size();
        for (int i = 0; i < levelSize; i++) {
            TreeNode node = queue.poll();
            if (node.left == null && node.right == null) return depth;
            if (node.left != null) queue.add(node.left);
            if (node.right != null) queue.add(node.right);
        }
        depth++;
    }
    return depth;
}`}</code>
                      </pre>
                    </div>
                    <div className="code-col col-py">
                      <div className="code-label py">Python</div>
                      <pre className="code-panel">
                        <code>{`from collections import deque


def min_depth(root):
    if not root:
        return 0
    queue = deque([(root, 1)])
    while queue:
        node, depth = queue.popleft()
        if not node.left and not node.right:
            return depth            # first leaf is the shallowest
        if node.left:
            queue.append((node.left, depth + 1))
        if node.right:
            queue.append((node.right, depth + 1))
    return 0`}</code>
                      </pre>
                    </div>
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

            {/* ---------------------------------------------- Q4: Max Depth of Binary Tree */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q5: Invert Binary Tree */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode temp = root.left;
    root.left = invertTree(root.right);
    root.right = invertTree(temp);
    return root;
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def invert_tree(root):
    if not root:
        return None
    root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root`}</code>
                  </pre>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null || p.val != q.val) return false;
    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def is_same_tree(p, q):
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q7: Symmetric Tree */}
            <section className="question" id="q7">
              <div className="q-head">
                <span className="q-index">07</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean isSymmetric(TreeNode root) {
    if (root == null) return true;
    return isMirror(root.left, root.right);
}

private boolean isMirror(TreeNode a, TreeNode b) {
    if (a == null && b == null) return true;
    if (a == null || b == null || a.val != b.val) return false;
    return isMirror(a.left, b.right) && isMirror(a.right, b.left);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def is_symmetric(root):
    if not root:
        return True
    return is_mirror(root.left, root.right)

def is_mirror(a, b):
    if not a and not b:
        return True
    if not a or not b or a.val != b.val:
        return False
    return is_mirror(a.left, b.right) and is_mirror(a.right, b.left)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q8: Path Sum */}
            <section className="question" id="q8">
              <div className="q-head">
                <span className="q-index">08</span>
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
                defaultInput={[5, 4, 8, 11, null, 13, 4, 7, 2]}
              />
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean hasPathSum(TreeNode root, int targetSum) {
    if (root == null) return false;
    if (root.left == null && root.right == null) {
        return root.val == targetSum;
    }
    int rem = targetSum - root.val;
    return hasPathSum(root.left, rem) || hasPathSum(root.right, rem);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def has_path_sum(root, target_sum):
    if not root:
        return False
    if not root.left and not root.right:
        return root.val == target_sum
    rem = target_sum - root.val
    return has_path_sum(root.left, rem) or has_path_sum(root.right, rem)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q9: Count Leaf Nodes */}
            <section className="question" id="q9">
              <div className="q-head">
                <span className="q-index">09</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countLeaves(TreeNode root) {
    if (root == null) return 0;
    if (root.left == null && root.right == null) return 1;
    return countLeaves(root.left) + countLeaves(root.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_leaves(root):
    if not root:
        return 0
    if not root.left and not root.right:
        return 1
    return count_leaves(root.left) + count_leaves(root.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q10: Level Order Traversal */}
            <section className="question" id="q10">
              <div className="q-head">
                <span className="q-index">10</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(n)</b> queue
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new LinkedList<>();
    q.add(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);
            if (node.left != null) q.add(node.left);
            if (node.right != null) q.add(node.right);
        }
        res.add(level);
    }
    return res;
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`from collections import deque

def level_order(root):
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q11: Lowest Common Ancestor (BST) */}
            <section className="question" id="q11">
              <div className="q-head">
                <span className="q-index">11</span>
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
              />
              <div className="complexity">
                Time: <b>O(h)</b> · Space: <b>O(1)</b> iterative
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    TreeNode curr = root;
    while (curr != null) {
        if (p.val < curr.val && q.val < curr.val) {
            curr = curr.left;
        } else if (p.val > curr.val && q.val > curr.val) {
            curr = curr.right;
        } else {
            return curr;
        }
    }
    return null;
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def lowest_common_ancestor(root, p, q):
    curr = root
    while curr:
        if p.val < curr.val and q.val < curr.val:
            curr = curr.left
        elif p.val > curr.val and q.val > curr.val:
            curr = curr.right
        else:
            return curr
    return None`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q12: Validate BST */}
            <section className="question" id="q12">
              <div className="q-head">
                <span className="q-index">12</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean isValidBST(TreeNode root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}

private boolean valid(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return valid(node.left, min, node.val) && valid(node.right, node.val, max);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def is_valid_bst(root):
    def valid(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)
    return valid(root, float("-inf"), float("inf"))`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q13: Sum of Left Leaves */}
            <section className="question" id="q13">
              <div className="q-head">
                <span className="q-index">13</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int sumOfLeftLeaves(TreeNode root) {
    return dfs(root, false);
}

private int dfs(TreeNode node, boolean isLeft) {
    if (node == null) return 0;
    if (node.left == null && node.right == null) {
        return isLeft ? node.val : 0;
    }
    return dfs(node.left, true) + dfs(node.right, false);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def sum_of_left_leaves(root):
    def dfs(node, is_left):
        if not node:
            return 0
        if not node.left and not node.right:
            return node.val if is_left else 0
        return dfs(node.left, True) + dfs(node.right, False)
    return dfs(root, False)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q14: Diameter of Binary Tree */}
            <section className="question" id="q14">
              <div className="q-head">
                <span className="q-index">14</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`private int best = 0;

public int diameterOfBinaryTree(TreeNode root) {
    height(root);
    return best;
}

private int height(TreeNode node) {
    if (node == null) return 0;
    int left = height(node.left);
    int right = height(node.right);
    best = Math.max(best, left + right);
    return 1 + Math.max(left, right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def diameter_of_binary_tree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        return 1 + max(left, right)
    height(root)
    return best`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q15: Balanced Binary Tree */}
            <section className="question" id="q15">
              <div className="q-head">
                <span className="q-index">15</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean isBalanced(TreeNode root) {
    return checkHeight(root) != -1;
}

private int checkHeight(TreeNode node) {
    if (node == null) return 0;
    int left = checkHeight(node.left);
    if (left == -1) return -1;
    int right = checkHeight(node.right);
    if (right == -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def is_balanced(root):
    def check(node):
        if not node:
            return 0
        left = check(node.left)
        if left == -1:
            return -1
        right = check(node.right)
        if right == -1:
            return -1
        if abs(left - right) > 1:
            return -1
        return 1 + max(left, right)
    return check(root) != -1`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Easy Story Problems Subsection (Q16 - Q25) */}
            {/* ---------------------------------------------- Q4: Hospital Employee Registry */}
            <section className="question" id="q16">
              <div className="q-head">
                <span className="q-index">16</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countEmployees(TreeNode root) {
    if (root == null) return 0;
    // 1 for current employee + left team + right team
    return 1 + countEmployees(root.left) + countEmployees(root.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_employees(root):
    if not root:
        return 0
    # 1 for current employee + left team + right team
    return 1 + count_employees(root.left) + count_employees(root.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q5: Employees Without Subordinates */}
            <section className="question" id="q17">
              <div className="q-head">
                <span className="q-index">17</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countLeafEmployees(TreeNode root) {
    if (root == null) return 0;
    if (root.left == null && root.right == null) {
        return 1; // leaf node: no subordinates
    }
    return countLeafEmployees(root.left) + countLeafEmployees(root.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_leaf_employees(root):
    if not root:
        return 0
    if not root.left and not root.right:
        return 1  # leaf node: no subordinates
    return count_leaf_employees(root.left) + count_leaf_employees(root.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q6: Department Manager Registry */}
            <section className="question" id="q18">
              <div className="q-head">
                <span className="q-index">18</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countManagers(TreeNode root) {
    if (root == null) return 0;
    // Leaf nodes are not managers
    if (root.left == null && root.right == null) return 0;
    return 1 + countManagers(root.left) + countManagers(root.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_managers(root):
    if not root:
        return 0
    # Leaf nodes are not managers
    if not root.left and not root.right:
        return 0
    return 1 + count_managers(root.left) + count_managers(root.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q7: Hospital Reporting Levels */}
            <section className="question" id="q19">
              <div className="q-head">
                <span className="q-index">19</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int maxReportingLevels(TreeNode root) {
    if (root == null) return 0;
    int leftHeight = maxReportingLevels(root.left);
    int rightHeight = maxReportingLevels(root.right);
    return 1 + Math.max(leftHeight, rightHeight);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def max_reporting_levels(root):
    if not root:
        return 0
    left_height = max_reporting_levels(root.left)
    right_height = max_reporting_levels(root.right)
    return 1 + max(left_height, right_height)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q8: Total Employee Salary */}
            <section className="question" id="q20">
              <div className="q-head">
                <span className="q-index">20</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int totalSalary(TreeNode root) {
    if (root == null) return 0;
    return root.val + totalSalary(root.left) + totalSalary(root.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def total_salary(root):
    if not root:
        return 0
    return root.val + total_salary(root.left) + total_salary(root.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q9: Highest Paid Employee */}
            <section className="question" id="q21">
              <div className="q-head">
                <span className="q-index">21</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int highestSalary(TreeNode root) {
    if (root == null) return Integer.MIN_VALUE;
    int leftMax = highestSalary(root.left);
    int rightMax = highestSalary(root.right);
    return Math.max(root.val, Math.max(leftMax, rightMax));
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def highest_salary(root):
    if not root:
        return float('-inf')
    left_max = highest_salary(root.left)
    right_max = highest_salary(root.right)
    return max(root.val, left_max, right_max)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q10: Employee ID Verification */}
            <section className="question" id="q22">
              <div className="q-head">
                <span className="q-index">22</span>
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
              />
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public boolean hasEmployeeId(TreeNode root, int target) {
    if (root == null) return false;
    if (root.val == target) return true;
    return hasEmployeeId(root.left, target) || hasEmployeeId(root.right, target);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def has_employee_id(root, target):
    if not root:
        return False
    if root.val == target:
        return True
    return has_employee_id(root.left, target) or has_employee_id(root.right, target)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q11: Left Department Employee Count */}
            <section className="question" id="q23">
              <div className="q-head">
                <span className="q-index">23</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countLeftDepartment(TreeNode root) {
    if (root == null) return 0;
    return countNodes(root.left);
}

private int countNodes(TreeNode node) {
    if (node == null) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_left_department(root):
    if not root:
        return 0
    return count_nodes(root.left)

def count_nodes(node):
    if not node:
        return 0
    return 1 + count_nodes(node.left) + count_nodes(node.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q12: Right Department Employee Count */}
            <section className="question" id="q24">
              <div className="q-head">
                <span className="q-index">24</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public int countRightDepartment(TreeNode root) {
    if (root == null) return 0;
    return countNodes(root.right);
}

private int countNodes(TreeNode node) {
    if (node == null) return 0;
    return 1 + countNodes(node.left) + countNodes(node.right);
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def count_right_department(root):
    if not root:
        return 0
    return count_nodes(root.right)

def count_nodes(node):
    if not node:
        return 0
    return 1 + count_nodes(node.left) + count_nodes(node.right)`}</code>
                  </pre>
                </div>
              </div>
            </section>

            {/* ---------------------------------------------- Q13: Organizational Structure Reversal */}
            <section className="question" id="q25">
              <div className="q-head">
                <span className="q-index">25</span>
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
              <div className="complexity">
                Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack
              </div>
              <div className="lang-wrapper code-split">
                <div className="code-col col-java">
                  <div className="code-label java">Java</div>
                  <pre className="code-panel">
                    <code>{`public TreeNode mirrorTree(TreeNode root) {
    if (root == null) return null;
    // Swap left and right subtrees, then mirror each side
    TreeNode temp = root.left;
    root.left = mirrorTree(root.right);
    root.right = mirrorTree(temp);
    return root;
}`}</code>
                  </pre>
                </div>
                <div className="code-col col-py">
                  <div className="code-label py">Python</div>
                  <pre className="code-panel">
                    <code>{`def mirror_tree(root):
    if not root:
        return None
    # Swap left and right subtrees, then mirror each side
    root.left, root.right = mirror_tree(root.right), mirror_tree(root.left)
    return root`}</code>
                  </pre>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}
