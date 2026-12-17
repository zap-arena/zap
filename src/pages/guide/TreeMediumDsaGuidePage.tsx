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
          <div className="sidebar-title">Trees Medium</div>
          <div className="side-group">
            <div className="side-group-label">LeetCode Problem Set</div>
            <a className="side-link" href="#q1">
              01 · All Nodes Distance K in Binary Tree
            </a>
            <a className="side-link" href="#q2">
              02 · Sum of Root To Leaf Binary Numbers
            </a>
            <a className="side-link" href="#q3">
              03 · House Robber III
            </a>
            <a className="side-link" href="#q4">
              04 · Balanced Binary Tree
            </a>
            <a className="side-link" href="#q5">
              05 · Longest ZigZag Path in a Binary Tree
            </a>
          </div>
        </nav>

        <div className="main">
          <div className="topbar">
            <div className="brand">
              <span className="mark">Trees Medium</span>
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
              <h1>Binary Trees — Medium Problem Set</h1>
              <p>
                Five LeetCode tree problems that combine the two core walks with
                parent links, binary paths, tree DP and directional state. Each
                problem is fully visualised step by step, with Java and Python
                solutions for both approaches.
              </p>
              <p>
                Each visualiser takes a level-order list where <code>null</code>{" "}
                marks a missing child — the same format LeetCode uses — so you
                can paste your own tree and watch the strategies diverge.
              </p>
              <div className="legend">
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: "hsl(var(--primary))" }}
                  ></span>
                  Brute force (re-walks / recomputes)
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: "hsl(var(--primary))" }}
                  ></span>
                  Optimal (single pass, cached state)
                </span>
              </div>
            </div>

            {/* ---------------------------------------------- Q1: LeetCode 863 */}
            <section className="question" id="q1">
              <div className="q-head">
                <span className="q-index">01</span>
                <h2>All Nodes Distance K in Binary Tree</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>All Nodes Distance K in Binary Tree.</b> A messaging network
                is stored as a binary tree. A message starts at a given <em>target</em> node and
                travels one edge per hop — down to children or up to its parent.
                Return every node exactly <code>k</code> hops away. All node
                values are unique.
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
                id="q1-bfs"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Parent Map + BFS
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

              <div
                className="approach-block"
                id="q1-dfs"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Parent Map + DFS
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

              <div className="twist">
                <strong>One step further:</strong> BFS stops as soon as it
                reaches distance <code>k</code>. If you delete the{" "}
                <code>visited</code> set, which two nodes would keep sending the
                search back and forth forever?
              </div>
            </section>

            {/* ---------------------------------------------- Q2: LeetCode 1022 */}
            <section className="question" id="q2">
              <div className="q-head">
                <span className="q-index">02</span>
                <h2>Sum of Root To Leaf Binary Numbers</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Sum of Root To Leaf Binary Numbers.</b> Every node stores a
                bit, <code>0</code> or{" "}
                <code>1</code>. Each root-to-leaf path spells a binary number
                from most significant bit to least significant bit. Return the
                sum of all those numbers.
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
                id="q2-rec"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Top-Down DFS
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
                id="q2-iter"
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

            {/* ---------------------------------------------- Q3: LeetCode 337 */}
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

            {/* ---------------------------------------------- Q4: LeetCode 110 */}
            <section className="question" id="q4">
              <div className="q-head">
                <span className="q-index">04</span>
                <h2>Balanced Binary Tree</h2>
                <span className="level-badge basic">Easy</span>
              </div>
              <p className="prompt">
                <b>Balanced Binary Tree.</b> A binary tree is height-balanced
                if, at every node, the heights of its left and right subtrees
                differ by at most 1. Determine whether the given tree is height-balanced.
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
                id="q4-naive"
                style={{ marginTop: 18 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 1 · Naive Top-Down Height Check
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
                id="q4-opt"
                style={{ marginTop: 22 }}
              >
                <div
                  className="code-label"
                  style={{ marginBottom: 6, fontWeight: 700, fontSize: 13 }}
                >
                  Approach 2 · Bottom-Up DFS with Early Exit
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack —
                  return the height, or <code>-1</code> as soon as a subtree is
                  unbalanced
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    public boolean isBalanced(TreeNode root) {
        return heightOrFail(root) != -1;
    }

    private int heightOrFail(TreeNode node) {
        if (node == null) return 0;
        int left = heightOrFail(node.left);
        if (left == -1) return -1;
        int right = heightOrFail(node.right);
        if (right == -1) return -1;
        if (Math.abs(left - right) > 1) return -1;
        return 1 + Math.max(left, right);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def isBalanced(self, root):
        def height_or_fail(node):
            if not node:
                return 0
            left = height_or_fail(node.left)
            if left == -1:
                return -1
            right = height_or_fail(node.right)
            if right == -1:
                return -1
            if abs(left - right) > 1:
                return -1
            return 1 + max(left, right)

        return height_or_fail(root) != -1`}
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

            {/* ---------------------------------------------- Q5: LeetCode 1372 */}
            <section className="question" id="q5">
              <div className="q-head">
                <span className="q-index">05</span>
                <h2>Longest ZigZag Path in a Binary Tree</h2>
                <span className="level-badge medium">Medium</span>
              </div>
              <p className="prompt">
                <b>Longest ZigZag Path in a Binary Tree.</b> A zigzag path starts
                at any node, takes one edge left or right, and then alternates
                direction on every following edge. Return the number of edges in the longest such
                path contained in the tree.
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
                  Approach 1 · Top-Down DFS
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
                  Approach 2 · Bottom-Up DP
                </div>
                <div className="complexity">
                  Time: <b>O(n)</b> · Space: <b>O(h)</b> recursion stack — each
                  node returns the best path going left and the best going right
                </div>
                <div className="lang-wrapper code-split">
                  <CodeColumn
                    lang="java"
                    code={`class Solution {
    private int longest = 0;

    public int longestZigZag(TreeNode root) {
        longest = 0;
        if (root == null) return 0;
        dfs(root);
        return longest;
    }

    private int[] dfs(TreeNode node) {
        if (node == null) return new int[]{-1, -1};
        int[] left = dfs(node.left);
        int[] right = dfs(node.right);
        int goLeft = left[1] + 1;
        int goRight = right[0] + 1;
        longest = Math.max(longest, Math.max(goLeft, goRight));
        return new int[]{goLeft, goRight};
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestZigZag(self, root):
        longest = 0

        def dfs(node):
            nonlocal longest
            if not node:
                return -1, -1
            left = dfs(node.left)
            right = dfs(node.right)
            go_left = left[1] + 1
            go_right = right[0] + 1
            longest = max(longest, go_left, go_right)
            return go_left, go_right

        dfs(root)
        return longest`}
                  />
                </div>
              </div>

              <div className="twist">
                <strong>One step further:</strong> Why does the bottom-up base
                case return <code>(-1, -1)</code> for <code>null</code> instead
                of <code>(0, 0)</code>? What would <code>(0, 0)</code> report
                for a single-node tree?
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
