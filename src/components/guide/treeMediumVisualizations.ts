import type {
  TreeApproachRunner,
  TreeStep,
  TreeVizNode,
} from "./TreeVisualizer";
import { balancedTreeApproaches, buildTree } from "./treeVisualizations";
import type { TreeModelNode } from "./treeVisualizations";

type Approaches = Partial<Record<"brute" | "optimal", TreeApproachRunner>>;
type StateMap = Map<number, TreeVizNode["state"]>;
type NoteMap = Map<number, string>;

function snapshot(
  nodes: TreeModelNode[],
  states: StateMap,
  notes?: NoteMap,
): TreeVizNode[] {
  return nodes.map((node) => ({
    id: node.id,
    parentId: node.parentId,
    x: node.x,
    y: node.y,
    label: node.value,
    state: states.get(node.id) ?? "idle",
    note: notes?.get(node.id),
  }));
}

function emptyTreeStep(
  message: string,
  headline = "Empty tree",
  tag: TreeStep["tag"] = { label: "Done", tone: "info" },
): TreeStep[] {
  return [
    {
      description: message,
      nodes: [],
      variables: {},
      headline,
      tag,
      done: true,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* LeetCode 863 · All Nodes Distance K in Binary Tree                  */
/* ------------------------------------------------------------------ */

export const distanceKApproaches: Approaches = {
  optimal: {
    label: "Parent Map + BFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — one pass records every node's parent, then BFS fans out left, right and up until distance k",
    code: [
      "function distanceK(root, target, k) {",
      "  const parent = new Map();",
      "  markParents(root, null, parent);",
      "  let frontier = [target], seen = new Set([target.value]);",
      "  for (let dist = 0; frontier.length; dist++) {",
      "    if (dist === k) return frontier.map((n) => n.value);",
      "    const next = [];",
      "    for (const node of frontier) {",
      "      for (const nb of [node.left, node.right, parent.get(node)]) {",
      "        if (nb && !seen.has(nb.value)) {",
      "          seen.add(nb.value);",
      "          next.push(nb);",
      "        }",
      "      }",
      "    }",
      "    frontier = next;",
      "  }",
      "  return [];",
      "}",
      "function markParents(node, par, parent) {",
      "  if (!node) return;",
      "  if (par) parent.set(node, par);",
      "  markParents(node.left, node, parent);",
      "  markParents(node.right, node, parent);",
      "}",
    ],
    run: (values, targetA, targetB): TreeStep[] => {
      const targetValue = targetA ?? 5;
      const k = Math.max(0, Math.floor(targetB ?? 2));
      const { root, nodes } = buildTree(values);
      if (!root) return emptyTreeStep("Empty tree: no nodes to find.");

      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const targetNode = nodes.find((n) => n.value === targetValue);
      if (!targetNode) {
        return [
          {
            description: `Target ${targetValue} is not present in the level-order input.`,
            nodes: snapshot(nodes, new Map()),
            variables: { target: targetValue, k },
            headline: "Target not found",
            tag: { label: "Invalid Input", tone: "danger" },
            done: true,
          },
        ];
      }

      const steps: TreeStep[] = [];
      const parentById = new Map<number, TreeModelNode>();
      const parentStates: StateMap = new Map();
      const parentNotes: NoteMap = new Map();

      const linkEntries = () =>
        Array.from(parentById.entries()).map(([id, par]) => {
          const child = nodeById.get(id);
          return `${child?.value ?? id}\u2192${par.value}`;
        });

      const markParents = (node: TreeModelNode | null, par: TreeModelNode | null) => {
        if (!node) return;
        if (par) parentById.set(node.id, par);
        parentStates.set(node.id, "active");
        parentNotes.set(node.id, par ? `\u2191${par.value}` : "root");
        steps.push({
          description: par
            ? `Record parent[${node.value}] = ${par.value}, then continue down the tree.`
            : `Start at root ${node.value} — it has no parent to record.`,
          nodes: snapshot(nodes, parentStates, parentNotes),
          structure: { label: "parent links (node\u2192parent)", entries: linkEntries() },
          variables: {
            node: node.value,
            parent: par ? par.value : "null",
            links: parentById.size,
          },
          headline: `parent(${node.value}) = ${par ? par.value : "null"}`,
          tag: { label: "Parent Map", tone: "info" },
          codeLine: 22,
        });
        parentStates.set(node.id, "visited");
        markParents(node.left, node);
        markParents(node.right, node);
      };

      markParents(root, null);

      let frontier: TreeModelNode[] = [targetNode];
      const seen = new Set<number>([targetNode.id]);
      const distanceById = new Map<number, number>([[targetNode.id, 0]]);
      let dist = 0;

      const startStates: StateMap = new Map([[targetNode.id, "active"]]);
      const startNotes: NoteMap = new Map([[targetNode.id, "d=0"]]);
      steps.push({
        description: `Parent map is ready. Start BFS from target ${targetNode.value} at distance 0.`,
        nodes: snapshot(nodes, startStates, startNotes),
        structure: { label: "BFS frontier", entries: [targetNode.value] },
        variables: { target: targetValue, k, distance: 0 },
        headline: `BFS from ${targetNode.value}`,
        tag: { label: "Start BFS", tone: "info" },
        codeLine: 4,
      });

      while (frontier.length > 0) {
        if (dist === k) {
          const finalStates: StateMap = new Map();
          const finalNotes: NoteMap = new Map();
          distanceById.forEach((nodeDist, id) => {
            finalStates.set(id, nodeDist === dist ? "result" : "visited");
            finalNotes.set(id, `d=${nodeDist}`);
          });
          const result = frontier.map((n) => n.value);
          steps.push({
            description: `Distance ${k} reached from ${targetNode.value}. Collected nodes: [${result.join(", ")}].`,
            nodes: snapshot(nodes, finalStates, finalNotes),
            output: result,
            outputLabel: `nodes at distance ${k}`,
            structure: { label: "frontier at k", entries: result },
            variables: { target: targetValue, k, found: result.length },
            headline: `[${result.join(", ")}]`,
            tag: { label: "Done", tone: "success" },
            done: true,
            codeLine: 6,
          });
          return steps;
        }

        const next: TreeModelNode[] = [];
        const discovered: number[] = [];
        for (const node of frontier) {
          const neighbors: Array<TreeModelNode | null | undefined> = [
            node.left,
            node.right,
            parentById.get(node.id),
          ];
          for (const nb of neighbors) {
            if (nb && !seen.has(nb.id)) {
              seen.add(nb.id);
              distanceById.set(nb.id, dist + 1);
              next.push(nb);
              discovered.push(nb.value);
            }
          }
        }

        if (next.length === 0) {
          const finalStates: StateMap = new Map();
          const finalNotes: NoteMap = new Map();
          distanceById.forEach((nodeDist, id) => {
            finalStates.set(id, "visited");
            finalNotes.set(id, `d=${nodeDist}`);
          });
          steps.push({
            description: `The BFS frontier is empty before reaching distance ${k} — no node is that far from ${targetNode.value}.`,
            nodes: snapshot(nodes, finalStates, finalNotes),
            output: [],
            outputLabel: `nodes at distance ${k}`,
            structure: { label: "frontier at k", entries: [] },
            variables: { target: targetValue, k, found: 0 },
            headline: "[]",
            tag: { label: "No nodes", tone: "info" },
            done: true,
            codeLine: 18,
          });
          return steps;
        }

        const nextDist = dist + 1;
        const stepStates: StateMap = new Map();
        const stepNotes: NoteMap = new Map();
        distanceById.forEach((nodeDist, id) => {
          stepStates.set(id, nodeDist <= dist ? "visited" : "active");
          stepNotes.set(id, `d=${nodeDist}`);
        });
        const nextValues = next.map((n) => n.value);
        steps.push({
          description: `Expand distance ${dist} frontier [${frontier.map((n) => n.value).join(", ")}] → new nodes at distance ${nextDist}: [${discovered.join(", ")}].`,
          nodes: snapshot(nodes, stepStates, stepNotes),
          structure: { label: "next frontier", entries: nextValues },
          variables: {
            distance: nextDist,
            frontier: nextValues.join(", "),
            visited: seen.size,
          },
          headline: `dist ${nextDist}: [${nextValues.join(", ")}]`,
          tag: { label: "Expand", tone: "info" },
          codeLine: 12,
        });

        frontier = next;
        dist = nextDist;
      }

      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 1022 · Sum of Root To Leaf Binary Numbers                  */
/* ------------------------------------------------------------------ */

export const sumRootToLeafApproaches: Approaches = {
  optimal: {
    label: "Top-Down DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — carry the prefix value down each root-to-leaf path, shifting left for every bit",
    code: [
      "function sumRootToLeaf(node, value = 0) {",
      "  if (!node) return 0;",
      "  value = (value << 1) | node.value;",
      "  if (!node.left && !node.right) return value;",
      "  return sumRootToLeaf(node.left, value) + sumRootToLeaf(node.right, value);",
      "}",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep("Empty tree: sum = 0", "Sum = 0", {
          label: "Done",
          tone: "success",
        });
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const leaves: number[] = [];
      let total = 0;

      const dfs = (node: TreeModelNode | null, value: number, bits: string) => {
        if (!node) return;
        const bit = node.value === 1 ? 1 : 0;
        const next = (value << 1) | bit;
        const nextBits = bits + String(bit);
        states.set(node.id, "active");
        notes.set(node.id, `${nextBits}=${next}`);
        steps.push({
          description: `Enter ${node.value}: shift the prefix left and OR in ${bit} \u2192 ${nextBits}\u2082 = ${next}.`,
          nodes: snapshot(nodes, states, notes),
          structure: { label: "current bits", entries: nextBits.split("") },
          variables: { node: node.value, prefix: nextBits, value: next },
          headline: `${nextBits}\u2082 = ${next}`,
          tag: { label: "Walk", tone: "info" },
          codeLine: 3,
        });

        if (!node.left && !node.right) {
          total += next;
          leaves.push(next);
          states.set(node.id, "result");
          steps.push({
            description: `Leaf ${node.value} completes path ${nextBits}\u2082 = ${next}. Running sum = ${total}.`,
            nodes: snapshot(nodes, states, notes),
            output: [...leaves],
            outputLabel: "leaf values",
            variables: { leaf: next, total },
            headline: `+${next} = ${total}`,
            tag: { label: "Leaf", tone: "success" },
            codeLine: 4,
          });
          return;
        }

        states.set(node.id, "visited");
        dfs(node.left, next, nextBits);
        dfs(node.right, next, nextBits);
      };

      dfs(root, 0, "");
      steps.push({
        description: `All root-to-leaf paths counted — their binary values add up to ${total}.`,
        nodes: snapshot(nodes, states, notes),
        output: [...leaves],
        outputLabel: "leaf values",
        variables: { sum: total, leaves: leaves.length },
        headline: `Sum = ${total}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 5,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 337 · House Robber III                                     */
/* ------------------------------------------------------------------ */

export const houseRobberApproaches: Approaches = {
  optimal: {
    label: "Postorder Tree DP · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — every node returns [rob this node, skip this node] so each child's choice is already solved",
    code: [
      "function rob(node) {",
      "  if (!node) return [0, 0];          // [rob this, skip this]",
      "  const [lr, ls] = rob(node.left);",
      "  const [rr, rs] = rob(node.right);",
      "  const robThis = node.value + ls + rs;",
      "  const skipThis = Math.max(lr, ls) + Math.max(rr, rs);",
      "  return [robThis, skipThis];",
      "}",
      "const best = rob(root);",
      "return Math.max(best[0], best[1]);",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep("Empty tree: max = 0", "Max = 0", {
          label: "Done",
          tone: "success",
        });
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const pairs = new Map<number, { rob: number; skip: number }>();

      const dfs = (node: TreeModelNode | null): { rob: number; skip: number } => {
        if (!node) return { rob: 0, skip: 0 };
        const left = dfs(node.left);
        const right = dfs(node.right);
        const robThis = node.value + left.skip + right.skip;
        const skipThis =
          Math.max(left.rob, left.skip) + Math.max(right.rob, right.skip);
        const pair = { rob: robThis, skip: skipThis };
        pairs.set(node.id, pair);
        states.set(node.id, "active");
        notes.set(node.id, `R${robThis} S${skipThis}`);
        steps.push({
          description: `Postorder at ${node.value}: rob this node \u2192 ${node.value} + ${left.skip} + ${right.skip} = ${robThis}; skip this node \u2192 max(${left.rob}, ${left.skip}) + max(${right.rob}, ${right.skip}) = ${skipThis}.`,
          nodes: snapshot(nodes, states, notes),
          variables: { node: node.value, rob: robThis, skip: skipThis },
          headline: `rob=${robThis} \u00b7 skip=${skipThis}`,
          tag: { label: "Tree DP", tone: "info" },
          codeLine: 7,
        });
        states.set(node.id, "visited");
        return pair;
      };

      const rootPair = dfs(root);
      const best = Math.max(rootPair.rob, rootPair.skip);
      const chosen: TreeModelNode[] = [];

      const choose = (node: TreeModelNode | null, parentRobbed: boolean) => {
        if (!node) return;
        const pair = pairs.get(node.id);
        if (!pair) return;
        const take = !parentRobbed && pair.rob > pair.skip;
        if (take) chosen.push(node);
        choose(node.left, take);
        choose(node.right, take);
      };
      choose(root, false);

      const finalStates: StateMap = new Map();
      nodes.forEach((n) => finalStates.set(n.id, "visited"));
      chosen.forEach((n) => finalStates.set(n.id, "result"));
      steps.push({
        description: `Best plan takes ${chosen.length} house${chosen.length === 1 ? "" : "s"} (${chosen.map((n) => n.value).join(" + ") || "none"}) for a total of ${best}.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: chosen.map((n) => n.value),
        outputLabel: "robbed houses",
        variables: { max: best, robbed: chosen.length },
        headline: `Max = ${best}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 10,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 110 · Balanced Binary Tree                                 */
/* ------------------------------------------------------------------ */

const balancedOptimal = balancedTreeApproaches.optimal as TreeApproachRunner;

export const balancedMediumApproaches: Approaches = {
  brute: {
    label: "Brute Force (recompute heights) · O(n\u00b2)",
    complexity:
      "Time: O(n\u00b2) · Space: O(h) — every node calls height() on its subtrees, re-walking the same nodes over and over",
    code: [
      "function isBalanced(root) {",
      "  if (!root) return true;",
      "  const lh = height(root.left), rh = height(root.right);",
      "  if (Math.abs(lh - rh) > 1) return false;",
      "  return isBalanced(root.left) && isBalanced(root.right);",
      "}",
      "function height(node) {",
      "  if (!node) return 0;",
      "  return 1 + Math.max(height(node.left), height(node.right));",
      "}",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep("Empty tree is balanced", "Balanced", {
          label: "True",
          tone: "success",
        });
      }

      const steps: TreeStep[] = [];
      let checked = 0;

      const height = (node: TreeModelNode | null, scanned: Set<number>): number => {
        if (!node) return 0;
        scanned.add(node.id);
        return 1 + Math.max(height(node.left, scanned), height(node.right, scanned));
      };

      const check = (node: TreeModelNode | null): boolean => {
        if (!node) return true;
        const scanned = new Set<number>();
        const lh = height(node.left, scanned);
        const rh = height(node.right, scanned);
        const diff = Math.abs(lh - rh);
        checked++;
        const unbalanced = diff > 1;
        const stepStates: StateMap = new Map();
        scanned.forEach((id) => stepStates.set(id, "visited"));
        stepStates.set(node.id, unbalanced ? "rejected" : "active");
        const stepNotes: NoteMap = new Map([
          [node.id, `L${lh} R${rh}`],
        ]);
        steps.push({
          description: `Check ${node.value}: height(left) = ${lh}, height(right) = ${rh} \u2192 difference ${diff}. height() re-walked ${scanned.size} node${scanned.size === 1 ? "" : "s"}.`,
          nodes: snapshot(nodes, stepStates, stepNotes),
          variables: { node: node.value, left: lh, right: rh, diff },
          headline: `|${lh} - ${rh}| = ${diff}`,
          tag: unbalanced
            ? { label: "Unbalanced", tone: "danger" }
            : { label: "Balanced here", tone: "info" },
          done: unbalanced,
          codeLine: unbalanced ? 4 : 3,
        });
        if (unbalanced) return false;
        return check(node.left) && check(node.right);
      };

      const ok = check(root);
      if (ok) {
        const finalStates: StateMap = new Map();
        nodes.forEach((n) => finalStates.set(n.id, "result"));
        steps.push({
          description: `All ${checked} nodes passed the height check — the tree is height-balanced.`,
          nodes: snapshot(nodes, finalStates),
          variables: { balanced: true, nodesChecked: checked },
          headline: "Balanced",
          tag: { label: "True", tone: "success" },
          done: true,
          codeLine: 5,
        });
      }
      return steps;
    },
  },
  optimal: balancedOptimal,
};

/* ------------------------------------------------------------------ */
/* LeetCode 1372 · Longest ZigZag Path in a Binary Tree                */
/* ------------------------------------------------------------------ */

export const longestZigZagApproaches: Approaches = {
  optimal: {
    label: "Top-Down DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — carry the direction that arrived at this node and reset the length only when the next edge repeats that direction",
    code: [
      "let longest = 0;",
      "function dfs(node, cameFromLeft, length) {",
      "  if (!node) return;",
      "  longest = Math.max(longest, length);",
      "  dfs(node.left, true, cameFromLeft ? 1 : length + 1);",
      "  dfs(node.right, false, cameFromLeft ? length + 1 : 1);",
      "}",
      "dfs(root, false, 0);",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep(
          "Empty tree: longest zigzag = 0",
          "Longest = 0",
          { label: "Done", tone: "success" },
        );
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const path: TreeModelNode[] = [];
      let longest = 0;
      let bestPath: number[] = [root.id];

      const dfs = (
        node: TreeModelNode | null,
        cameFromLeft: boolean,
        length: number,
      ) => {
        if (!node) return;
        path.push(node);
        states.set(node.id, "active");
        notes.set(node.id, `len:${length}`);
        const improved = length > longest;
        if (improved) {
          longest = length;
          bestPath = path.map((n) => n.id);
        }
        const arrival =
          node === root && length === 0
            ? "starting at root"
            : cameFromLeft
              ? "arrived by going left"
              : "arrived by going right";
        steps.push({
          description: `Visit ${node.value} (${arrival}) with zigzag length ${length}.${improved ? ` New longest = ${length}.` : ""}`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "current path",
            entries: path.map((n) => n.value),
          },
          variables: { node: node.value, length, longest },
          headline: `len ${length} \u00b7 best ${longest}`,
          tag: improved
            ? { label: "New best", tone: "success" }
            : { label: "Explore", tone: "info" },
          codeLine: 4,
        });
        states.set(node.id, "visited");
        dfs(node.left, true, cameFromLeft ? 1 : length + 1);
        dfs(node.right, false, cameFromLeft ? length + 1 : 1);
        states.set(node.id, "visited");
        path.pop();
      };

      dfs(root, false, 0);

      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const finalStates: StateMap = new Map();
      nodes.forEach((n) => finalStates.set(n.id, "visited"));
      bestPath.forEach((id) => finalStates.set(id, "result"));
      const bestNodes = bestPath
        .map((id) => nodeById.get(id))
        .filter((n): n is TreeModelNode => Boolean(n));
      steps.push({
        description: `No path can be longer than ${longest} edge${longest === 1 ? "" : "s"}. Highlighted nodes form one longest zigzag path.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: bestNodes.map((n) => n.value),
        outputLabel: "longest zigzag path",
        variables: { longest, edges: longest },
        headline: `Longest = ${longest}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 8,
      });
      return steps;
    },
  },
};
