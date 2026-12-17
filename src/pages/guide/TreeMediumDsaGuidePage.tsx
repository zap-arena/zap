import CodeColumn from "../../components/guide/CodeColumn";
import TreeVisualizer from "../../components/guide/TreeVisualizer";
import {
  balancedMediumApproaches,
  distanceKApproaches,
  houseRobberApproaches,
  longestZigZagApproaches,
  sumRootToLeafApproaches,
} from "../../components/guide/treeMediumVisualizations";
import Navbar from "../../components/Navbar";
import { useGuideLogic } from "../../hooks/useGuideLogic";

export default function TreeMediumDsaGuidePage() {
  useGuideLogic();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="layout">
        <nav className="sidebar" aria-label="Question navigation">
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
              04 · All Nodes Distance K in Binary Tree
            </a>
            <a className="side-link" href="#q5">
              05 · Longest ZigZag Path in a Binary Tree
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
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
            <div className="intro">
              <h1>Trees - Medium Level</h1>
              <p>
                Five tree problems arranged from easy to medium. Start with
                binary path prefixes and height checks, then move on to tree DP,
                parent maps with multi-direction BFS, and directional state for
                zigzag paths. Each problem is fully visualised step by step,
                with Java and Python solutions for both approaches.
              </p>
              <p>
                Each visualiser takes a level-order list where <code>null</code>{" "}
                marks a missing child — the same format LeetCode uses — so you
                can paste your own tree and watch the strategies diverge.
              </p>
              <div className="concept-callout">
                <strong>Medium-level toolkit</strong>
                <ul>
                  <li>
                    <b>Choose the traversal shape:</b> use recursion when the
                    answer comes back up from children, and an explicit
                    stack/queue when you need to control the order yourself.
                  </li>
                  <li>
                    <b>Pass state down:</b> carry the current prefix, direction,
                    remaining distance, or visited set as parameters instead of
                    recomputing it.
                  </li>
                  <li>
                    <b>Return aggregates up:</b> subtree height, the best
                    rob/skip pair, or a boolean balance flag lets the parent
                    reuse work already done.
                  </li>
                  <li>
                    <b>State the invariant:</b> a parent pointer, a height
                    difference of at most 1, or an alternating edge direction is
                    what turns a plain traversal into the correct solution.
                  </li>
                </ul>
              </div>
              <div className="legend">
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: "hsl(var(--primary))" }}
                  ></span>
                  Approach 1 — recursive (call stack carries state)
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: "hsl(var(--primary))" }}
                  ></span>
                  Approach 2 — iterative (explicit stack or queue)
                </span>
              </div>
            </div>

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
                    code={`class Solution {
    public int sumRootToLeaf(TreeNode root) {
        return dfs(root, 0);
    }

    private int dfs(TreeNode node, int value) {
        if (node == null) return 0;
        value = (value << 1) | node.val;
        if (node.left == null && node.right == null) {
            return value;
        }
        return dfs(node.left, value) + dfs(node.right, value);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def sumRootToLeaf(self, root):
        def dfs(node, value):
            if not node:
                return 0
            value = (value << 1) | node.val
            if not node.left and not node.right:
                return value
            return dfs(node.left, value) + dfs(node.right, value)

        return dfs(root, 0)`}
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
                    code={`class Solution {
    public int sumRootToLeaf(TreeNode root) {
        if (root == null) return 0;
        int total = 0;
        Deque<TreeNode> nodes = new ArrayDeque<>();
        Deque<Integer> values = new ArrayDeque<>();
        nodes.push(root);
        values.push(0);

        while (!nodes.isEmpty()) {
            TreeNode node = nodes.pop();
            int value = (values.pop() << 1) | node.val;
            if (node.left == null && node.right == null) {
                total += value;
                continue;
            }
            if (node.right != null) {
                nodes.push(node.right);
                values.push(value);
            }
            if (node.left != null) {
                nodes.push(node.left);
                values.push(value);
            }
        }
        return total;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def sumRootToLeaf(self, root):
        if not root:
            return 0
        total = 0
        stack = [(root, 0)]

        while stack:
            node, value = stack.pop()
            value = (value << 1) | node.val
            if not node.left and not node.right:
                total += value
                continue
            if node.right:
                stack.append((node.right, value))
            if node.left:
                stack.append((node.left, value))
        return total`}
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
                <b>Core logic:</b> balance is a local invariant at every node:
                the left and right subtree heights may differ by at most 1. The
                recursive version recomputes heights; the iterative version
                stores them bottom-up in a map.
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
                  Approach 1 · Recursive Naive Height Check
                </div>
                <div className="complexity">
                  Time: <b>O(n²)</b> · Space: <b>O(h)</b> recursion stack —{" "}
                  <code>height()</code> is recomputed from scratch at every node
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;
        int left = height(root.left);
        int right = height(root.right);
        if (Math.abs(left - right) > 1) return false;
        return isBalanced(root.left) && isBalanced(root.right);
    }

    private int height(TreeNode node) {
        if (node == null) return 0;
        return 1 + Math.max(height(node.left), height(node.right));
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def isBalanced(self, root):
        if not root:
            return True
        left = self.height(root.left)
        right = self.height(root.right)
        if abs(left - right) > 1:
            return False
        return self.isBalanced(root.left) and self.isBalanced(root.right)

    def height(self, node):
        if not node:
            return 0
        return 1 + max(self.height(node.left), self.height(node.right))`}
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
                  Approach 2 · Iterative Bottom-Up
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(n)</b> — build a postorder
                  order, then compute each height from its children with an
                  explicit stack and a height map
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;

        List<TreeNode> order = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            order.add(node);
            if (node.left != null) stack.push(node.left);
            if (node.right != null) stack.push(node.right);
        }

        Map<TreeNode, Integer> height = new HashMap<>();
        for (int i = order.size() - 1; i >= 0; i--) {
            TreeNode node = order.get(i);
            int left = node.left == null ? 0 : height.get(node.left);
            int right = node.right == null ? 0 : height.get(node.right);
            if (Math.abs(left - right) > 1) return false;
            height.put(node, 1 + Math.max(left, right));
        }
        return true;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def isBalanced(self, root):
        if not root:
            return True

        order = []
        stack = [root]
        while stack:
            node = stack.pop()
            order.append(node)
            if node.left:
                stack.append(node.left)
            if node.right:
                stack.append(node.right)

        height = {}
        for node in reversed(order):
            left = height.get(node.left, 0)
            right = height.get(node.right, 0)
            if abs(left - right) > 1:
                return False
            height[node] = 1 + max(left, right)
        return True`}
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
                    code={`class Solution {
    public int rob(TreeNode root) {
        int[] best = dfs(root);
        return Math.max(best[0], best[1]);
    }

    private int[] dfs(TreeNode node) {
        if (node == null) return new int[]{0, 0};
        int[] left = dfs(node.left);
        int[] right = dfs(node.right);

        int robThis = node.val + left[1] + right[1];
        int skipThis =
            Math.max(left[0], left[1]) + Math.max(right[0], right[1]);
        return new int[]{robThis, skipThis};
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def rob(self, root):
        def dfs(node):
            if not node:
                return 0, 0
            left = dfs(node.left)
            right = dfs(node.right)
            rob_this = node.val + left[1] + right[1]
            skip_this = max(left[0], left[1]) + max(right[0], right[1])
            return rob_this, skip_this

        return max(dfs(root))`}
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
                    code={`class Solution {
    public int rob(TreeNode root) {
        if (root == null) return 0;
        List<TreeNode> order = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            order.add(node);
            if (node.left != null) stack.push(node.left);
            if (node.right != null) stack.push(node.right);
        }

        Map<TreeNode, int[]> dp = new HashMap<>();
        for (int i = order.size() - 1; i >= 0; i--) {
            TreeNode node = order.get(i);
            int[] left = node.left == null
                ? new int[]{0, 0} : dp.get(node.left);
            int[] right = node.right == null
                ? new int[]{0, 0} : dp.get(node.right);
            int robThis = node.val + left[1] + right[1];
            int skipThis =
                Math.max(left[0], left[1]) + Math.max(right[0], right[1]);
            dp.put(node, new int[]{robThis, skipThis});
        }
        int[] best = dp.get(root);
        return Math.max(best[0], best[1]);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def rob(self, root):
        if not root:
            return 0
        order = []
        stack = [root]
        while stack:
            node = stack.pop()
            order.append(node)
            if node.left:
                stack.append(node.left)
            if node.right:
                stack.append(node.right)

        dp = {}
        for node in reversed(order):
            left = dp.get(node.left, (0, 0))
            right = dp.get(node.right, (0, 0))
            rob_this = node.val + left[1] + right[1]
            skip_this = max(left[0], left[1]) + max(right[0], right[1])
            dp[node] = (rob_this, skip_this)
        return max(dp[root])`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why must the DP return two
                numbers instead of one maximum? Give a parent a choice where
                returning only <code>best(child)</code> would lose information.
              </div>
            </section>

            {/* ---------------------------------------------- Q4: All Nodes Distance K in Binary Tree */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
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
                id="q4-dfs"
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
                    code={`class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        buildParents(root, null, parent);
        List<Integer> result = new ArrayList<>();
        collect(target, null, k, parent, result);
        return result;
    }

    private void buildParents(
        TreeNode node, TreeNode par, Map<TreeNode, TreeNode> parent
    ) {
        if (node == null) return;
        parent.put(node, par);
        buildParents(node.left, node, parent);
        buildParents(node.right, node, parent);
    }

    private void collect(
        TreeNode node, TreeNode from, int distance,
        Map<TreeNode, TreeNode> parent, List<Integer> result
    ) {
        if (node == null) return;
        if (distance == 0) {
            result.add(node.val);
            return;
        }
        if (node.left != from) {
            collect(node.left, node, distance - 1, parent, result);
        }
        if (node.right != from) {
            collect(node.right, node, distance - 1, parent, result);
        }
        TreeNode up = parent.get(node);
        if (up != from) {
            collect(up, node, distance - 1, parent, result);
        }
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def distanceK(self, root, target, k):
        parent = {}

        def build_parents(node, par):
            if not node:
                return
            parent[node] = par
            build_parents(node.left, node)
            build_parents(node.right, node)

        build_parents(root, None)
        result = []

        def collect(node, frm, distance):
            if not node:
                return
            if distance == 0:
                result.append(node.val)
                return
            if node.left is not frm:
                collect(node.left, node, distance - 1)
            if node.right is not frm:
                collect(node.right, node, distance - 1)
            up = parent.get(node)
            if up is not frm:
                collect(up, node, distance - 1)

        collect(target, None, k)
        return result`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q4-bfs"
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
                    code={`class Solution {
    public List<Integer> distanceK(TreeNode root, TreeNode target, int k) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        buildParents(root, null, parent);

        List<Integer> result = new ArrayList<>();
        Queue<TreeNode> queue = new LinkedList<>();
        Set<TreeNode> visited = new HashSet<>();
        queue.add(target);
        visited.add(target);

        int distance = 0;
        while (!queue.isEmpty()) {
            if (distance == k) {
                for (TreeNode node : queue) {
                    result.add(node.val);
                }
                return result;
            }
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.poll();
                TreeNode up = parent.get(node);
                if (node.left != null && visited.add(node.left)) {
                    queue.add(node.left);
                }
                if (node.right != null && visited.add(node.right)) {
                    queue.add(node.right);
                }
                if (up != null && visited.add(up)) {
                    queue.add(up);
                }
            }
            distance++;
        }
        return result;
    }

    private void buildParents(
        TreeNode node, TreeNode par, Map<TreeNode, TreeNode> parent
    ) {
        if (node == null) return;
        parent.put(node, par);
        buildParents(node.left, node, parent);
        buildParents(node.right, node, parent);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`from collections import deque

class Solution:
    def distanceK(self, root, target, k):
        parent = {}

        def build_parents(node, par):
            if not node:
                return
            parent[node] = par
            build_parents(node.left, node)
            build_parents(node.right, node)

        build_parents(root, None)
        result = []
        queue = deque([target])
        visited = {target}
        distance = 0

        while queue:
            if distance == k:
                return [node.val for node in queue]
            for _ in range(len(queue)):
                node = queue.popleft()
                for nxt in (node.left, node.right, parent.get(node)):
                    if nxt and nxt not in visited:
                        visited.add(nxt)
                        queue.append(nxt)
            distance += 1
        return result`}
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

            {/* ---------------------------------------------- Q5: Longest ZigZag Path in a Binary Tree */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Longest ZigZag Path in a Binary Tree</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Longest ZigZag Path in a Binary Tree.</b> A zigzag path
                starts at any node, takes one edge left or right, and then
                alternates direction on every following edge. Return the number
                of edges in the longest such path contained in the tree.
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
                id="q5-topdown"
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
                    code={`class Solution {
    private int longest = 0;

    public int longestZigZag(TreeNode root) {
        longest = 0;
        dfs(root, false, 0);
        return longest;
    }

    private void dfs(TreeNode node, boolean cameFromLeft, int length) {
        if (node == null) return;
        longest = Math.max(longest, length);
        dfs(node.left, true, cameFromLeft ? 1 : length + 1);
        dfs(node.right, false, cameFromLeft ? length + 1 : 1);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestZigZag(self, root):
        longest = 0

        def dfs(node, came_from_left, length):
            nonlocal longest
            if not node:
                return
            longest = max(longest, length)
            dfs(node.left, True, 1 if came_from_left else length + 1)
            dfs(node.right, False, length + 1 if came_from_left else 1)

        dfs(root, False, 0)
        return longest`}
                  />
                </div>
              </div>

              <div
                className="approach-block"
                id="q5-bottomup"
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
                    code={`class Solution {
    public int longestZigZag(TreeNode root) {
        if (root == null) return 0;
        int longest = 0;

        Deque<TreeNode> nodes = new ArrayDeque<>();
        Deque<Boolean> fromLeft = new ArrayDeque<>();
        Deque<Integer> lengths = new ArrayDeque<>();
        nodes.push(root);
        fromLeft.push(false);
        lengths.push(0);

        while (!nodes.isEmpty()) {
            TreeNode node = nodes.pop();
            boolean cameFromLeft = fromLeft.pop();
            int length = lengths.pop();
            longest = Math.max(longest, length);

            if (node.left != null) {
                nodes.push(node.left);
                fromLeft.push(true);
                lengths.push(cameFromLeft ? 1 : length + 1);
            }
            if (node.right != null) {
                nodes.push(node.right);
                fromLeft.push(false);
                lengths.push(cameFromLeft ? length + 1 : 1);
            }
        }
        return longest;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestZigZag(self, root):
        if not root:
            return 0

        longest = 0
        stack = [(root, False, 0)]
        while stack:
            node, came_from_left, length = stack.pop()
            longest = max(longest, length)

            if node.left:
                stack.append(
                    (node.left, True, 1 if came_from_left else length + 1)
                )
            if node.right:
                stack.append(
                    (node.right, False, length + 1 if came_from_left else 1)
                )
        return longest`}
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
