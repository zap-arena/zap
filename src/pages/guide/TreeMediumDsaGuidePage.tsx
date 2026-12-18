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
                    code={`class Solution {
    public boolean isBalanced(TreeNode root) {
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
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def isBalanced(self, root):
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

        return check(root) != -1`}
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
                    code={`class Solution {
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;
        Map<TreeNode, Integer> height = new HashMap<>();
        Stack<TreeNode> stack = new Stack<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            TreeNode node = stack.peek();
            if (node.left != null && !height.containsKey(node.left)) {
                stack.push(node.left);
            } else if (node.right != null && !height.containsKey(node.right)) {
                stack.push(node.right);
            } else {
                stack.pop();
                int lh = height.getOrDefault(node.left, 0);
                int rh = height.getOrDefault(node.right, 0);
                if (Math.abs(lh - rh) > 1) return false;
                height.put(node, 1 + Math.max(lh, rh));
            }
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
        height, stack = {}, [root]
        while stack:
            node = stack[-1]
            if node.left and node.left not in height:
                stack.append(node.left)
            elif node.right and node.right not in height:
                stack.append(node.right)
            else:
                stack.pop()
                lh = height.get(node.left, 0)
                rh = height.get(node.right, 0)
                if abs(lh - rh) > 1:
                    return False
                height[node] = 1 + max(lh, rh)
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
                    code={`class Solution {
    private int best = 0;

    public int longestUnivaluePath(TreeNode root) {
        best = 0;
        dfs(root);
        return best;
    }

    private int dfs(TreeNode node) {
        if (node == null) return 0;
        int left = dfs(node.left);
        int right = dfs(node.right);

        int leftArm = (node.left != null && node.left.val == node.val)
            ? left + 1 : 0;
        int rightArm = (node.right != null && node.right.val == node.val)
            ? right + 1 : 0;

        best = Math.max(best, leftArm + rightArm);
        return Math.max(leftArm, rightArm);
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestUnivaluePath(self, root):
        self.best = 0

        def dfs(node):
            if not node:
                return 0
            left = dfs(node.left)
            right = dfs(node.right)
            left_arm = (
                left + 1
                if node.left and node.left.val == node.val
                else 0
            )
            right_arm = (
                right + 1
                if node.right and node.right.val == node.val
                else 0
            )
            self.best = max(self.best, left_arm + right_arm)
            return max(left_arm, right_arm)

        dfs(root)
        return self.best`}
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
                    code={`class Solution {
    public int longestUnivaluePath(TreeNode root) {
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

        Map<TreeNode, Integer> arm = new HashMap<>();
        int best = 0;
        for (int i = order.size() - 1; i >= 0; i--) {
            TreeNode node = order.get(i);
            int left = node.left != null && node.left.val == node.val
                ? arm.getOrDefault(node.left, 0) + 1 : 0;
            int right = node.right != null && node.right.val == node.val
                ? arm.getOrDefault(node.right, 0) + 1 : 0;
            best = Math.max(best, left + right);
            arm.put(node, Math.max(left, right));
        }
        return best;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def longestUnivaluePath(self, root):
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

        arm = {}
        best = 0
        for node in reversed(order):
            left = (
                arm.get(node.left, 0) + 1
                if node.left and node.left.val == node.val
                else 0
            )
            right = (
                arm.get(node.right, 0) + 1
                if node.right and node.right.val == node.val
                else 0
            )
            best = max(best, left + right)
            arm[node] = max(left, right)
        return best`}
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
                    code={`class Solution {
    public int pathSum(TreeNode root, int targetSum) {
        Map<Long, Integer> prefix = new HashMap<>();
        prefix.put(0L, 1);
        return dfs(root, 0L, targetSum, prefix);
    }

    private int dfs(
        TreeNode node, long running, int target, Map<Long, Integer> prefix
    ) {
        if (node == null) return 0;
        running += node.val;
        int count = prefix.getOrDefault(running - target, 0);
        prefix.merge(running, 1, Integer::sum);

        count += dfs(node.left, running, target, prefix);
        count += dfs(node.right, running, target, prefix);

        prefix.merge(running, -1, Integer::sum);
        return count;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def pathSum(self, root, targetSum):
        prefix = {0: 1}

        def dfs(node, running):
            if not node:
                return 0
            running += node.val
            count = prefix.get(running - targetSum, 0)
            prefix[running] = prefix.get(running, 0) + 1

            count += dfs(node.left, running)
            count += dfs(node.right, running)

            prefix[running] -= 1
            return count

        return dfs(root, 0)`}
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
                    code={`class Solution {
    private static class Frame {
        TreeNode node;
        long running;
        boolean exit;

        Frame(TreeNode node, long running, boolean exit) {
            this.node = node;
            this.running = running;
            this.exit = exit;
        }
    }

    public int pathSum(TreeNode root, int targetSum) {
        if (root == null) return 0;
        Map<Long, Integer> prefix = new HashMap<>();
        prefix.put(0L, 1);
        Deque<Frame> stack = new ArrayDeque<>();
        stack.push(new Frame(root, 0L, false));
        int count = 0;

        while (!stack.isEmpty()) {
            Frame frame = stack.pop();
            TreeNode node = frame.node;

            if (frame.exit) {
                prefix.merge(frame.running, -1, Integer::sum);
                continue;
            }

            long running = frame.running + node.val;
            count += prefix.getOrDefault(running - targetSum, 0);
            prefix.merge(running, 1, Integer::sum);

            stack.push(new Frame(node, running, true));
            if (node.right != null) {
                stack.push(new Frame(node.right, running, false));
            }
            if (node.left != null) {
                stack.push(new Frame(node.left, running, false));
            }
        }
        return count;
    }
}`}
                  />
                  <CodeColumn
                    lang="py"
                    code={`class Solution:
    def pathSum(self, root, targetSum):
        if not root:
            return 0
        prefix = {0: 1}
        stack = [(root, 0, False)]
        count = 0

        while stack:
            node, running, exit_frame = stack.pop()

            if exit_frame:
                prefix[running] -= 1
                continue

            running += node.val
            count += prefix.get(running - targetSum, 0)
            prefix[running] = prefix.get(running, 0) + 1

            stack.append((node, running, True))
            if node.right:
                stack.append((node.right, running, False))
            if node.left:
                stack.append((node.left, running, False))

        return count`}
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
