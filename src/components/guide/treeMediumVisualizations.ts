import type {
  TreeApproachRunner,
  TreeStep,
  TreeVizNode,
} from "./TreeVisualizer";
import type { TreeModelNode } from "./treeVisualizations";
import { buildTree } from "./treeVisualizations";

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

function recordParentLinks(
  nodes: TreeModelNode[],
  root: TreeModelNode,
  steps: TreeStep[],
  codeLine: number,
): Map<number, TreeModelNode> {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const parentById = new Map<number, TreeModelNode>();
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();

  const linkEntries = () =>
    Array.from(parentById.entries()).map(([id, par]) => {
      const child = nodeById.get(id);
      return `${child?.value ?? id}\u2192${par.value}`;
    });

  const markParents = (
    node: TreeModelNode | null,
    par: TreeModelNode | null,
  ) => {
    if (!node) return;
    if (par) parentById.set(node.id, par);
    states.set(node.id, "active");
    notes.set(node.id, par ? `\u2191${par.value}` : "root");
    steps.push({
      description: par
        ? `Record parent[${node.value}] = ${par.value}, then continue down the tree.`
        : `Start at root ${node.value} — it has no parent to record.`,
      nodes: snapshot(nodes, states, notes),
      structure: {
        label: "parent links (node\u2192parent)",
        entries: linkEntries(),
      },
      variables: {
        node: node.value,
        parent: par ? par.value : "null",
        links: parentById.size,
      },
      headline: `parent(${node.value}) = ${par ? par.value : "null"}`,
      tag: { label: "Parent Map", tone: "info" },
      codeLine,
    });
    states.set(node.id, "visited");
    markParents(node.left, node);
    markParents(node.right, node);
  };

  markParents(root, null);
  return parentById;
}

/* ------------------------------------------------------------------ */
/* LeetCode 863 · All Nodes Distance K in Binary Tree                  */
/* ------------------------------------------------------------------ */

export const distanceKApproaches: Approaches = {
  brute: {
    label: "Parent Map + Recursive DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — same parent links, then recurse in all directions with the previous node as the \u201cdo not turn back\u201d guard",
    explanation: [
      "Build parent[node] for every node once, so each node has up to three neighbours: left, right and parent.",
      "Call collect(target, null, k). The from parameter records the node we just came from, so it acts as the visited guard.",
      "When the remaining distance reaches 0, add the current node to the result and stop that branch.",
      "Otherwise recurse into every neighbour except from with distance - 1. A tree has no cycles, so skipping the previous node is enough to prevent loops.",
    ],
    code: [
      "function distanceK(root, target, k) {",
      "  const parent = new Map();",
      "  buildParents(root, null, parent);",
      "  const result = [];",
      "  collect(target, null, k, parent, result);",
      "  return result;",
      "}",
      "function buildParents(node, par, parent) {",
      "  if (!node) return;",
      "  parent.set(node, par);",
      "  buildParents(node.left, node, parent);",
      "  buildParents(node.right, node, parent);",
      "}",
      "function collect(node, from, distance, parent, result) {",
      "  if (!node) return;",
      "  if (distance === 0) { result.push(node.value); return; }",
      "  if (node.left !== from) collect(node.left, node, distance - 1, parent, result);",
      "  if (node.right !== from) collect(node.right, node, distance - 1, parent, result);",
      "  const up = parent.get(node);",
      "  if (up !== from) collect(up, node, distance - 1, parent, result);",
      "}",
    ],
    run: (values, targetA, targetB): TreeStep[] => {
      const targetValue = targetA ?? 5;
      const k = Math.max(0, Math.floor(targetB ?? 2));
      const { root, nodes } = buildTree(values);
      if (!root) return emptyTreeStep("Empty tree: no nodes to find.");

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
      const parentById = recordParentLinks(nodes, root, steps, 10);
      const foundIds = new Set<number>();
      const foundValues: number[] = [];

      const collect = (
        node: TreeModelNode,
        from: TreeModelNode | null,
        distance: number,
        path: TreeModelNode[],
        callLine: number,
      ) => {
        const pathIds = new Set(path.map((n) => n.id));
        const states: StateMap = new Map();
        for (const n of nodes) {
          if (foundIds.has(n.id)) states.set(n.id, "result");
          else if (n.id === node.id) {
            states.set(n.id, distance === 0 ? "result" : "active");
          } else if (pathIds.has(n.id)) states.set(n.id, "visited");
        }
        const notes: NoteMap = new Map();
        for (const n of path) notes.set(n.id, "on DFS path");
        for (const id of foundIds) notes.set(id, "in result");
        notes.set(node.id, `d=${distance}`);

        const up = parentById.get(node.id) ?? null;
        const choices: string[] = [];
        if (node.left && node.left.id !== from?.id) {
          choices.push(`left ${node.left.value}`);
        }
        if (node.right && node.right.id !== from?.id) {
          choices.push(`right ${node.right.value}`);
        }
        if (up && up.id !== from?.id) {
          choices.push(`parent ${up.value}`);
        }

        steps.push({
          description:
            distance === 0
              ? `collect(${node.value}, from ${from ? from.value : "null"}, 0): distance is 0 \u2014 add ${node.value} to the result.`
              : `collect(${node.value}, from ${from ? from.value : "null"}, ${distance}): try ${choices.length > 0 ? choices.join(", ") : "no unvisited neighbours"}.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "DFS path",
            entries: path.map((n) => n.value),
          },
          variables: {
            node: node.value,
            from: from ? from.value : "null",
            remaining: distance,
            found: foundIds.size + (distance === 0 ? 1 : 0),
          },
          headline:
            distance === 0
              ? `+${node.value} (d=0)`
              : `${node.value}: ${distance} hop${distance === 1 ? "" : "s"} left`,
          tag:
            distance === 0
              ? { label: "Found", tone: "success" }
              : { label: "Collect", tone: "info" },
          codeLine: distance === 0 ? 16 : callLine,
        });

        if (distance === 0) {
          foundIds.add(node.id);
          foundValues.push(node.value);
          return;
        }

        const nextDistance = distance - 1;
        if (node.left && node.left.id !== from?.id) {
          collect(node.left, node, nextDistance, [...path, node.left], 17);
        }
        if (node.right && node.right.id !== from?.id) {
          collect(node.right, node, nextDistance, [...path, node.right], 18);
        }
        if (up && up.id !== from?.id) {
          collect(up, node, nextDistance, [...path, up], 20);
        }
      };

      collect(targetNode, null, k, [targetNode], 5);

      const finalStates: StateMap = new Map();
      for (const n of nodes) {
        finalStates.set(n.id, foundIds.has(n.id) ? "result" : "visited");
      }
      const finalNotes: NoteMap = new Map();
      for (const id of foundIds) finalNotes.set(id, "d=0");
      steps.push({
        description:
          foundValues.length > 0
            ? `Recursive DFS finished \u2014 collected [${foundValues.join(", ")}] exactly ${k} hop${k === 1 ? "" : "s"} from ${targetNode.value}.`
            : `No node is exactly ${k} hop${k === 1 ? "" : "s"} from ${targetNode.value}.`,
        nodes: snapshot(nodes, finalStates, finalNotes),
        output: [...foundValues],
        outputLabel: `nodes at distance ${k}`,
        structure: { label: "result", entries: [...foundValues] },
        variables: {
          target: targetNode.value,
          k,
          found: foundValues.length,
        },
        headline: `[${foundValues.join(", ")}]`,
        tag:
          foundValues.length > 0
            ? { label: "Done", tone: "success" }
            : { label: "No nodes", tone: "info" },
        done: true,
        codeLine: 6,
      });
      return steps;
    },
  },
  optimal: {
    label: "Parent Map + Iterative BFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — one pass records every node's parent, then BFS fans out left, right and up until distance k",
    explanation: [
      "A binary tree only points downward, so first record parent[node] for every node. Now each node has up to three neighbours: left, right and parent.",
      "Start BFS from the target. The frontier at distance d contains every node reachable in exactly d hops.",
      "The visited set is essential: without it, moving from a child back to its parent would loop forever.",
      "When d === k, the current frontier is the answer. If the frontier empties first, no node is exactly k hops away.",
    ],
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
      const parentById = recordParentLinks(nodes, root, steps, 22);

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
  brute: {
    label: "Recursive Top-Down DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — carry the prefix value down each root-to-leaf path, shifting left for every bit",
    explanation: [
      "Pass the binary prefix down the recursion: value = (value << 1) | node.value. Each edge appends one bit.",
      "At a leaf, the prefix is the complete binary number for that root-to-leaf path.",
      "A non-leaf returns the sum of the values returned by its left and right children.",
      "No extra data structure is needed; the call stack stores the current path.",
    ],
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
        const bit = node.value;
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
  optimal: {
    label: "Iterative Stack · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — each stack frame carries a node and the binary prefix of its parent",
    explanation: [
      "Use an explicit stack of [node, prefix] pairs instead of recursive calls.",
      "Pop a frame, shift the parent prefix left and OR in the node's bit to get this node's value.",
      "At a leaf, add that value to the total. Otherwise push the right child then the left child so the left subtree is processed first.",
      "Every node is pushed and popped exactly once, so the work is O(n) with the stack bounded by the tree height.",
    ],
    code: [
      "function sumRootToLeaf(root) {",
      "  if (!root) return 0;",
      "  let total = 0;",
      "  const stack = [[root, 0]];",
      "  while (stack.length) {",
      "    const [node, prefix] = stack.pop();",
      "    const value = (prefix << 1) | node.value;",
      "    if (!node.left && !node.right) {",
      "      total += value;",
      "      continue;",
      "    }",
      "    if (node.right) stack.push([node.right, value]);",
      "    if (node.left) stack.push([node.left, value]);",
      "  }",
      "  return total;",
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
      const leafIds = new Set<number>();
      let total = 0;
      const stack: Array<[TreeModelNode, number]> = [[root, 0]];

      while (stack.length > 0) {
        const [node, prefix] = stack.pop() as [TreeModelNode, number];
        const value = (prefix << 1) | node.value;
        states.set(node.id, "active");
        notes.set(node.id, `P${value}`);
        const isLeaf = !node.left && !node.right;

        if (isLeaf) {
          total += value;
          leaves.push(value);
          leafIds.add(node.id);
          states.set(node.id, "result");
          steps.push({
            description: `Pop ${node.value} with parent prefix ${prefix}: (${prefix} << 1) | ${node.value} = ${value}. Leaf \u2192 total becomes ${total}.`,
            nodes: snapshot(nodes, states, notes),
            output: [...leaves],
            outputLabel: "leaf values",
            structure: {
              label: "stack after pop",
              entries: stack.map(([n, p]) => `${n.value}\u2190${p}`),
            },
            variables: { node: node.value, prefix, value, total },
            headline: `Leaf ${value} \u00b7 Sum = ${total}`,
            tag: { label: "Leaf", tone: "success" },
            codeLine: 9,
          });
          continue;
        }

        if (node.right) stack.push([node.right, value]);
        if (node.left) stack.push([node.left, value]);
        steps.push({
          description: `Pop ${node.value} with parent prefix ${prefix}: (${prefix} << 1) | ${node.value} = ${value}. Push right then left child with prefix ${value}.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "stack after push (top last)",
            entries: stack.map(([n, p]) => `${n.value}\u2190${p}`),
          },
          variables: {
            node: node.value,
            prefix,
            value,
            stackSize: stack.length,
          },
          headline: `${node.value}: prefix ${value}`,
          tag: { label: "Stack", tone: "info" },
          codeLine: node.left ? 13 : 12,
        });
        states.set(node.id, "visited");
      }

      const finalStates: StateMap = new Map();
      for (const n of nodes) {
        finalStates.set(n.id, leafIds.has(n.id) ? "result" : "visited");
      }
      steps.push({
        description: `Stack is empty — the leaf values add up to ${total}.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: [...leaves],
        outputLabel: "leaf values",
        variables: { sum: total, leaves: leaves.length },
        headline: `Sum = ${total}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 15,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 337 · House Robber III                                     */
/* ------------------------------------------------------------------ */

export const houseRobberApproaches: Approaches = {
  brute: {
    label: "Recursive Tree DP · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — every node returns [rob this node, skip this node] so each child's choice is already solved",
    explanation: [
      "Define two states for every node: rob = best amount if this node is robbed, skip = best amount if it is not.",
      "If we rob this node, both children must be skipped: node.value + left.skip + right.skip.",
      "If we skip this node, each child may be robbed or skipped: max(left.rob, left.skip) + max(right.rob, right.skip).",
      "Postorder returns both values up the tree, so a parent never needs to revisit a solved subtree.",
    ],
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

      const dfs = (
        node: TreeModelNode | null,
      ): { rob: number; skip: number } => {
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
      for (const n of nodes) finalStates.set(n.id, "visited");
      for (const n of chosen) finalStates.set(n.id, "result");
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
  optimal: {
    label: "Iterative Postorder DP · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — collect a postorder sequence with a stack, then fill each node's pair bottom-up",
    explanation: [
      "First walk the tree with an explicit stack and record every node in an order list.",
      "Process the list in reverse so both children are solved before their parent.",
      "For each node, look up the children's [rob, skip] pairs in a map and compute this node's rob = value + left.skip + right.skip and skip = max(left) + max(right).",
      "Store the pair in the map and move upward. The root's pair at the end gives the answer without recursion.",
    ],
    code: [
      "function rob(root) {",
      "  if (!root) return 0;",
      "  const order = [], stack = [root];",
      "  while (stack.length) {",
      "    const node = stack.pop();",
      "    order.push(node);",
      "    if (node.left) stack.push(node.left);",
      "    if (node.right) stack.push(node.right);",
      "  }",
      "  const dp = new Map();",
      "  for (let i = order.length - 1; i >= 0; i--) {",
      "    const node = order[i];",
      "    const [lr, ls] = dp.get(node.left) ?? [0, 0];",
      "    const [rr, rs] = dp.get(node.right) ?? [0, 0];",
      "    const robThis = node.value + ls + rs;",
      "    const skipThis = Math.max(lr, ls) + Math.max(rr, rs);",
      "    dp.set(node, [robThis, skipThis]);",
      "  }",
      "  return Math.max(...dp.get(root));",
      "}",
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
      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const order: TreeModelNode[] = [];
      const stack: TreeModelNode[] = [root];

      while (stack.length > 0) {
        const node = stack.pop() as TreeModelNode;
        order.push(node);
        states.set(node.id, "active");
        steps.push({
          description: `Collect ${node.value} for the postorder list; its children are pushed next.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "collected order (reversed next)",
            entries: order.map((n) => n.value),
          },
          variables: { node: node.value, collected: order.length },
          headline: `collected ${order.length} / ${nodes.length}`,
          tag: { label: "Build order", tone: "info" },
          codeLine: 6,
        });
        states.set(node.id, "visited");
        if (node.left) stack.push(node.left);
        if (node.right) stack.push(node.right);
      }

      const dp = new Map<number, { rob: number; skip: number }>();
      const pairOf = (node: TreeModelNode | null) =>
        node ? (dp.get(node.id) ?? { rob: 0, skip: 0 }) : { rob: 0, skip: 0 };

      for (let i = order.length - 1; i >= 0; i--) {
        const node = order[i];
        const left = pairOf(node.left);
        const right = pairOf(node.right);
        const robThis = node.value + left.skip + right.skip;
        const skipThis =
          Math.max(left.rob, left.skip) + Math.max(right.rob, right.skip);
        dp.set(node.id, { rob: robThis, skip: skipThis });
        states.set(node.id, "active");
        notes.set(node.id, `R${robThis} S${skipThis}`);
        steps.push({
          description: `Process ${node.value} after its children: rob this node \u2192 ${node.value} + ${left.skip} + ${right.skip} = ${robThis}; skip this node \u2192 max(${left.rob}, ${left.skip}) + max(${right.rob}, ${right.skip}) = ${skipThis}.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "dp map",
            entries: Array.from(dp.entries()).map(([id, pair]) => {
              const n = nodeById.get(id);
              return `${n?.value ?? id}:R${pair.rob} S${pair.skip}`;
            }),
          },
          variables: { node: node.value, rob: robThis, skip: skipThis },
          headline: `rob=${robThis} \u00b7 skip=${skipThis}`,
          tag: { label: "Tree DP", tone: "info" },
          codeLine: 17,
        });
        states.set(node.id, "visited");
      }

      const rootPair = dp.get(root.id) ?? { rob: 0, skip: 0 };
      const best = Math.max(rootPair.rob, rootPair.skip);
      const chosen: TreeModelNode[] = [];
      const choose = (node: TreeModelNode | null, parentRobbed: boolean) => {
        if (!node) return;
        const pair = dp.get(node.id);
        if (!pair) return;
        const take = !parentRobbed && pair.rob > pair.skip;
        if (take) chosen.push(node);
        choose(node.left, take);
        choose(node.right, take);
      };
      choose(root, false);

      const finalStates: StateMap = new Map();
      for (const n of nodes) finalStates.set(n.id, "visited");
      for (const n of chosen) finalStates.set(n.id, "result");
      steps.push({
        description: `Bottom-up DP finished: best plan takes ${chosen.length} house${chosen.length === 1 ? "" : "s"} (${chosen.map((n) => n.value).join(" + ") || "none"}) for a total of ${best}.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: chosen.map((n) => n.value),
        outputLabel: "robbed houses",
        variables: { max: best, robbed: chosen.length },
        headline: `Max = ${best}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 19,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 687 · Longest Univalue Path                                */
/* ------------------------------------------------------------------ */

function univaluePathNodes(
  center: TreeModelNode,
  leftArm: number,
  rightArm: number,
): TreeModelNode[] {
  const path: TreeModelNode[] = [center];
  let cursor = center;
  for (let i = 0; i < leftArm && cursor.left; i++) {
    cursor = cursor.left;
    path.push(cursor);
  }
  cursor = center;
  for (let i = 0; i < rightArm && cursor.right; i++) {
    cursor = cursor.right;
    path.push(cursor);
  }
  return path;
}

export const longestUnivaluePathApproaches: Approaches = {
  brute: {
    label: "Recursive Postorder DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — each node returns one same-value arm, and the best path through a node joins its left and right arms",
    explanation: [
      "dfs(node) returns the length, in edges, of the longest same-value arm that starts at this node and goes straight down.",
      "A child only contributes to that arm when its value equals the current node's value; otherwise its arm is cut to 0.",
      "The answer through this node is leftArm + rightArm — a path that bends once at this node.",
      "The parent may only continue one arm, so the function returns max(leftArm, rightArm), not the bent path.",
    ],
    code: [
      "let best = 0;",
      "function dfs(node) {",
      "  if (!node) return 0;",
      "  const left = dfs(node.left);",
      "  const right = dfs(node.right);",
      "  const leftArm =",
      "    node.left && node.left.value === node.value ? left + 1 : 0;",
      "  const rightArm =",
      "    node.right && node.right.value === node.value ? right + 1 : 0;",
      "  best = Math.max(best, leftArm + rightArm);",
      "  return Math.max(leftArm, rightArm);",
      "}",
      "dfs(root);",
      "return best;",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep(
          "Empty tree: longest univalue path = 0",
          "Longest = 0",
          {
            label: "Done",
            tone: "success",
          },
        );
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      let best = 0;
      let bestCenter: TreeModelNode = root;
      let bestLeft = 0;
      let bestRight = 0;

      const dfs = (node: TreeModelNode | null): number => {
        if (!node) return 0;

        states.set(node.id, "active");
        notes.set(node.id, "solve children");
        steps.push({
          description: `Enter ${node.value}: solve both children first, then decide which same-value arm can continue upward.`,
          nodes: snapshot(nodes, states, notes),
          variables: { node: node.value },
          headline: `visit ${node.value}`,
          tag: { label: "Postorder", tone: "info" },
          codeLine: 2,
        });

        const left = dfs(node.left);
        const right = dfs(node.right);
        const leftArm =
          node.left && node.left.value === node.value ? left + 1 : 0;
        const rightArm =
          node.right && node.right.value === node.value ? right + 1 : 0;
        const throughNode = leftArm + rightArm;

        if (throughNode > best) {
          best = throughNode;
          bestCenter = node;
          bestLeft = leftArm;
          bestRight = rightArm;
        }

        states.set(node.id, "visited");
        notes.set(node.id, `arm ${Math.max(leftArm, rightArm)}`);
        steps.push({
          description: `At ${node.value}: left arm ${leftArm}, right arm ${rightArm}. A path bending here has length ${throughNode}; return the longer single arm (${Math.max(leftArm, rightArm)}) to the parent.`,
          nodes: snapshot(nodes, states, notes),
          variables: {
            node: node.value,
            leftArm,
            rightArm,
            throughNode,
            best,
          },
          headline: `bend ${throughNode} · best ${best}`,
          tag: { label: "Combine arms", tone: "info" },
          codeLine: 10,
        });
        return Math.max(leftArm, rightArm);
      };

      dfs(root);

      const path = univaluePathNodes(bestCenter, bestLeft, bestRight);
      const pathIds = new Set(path.map((node) => node.id));
      const finalStates: StateMap = new Map();
      for (const node of nodes) {
        finalStates.set(node.id, pathIds.has(node.id) ? "result" : "visited");
      }
      steps.push({
        description:
          best > 0
            ? `Longest univalue path is ${path.map((node) => node.value).join(" → ")} with ${best} edge${best === 1 ? "" : "s"}.`
            : `No two adjacent nodes share a value, so the longest path is a single node with length 0.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: path.map((node) => node.value),
        outputLabel: "best path",
        variables: { best, edges: best },
        headline: `Longest = ${best}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 13,
      });
      return steps;
    },
  },
  optimal: {
    label: "Iterative Postorder · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — build a postorder list with a stack, then store one arm length per node bottom-up",
    explanation: [
      "Collect every node in postorder with an explicit stack, then walk the list in reverse.",
      "Children are processed before their parent, so the arm length of each child is already in a map.",
      "For each node, extend a child's arm only when the child's value matches the node's value.",
      "Record the best leftArm + rightArm and store max(leftArm, rightArm) as this node's arm for its parent.",
    ],
    code: [
      "function longestUnivaluePath(root) {",
      "  if (!root) return 0;",
      "  const order = [], stack = [root];",
      "  while (stack.length) {",
      "    const node = stack.pop();",
      "    order.push(node);",
      "    if (node.left) stack.push(node.left);",
      "    if (node.right) stack.push(node.right);",
      "  }",
      "  const arm = new Map();",
      "  let best = 0;",
      "  for (let i = order.length - 1; i >= 0; i--) {",
      "    const node = order[i];",
      "    const left =",
      "      node.left && node.left.value === node.value",
      "        ? (arm.get(node.left) ?? 0) + 1 : 0;",
      "    const right =",
      "      node.right && node.right.value === node.value",
      "        ? (arm.get(node.right) ?? 0) + 1 : 0;",
      "    best = Math.max(best, left + right);",
      "    arm.set(node, Math.max(left, right));",
      "  }",
      "  return best;",
      "}",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep(
          "Empty tree: longest univalue path = 0",
          "Longest = 0",
          {
            label: "Done",
            tone: "success",
          },
        );
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const nodeById = new Map(nodes.map((node) => [node.id, node]));
      const order: TreeModelNode[] = [];
      const stack: TreeModelNode[] = [root];

      while (stack.length > 0) {
        const node = stack.pop() as TreeModelNode;
        order.push(node);
        states.set(node.id, "active");
        steps.push({
          description: `Collect ${node.value} for the postorder list; its children are pushed next.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "collected order (reversed next)",
            entries: order.map((entry) => entry.value),
          },
          variables: { node: node.value, collected: order.length },
          headline: `collected ${order.length} / ${nodes.length}`,
          tag: { label: "Build order", tone: "info" },
          codeLine: 6,
        });
        states.set(node.id, "visited");
        if (node.left) stack.push(node.left);
        if (node.right) stack.push(node.right);
      }

      const arms = new Map<number, number>();
      let best = 0;
      let bestCenter: TreeModelNode = root;
      let bestLeft = 0;
      let bestRight = 0;

      for (let i = order.length - 1; i >= 0; i--) {
        const node = order[i];
        const leftArm =
          node.left && node.left.value === node.value
            ? (arms.get(node.left.id) ?? 0) + 1
            : 0;
        const rightArm =
          node.right && node.right.value === node.value
            ? (arms.get(node.right.id) ?? 0) + 1
            : 0;
        const throughNode = leftArm + rightArm;

        if (throughNode > best) {
          best = throughNode;
          bestCenter = node;
          bestLeft = leftArm;
          bestRight = rightArm;
        }

        arms.set(node.id, Math.max(leftArm, rightArm));
        states.set(node.id, "active");
        notes.set(node.id, `arm ${Math.max(leftArm, rightArm)}`);
        steps.push({
          description: `Process ${node.value} after its children: left arm ${leftArm}, right arm ${rightArm}. Path bending here has length ${throughNode}; store arm ${Math.max(leftArm, rightArm)} for the parent.`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "arm map",
            entries: Array.from(arms.entries()).map(([id, arm]) => {
              const entry = nodeById.get(id);
              return `${entry?.value ?? id}:${arm}`;
            }),
          },
          variables: {
            node: node.value,
            leftArm,
            rightArm,
            throughNode,
            best,
          },
          headline: `bend ${throughNode} · best ${best}`,
          tag: { label: "Combine arms", tone: "info" },
          codeLine: 20,
        });
        states.set(node.id, "visited");
      }

      const path = univaluePathNodes(bestCenter, bestLeft, bestRight);
      const pathIds = new Set(path.map((node) => node.id));
      const finalStates: StateMap = new Map();
      for (const node of nodes) {
        finalStates.set(node.id, pathIds.has(node.id) ? "result" : "visited");
      }
      steps.push({
        description:
          best > 0
            ? `Bottom-up pass finished: longest univalue path is ${path.map((node) => node.value).join(" → ")} with ${best} edge${best === 1 ? "" : "s"}.`
            : `No two adjacent nodes share a value, so the longest path is a single node with length 0.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: path.map((node) => node.value),
        outputLabel: "best path",
        variables: { best, edges: best },
        headline: `Longest = ${best}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 22,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 437 · Path Sum III                                         */
/* ------------------------------------------------------------------ */

export const pathSumIIIAproaches: Approaches = {
  brute: {
    label: "Recursive Prefix-Sum DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — one prefix-sum lookup per node counts every downward path ending there without re-walking the branch",
    explanation: [
      "A downward path ending at the current node has sum target exactly when an ancestor prefix equals runningSum - target.",
      "Keep a map of how many times each prefix sum has appeared on the current root-to-node path, seeded with 0 → 1 for paths that start at the root.",
      "Add the current running sum before descending, then remove it when backtracking so sibling subtrees cannot see it.",
      "Each node contributes the number of matching prefixes, so the total is the number of valid paths.",
    ],
    code: [
      "let count = 0;",
      "const prefix = new Map([[0, 1]]);",
      "function dfs(node, running) {",
      "  if (!node) return;",
      "  running += node.value;",
      "  count += prefix.get(running - target) ?? 0;",
      "  prefix.set(running, (prefix.get(running) ?? 0) + 1);",
      "  dfs(node.left, running);",
      "  dfs(node.right, running);",
      "  prefix.set(running, prefix.get(running) - 1);",
      "}",
      "dfs(root, 0);",
      "return count;",
    ],
    run: (values, targetA): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      const target = targetA ?? 8;
      if (!root) {
        return emptyTreeStep(
          `Empty tree: 0 paths sum to ${target}`,
          "Paths = 0",
          {
            label: "Done",
            tone: "success",
          },
        );
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const prefix = new Map<number, number>([[0, 1]]);
      const pathNodes: TreeModelNode[] = [];
      const matchedIds = new Set<number>();
      let count = 0;

      const prefixEntries = () =>
        Array.from(prefix.entries())
          .filter(([, hits]) => hits > 0)
          .map(([sum, hits]) => `${sum}×${hits}`);

      const markMatch = (node: TreeModelNode) => {
        let sum = 0;
        for (let i = pathNodes.length - 1; i >= 0; i--) {
          sum += pathNodes[i].value;
          if (sum === target) {
            for (let j = i; j < pathNodes.length; j++) {
              matchedIds.add(pathNodes[j].id);
            }
          }
        }
        return node;
      };

      const dfs = (node: TreeModelNode | null, running: number): void => {
        if (!node) return;

        const nextRunning = running + node.value;
        pathNodes.push(node);
        const complement = nextRunning - target;
        const hits = prefix.get(complement) ?? 0;
        count += hits;
        if (hits > 0) markMatch(node);
        prefix.set(nextRunning, (prefix.get(nextRunning) ?? 0) + 1);

        for (const pathNode of pathNodes) {
          states.set(pathNode.id, "active");
        }
        notes.set(node.id, `sum ${nextRunning}`);
        steps.push({
          description:
            hits > 0
              ? `At ${node.value}: running sum ${nextRunning}; prefix ${complement} appears ${hits} time${hits === 1 ? "" : "s"}, so ${hits} new path${hits === 1 ? "" : "s"} end here. Total = ${count}.`
              : `At ${node.value}: running sum ${nextRunning}; prefix ${complement} is absent, so no path ends here. Total = ${count}.`,
          nodes: snapshot(nodes, states, notes),
          structure: { label: "prefix map", entries: prefixEntries() },
          variables: {
            node: node.value,
            running: nextRunning,
            need: complement,
            hits,
            count,
          },
          headline: `running ${nextRunning} · count ${count}`,
          tag:
            hits > 0
              ? {
                  label: `${hits} path${hits === 1 ? "" : "s"} found`,
                  tone: "success",
                }
              : { label: "No match", tone: "info" },
          codeLine: 5,
        });

        dfs(node.left, nextRunning);
        dfs(node.right, nextRunning);

        prefix.set(nextRunning, (prefix.get(nextRunning) ?? 1) - 1);
        pathNodes.pop();
        if (pathNodes.length > 0) {
          for (const pathNode of pathNodes) {
            states.set(pathNode.id, "active");
          }
        }
        states.set(node.id, "visited");
        steps.push({
          description: `Leave ${node.value}: remove prefix ${nextRunning} so the next sibling branch starts from the correct ancestor path.`,
          nodes: snapshot(nodes, states, notes),
          structure: { label: "prefix map", entries: prefixEntries() },
          variables: { node: node.value, running: nextRunning, count },
          headline: `backtrack · count ${count}`,
          tag: { label: "Backtrack", tone: "info" },
          codeLine: 9,
        });
      };

      dfs(root, 0);

      const finalStates: StateMap = new Map();
      for (const node of nodes) {
        finalStates.set(
          node.id,
          matchedIds.has(node.id) ? "result" : "visited",
        );
      }
      steps.push({
        description: `Every downward path was counted: ${count} path${count === 1 ? "" : "s"} sum to ${target}.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: [count],
        outputLabel: "paths found",
        variables: { target, count },
        headline: `Paths = ${count}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 12,
      });
      return steps;
    },
  },
  optimal: {
    label: "Iterative Prefix-Sum DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — an explicit enter/exit stack replaces recursion while the prefix map still removes sums on the way out",
    explanation: [
      "Each node gets two frames: an enter frame that adds its value and checks the complement, and an exit frame that removes the prefix.",
      "The stack is pushed in reverse order (exit, right, left) so the traversal matches recursive preorder.",
      "A path stack mirrors the active frames; it is used only to highlight the current root-to-node branch.",
      "The prefix map must be decremented on exit, or paths from a finished sibling would be counted again.",
    ],
    code: [
      "function pathSum(root, target) {",
      "  if (!root) return 0;",
      "  const prefix = new Map([[0, 1]]);",
      "  const stack = [{ node: root, running: 0, exit: false }];",
      "  const path = [];",
      "  let count = 0;",
      "  while (stack.length) {",
      "    const frame = stack.pop();",
      "    const node = frame.node;",
      "    if (frame.exit) {",
      "      prefix.set(frame.running, prefix.get(frame.running) - 1);",
      "      path.pop();",
      "      continue;",
      "    }",
      "    const running = frame.running + node.value;",
      "    path.push(node);",
      "    count += prefix.get(running - target) ?? 0;",
      "    prefix.set(running, (prefix.get(running) ?? 0) + 1);",
      "    stack.push({ node, running, exit: true });",
      "    if (node.right) {",
      "      stack.push({ node: node.right, running, exit: false });",
      "    }",
      "    if (node.left) {",
      "      stack.push({ node: node.left, running, exit: false });",
      "    }",
      "  }",
      "  return count;",
      "}",
    ],
    run: (values, targetA): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      const target = targetA ?? 8;
      if (!root) {
        return emptyTreeStep(
          `Empty tree: 0 paths sum to ${target}`,
          "Paths = 0",
          {
            label: "Done",
            tone: "success",
          },
        );
      }

      interface Frame {
        node: TreeModelNode;
        running: number;
        exit: boolean;
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const prefix = new Map<number, number>([[0, 1]]);
      const pathNodes: TreeModelNode[] = [];
      const matchedIds = new Set<number>();
      const stack: Frame[] = [{ node: root, running: 0, exit: false }];
      let count = 0;

      const prefixEntries = () =>
        Array.from(prefix.entries())
          .filter(([, hits]) => hits > 0)
          .map(([sum, hits]) => `${sum}×${hits}`);

      const markMatch = () => {
        let sum = 0;
        for (let i = pathNodes.length - 1; i >= 0; i--) {
          sum += pathNodes[i].value;
          if (sum === target) {
            for (let j = i; j < pathNodes.length; j++) {
              matchedIds.add(pathNodes[j].id);
            }
          }
        }
      };

      while (stack.length > 0) {
        const frame = stack.pop() as Frame;
        const node = frame.node;

        if (frame.exit) {
          prefix.set(frame.running, (prefix.get(frame.running) ?? 1) - 1);
          pathNodes.pop();
          for (const pathNode of pathNodes) {
            states.set(pathNode.id, "active");
          }
          states.set(node.id, "visited");
          steps.push({
            description: `Leave ${node.value}: remove prefix ${frame.running} so finished branches no longer affect the count.`,
            nodes: snapshot(nodes, states, notes),
            structure: { label: "prefix map", entries: prefixEntries() },
            variables: { node: node.value, running: frame.running, count },
            headline: `backtrack · count ${count}`,
            tag: { label: "Backtrack", tone: "info" },
            codeLine: 11,
          });
          continue;
        }

        const running = frame.running + node.value;
        pathNodes.push(node);
        const complement = running - target;
        const hits = prefix.get(complement) ?? 0;
        count += hits;
        if (hits > 0) markMatch();
        prefix.set(running, (prefix.get(running) ?? 0) + 1);

        for (const pathNode of pathNodes) {
          states.set(pathNode.id, "active");
        }
        notes.set(node.id, `sum ${running}`);
        steps.push({
          description:
            hits > 0
              ? `Enter ${node.value}: running sum ${running}; prefix ${complement} appears ${hits} time${hits === 1 ? "" : "s"}, so ${hits} new path${hits === 1 ? "" : "s"} end here. Total = ${count}.`
              : `Enter ${node.value}: running sum ${running}; prefix ${complement} is absent, so no path ends here. Total = ${count}.`,
          nodes: snapshot(nodes, states, notes),
          structure: { label: "prefix map", entries: prefixEntries() },
          variables: {
            node: node.value,
            running,
            need: complement,
            hits,
            count,
          },
          headline: `running ${running} · count ${count}`,
          tag:
            hits > 0
              ? {
                  label: `${hits} path${hits === 1 ? "" : "s"} found`,
                  tone: "success",
                }
              : { label: "No match", tone: "info" },
          codeLine: 17,
        });

        stack.push({ node, running, exit: true });
        if (node.right) {
          stack.push({ node: node.right, running, exit: false });
        }
        if (node.left) {
          stack.push({ node: node.left, running, exit: false });
        }
      }

      const finalStates: StateMap = new Map();
      for (const node of nodes) {
        finalStates.set(
          node.id,
          matchedIds.has(node.id) ? "result" : "visited",
        );
      }
      steps.push({
        description: `Iterative prefix-sum DFS finished: ${count} downward path${count === 1 ? "" : "s"} sum to ${target}.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: [count],
        outputLabel: "paths found",
        variables: { target, count },
        headline: `Paths = ${count}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 28,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 110 · Balanced Binary Tree                                 */
/* ------------------------------------------------------------------ */

export const balancedMediumApproaches: Approaches = {
  brute: {
    label: "Recursive Bottom-Up Height · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — checkHeight returns the subtree height, or -1 as soon as any child is unbalanced",
    explanation: [
      "checkHeight(node) returns the height of a subtree when it is balanced, and -1 when it is not.",
      "First recurse into the left child. If it returns -1, propagate -1 immediately without visiting the rest.",
      "Recurse into the right child with the same early exit, then compare the two heights.",
      "If |left - right| > 1 return -1; otherwise return 1 + max(left, right) to the parent.",
    ],
    code: [
      "function isBalanced(root) {",
      "  return checkHeight(root) !== -1;",
      "}",
      "function checkHeight(node) {",
      "  if (!node) return 0;",
      "  const left = checkHeight(node.left);",
      "  if (left === -1) return -1;",
      "  const right = checkHeight(node.right);",
      "  if (right === -1) return -1;",
      "  if (Math.abs(left - right) > 1) return -1;",
      "  return 1 + Math.max(left, right);",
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
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();

      const checkHeight = (node: TreeModelNode | null): number => {
        if (!node) return 0;

        states.set(node.id, "active");
        notes.set(node.id, "check");
        steps.push({
          description: `Check ${node.value}: solve the left subtree first.`,
          nodes: snapshot(nodes, states, notes),
          variables: { node: node.value },
          headline: `check ${node.value}`,
          tag: { label: "Postorder", tone: "info" },
          codeLine: 6,
        });

        const left = checkHeight(node.left);
        if (left === -1) {
          states.set(node.id, "rejected");
          return -1;
        }

        const right = checkHeight(node.right);
        if (right === -1) {
          states.set(node.id, "rejected");
          return -1;
        }

        const diff = Math.abs(left - right);
        if (diff > 1) {
          states.set(node.id, "rejected");
          notes.set(node.id, `L${left} R${right}`);
          steps.push({
            description: `Unbalanced at ${node.value}: |${left} - ${right}| = ${diff} > 1 → return -1.`,
            nodes: snapshot(nodes, states, notes),
            variables: { node: node.value, left, right, diff },
            headline: "Unbalanced · return -1",
            tag: { label: "False", tone: "danger" },
            done: true,
            codeLine: 10,
          });
          return -1;
        }

        const height = 1 + Math.max(left, right);
        states.set(node.id, "result");
        notes.set(node.id, `h=${height}`);
        steps.push({
          description: `At ${node.value}: left height ${left}, right height ${right}, difference ${diff} <= 1 → return height ${height}.`,
          nodes: snapshot(nodes, states, notes),
          variables: { node: node.value, left, right, diff, height },
          headline: `h(${node.value}) = ${height}`,
          tag: { label: "Balanced here", tone: "info" },
          codeLine: 11,
        });
        return height;
      };

      if (checkHeight(root) !== -1) {
        const finalStates: StateMap = new Map();
        for (const node of nodes) finalStates.set(node.id, "result");
        steps.push({
          description:
            "Every node's left and right subtree heights differ by at most 1 — the tree is height-balanced.",
          nodes: snapshot(nodes, finalStates, notes),
          variables: { balanced: true },
          headline: "Balanced",
          tag: { label: "True", tone: "success" },
          done: true,
          codeLine: 2,
        });
      }
      return steps;
    },
  },
  optimal: {
    label: "Iterative Stack + Height Map · O(n)",
    complexity:
      "Time: O(n) · Space: O(n) — peek the top of a stack, descend until both children have heights, then store this node's height",
    explanation: [
      "Keep a stack whose top is the node currently being processed, plus a map of finished heights.",
      "If the top node has a left child without a height, push the left child; else if the right child lacks a height, push it.",
      "Once both children are in the map, pop the node, compare their heights, and return false immediately if they differ by more than 1.",
      "Otherwise store 1 + max(left, right) for the node and continue until the stack is empty.",
    ],
    code: [
      "function isBalanced(root) {",
      "  if (!root) return true;",
      "  const height = new Map();",
      "  const stack = [root];",
      "  while (stack.length) {",
      "    const node = stack[stack.length - 1];",
      "    if (node.left && !height.has(node.left)) {",
      "      stack.push(node.left);",
      "    } else if (node.right && !height.has(node.right)) {",
      "      stack.push(node.right);",
      "    } else {",
      "      stack.pop();",
      "      const lh = height.get(node.left) ?? 0;",
      "      const rh = height.get(node.right) ?? 0;",
      "      if (Math.abs(lh - rh) > 1) return false;",
      "      height.set(node, 1 + Math.max(lh, rh));",
      "    }",
      "  }",
      "  return true;",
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
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      const nodeById = new Map(nodes.map((node) => [node.id, node]));
      const heights = new Map<number, number>();
      const stack: TreeModelNode[] = [root];

      const heightEntries = () =>
        Array.from(heights.entries()).map(([id, height]) => {
          const node = nodeById.get(id);
          return `${node?.value ?? id}:${height}`;
        });
      const stackEntries = () => stack.map((node) => node.value);

      while (stack.length > 0) {
        const node = stack[stack.length - 1];
        states.set(node.id, "active");
        notes.set(node.id, "visit");

        if (node.left && !heights.has(node.left.id)) {
          stack.push(node.left);
          steps.push({
            description: `Top is ${node.value}: its left child ${node.left.value} has no height yet → push left.`,
            nodes: snapshot(nodes, states, notes),
            structure: { label: "stack (top last)", entries: stackEntries() },
            variables: { node: node.value, push: node.left.value },
            headline: `push left ${node.left.value}`,
            tag: { label: "Descend", tone: "info" },
            codeLine: 8,
          });
          continue;
        }

        if (node.right && !heights.has(node.right.id)) {
          stack.push(node.right);
          steps.push({
            description: `Top is ${node.value}: its left subtree is solved, but right child ${node.right.value} has no height yet → push right.`,
            nodes: snapshot(nodes, states, notes),
            structure: { label: "stack (top last)", entries: stackEntries() },
            variables: { node: node.value, push: node.right.value },
            headline: `push right ${node.right.value}`,
            tag: { label: "Descend", tone: "info" },
            codeLine: 10,
          });
          continue;
        }

        stack.pop();
        const lh = node.left ? (heights.get(node.left.id) ?? 0) : 0;
        const rh = node.right ? (heights.get(node.right.id) ?? 0) : 0;
        const diff = Math.abs(lh - rh);
        states.set(node.id, diff > 1 ? "rejected" : "result");

        if (diff > 1) {
          notes.set(node.id, `L${lh} R${rh}`);
          steps.push({
            description: `Both children of ${node.value} are solved: left height ${lh}, right height ${rh}, difference ${diff} > 1 → return false.`,
            nodes: snapshot(nodes, states, notes),
            structure: { label: "height map", entries: heightEntries() },
            variables: { node: node.value, left: lh, right: rh, diff },
            headline: `|${lh} - ${rh}| = ${diff} > 1`,
            tag: { label: "False", tone: "danger" },
            done: true,
            codeLine: 15,
          });
          return steps;
        }

        const height = 1 + Math.max(lh, rh);
        heights.set(node.id, height);
        notes.set(node.id, `h=${height}`);
        steps.push({
          description: `Both children of ${node.value} are solved: left height ${lh}, right height ${rh}, difference ${diff} <= 1 → store height ${height}.`,
          nodes: snapshot(nodes, states, notes),
          structure: { label: "height map", entries: heightEntries() },
          variables: { node: node.value, left: lh, right: rh, diff, height },
          headline: `h(${node.value}) = ${height}`,
          tag: { label: "Height ready", tone: "info" },
          codeLine: 16,
        });
      }

      const finalStates: StateMap = new Map();
      for (const node of nodes) finalStates.set(node.id, "result");
      steps.push({
        description:
          "Every node passed the height check — the tree is height-balanced.",
        nodes: snapshot(nodes, finalStates, notes),
        variables: { balanced: true },
        headline: "Balanced",
        tag: { label: "True", tone: "success" },
        done: true,
        codeLine: 19,
      });
      return steps;
    },
  },
};

/* ------------------------------------------------------------------ */
/* LeetCode 1372 · Longest ZigZag Path in a Binary Tree                */
/* ------------------------------------------------------------------ */

export const longestZigZagApproaches: Approaches = {
  brute: {
    label: "Recursive Top-Down DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — carry the direction that arrived at this node and reset the length only when the next edge repeats that direction",
    explanation: [
      "Carry three pieces of state down the DFS: the current node, the direction we arrived from, and the current zigzag length.",
      "If the next edge continues in the same direction, the zigzag resets to length 1; if it turns, the length grows by one.",
      "Update the global best at every node. The path may start at any node, so the reset rule handles new starts automatically.",
      "A null child contributes nothing; the current length has already been recorded before the recursive calls.",
    ],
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
        return emptyTreeStep("Empty tree: longest zigzag = 0", "Longest = 0", {
          label: "Done",
          tone: "success",
        });
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      let longest = 0;
      let bestPath: number[] = [root.id];

      const dfs = (
        node: TreeModelNode | null,
        cameFromLeft: boolean,
        length: number,
        segment: TreeModelNode[],
      ) => {
        if (!node) return;
        states.set(node.id, "active");
        notes.set(node.id, `len:${length}`);
        const improved = length > longest;
        if (improved) {
          longest = length;
          bestPath = segment.map((n) => n.id);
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
            label: "current zigzag path",
            entries: segment.map((n) => n.value),
          },
          variables: { node: node.value, length, longest },
          headline: `len ${length} \u00b7 best ${longest}`,
          tag: improved
            ? { label: "New best", tone: "success" }
            : { label: "Explore", tone: "info" },
          codeLine: 4,
        });
        states.set(node.id, "visited");

        const leftLength = cameFromLeft ? 1 : length + 1;
        const leftChild = node.left;
        const leftSegment =
          leftChild === null
            ? segment
            : leftLength === 1
              ? [node, leftChild]
              : [...segment, leftChild];
        dfs(leftChild, true, leftLength, leftSegment);

        const rightLength = cameFromLeft ? length + 1 : 1;
        const rightChild = node.right;
        const rightSegment =
          rightChild === null
            ? segment
            : rightLength === 1
              ? [node, rightChild]
              : [...segment, rightChild];
        dfs(rightChild, false, rightLength, rightSegment);
        states.set(node.id, "visited");
      };

      dfs(root, false, 0, [root]);

      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const finalStates: StateMap = new Map();
      for (const n of nodes) finalStates.set(n.id, "visited");
      for (const id of bestPath) finalStates.set(id, "result");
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
  optimal: {
    label: "Iterative DFS · O(n)",
    complexity:
      "Time: O(n) · Space: O(h) — an explicit stack carries the node, arrival direction and current zigzag length",
    explanation: [
      "Replace recursion with a stack whose frames hold [node, cameFromLeft, length].",
      "Pop a frame and update the global longest with its length.",
      "For the left child, a new left edge extends the zigzag only when the previous edge was right; if the previous edge was already left, the length resets to 1.",
      "For the right child the roles flip. Pushing each child with its own direction and length keeps branches independent.",
    ],
    code: [
      "function longestZigZag(root) {",
      "  if (!root) return 0;",
      "  let longest = 0;",
      "  const stack = [[root, false, 0]];",
      "  while (stack.length) {",
      "    const [node, cameFromLeft, length] = stack.pop();",
      "    longest = Math.max(longest, length);",
      "    if (node.left) stack.push([node.left, true, cameFromLeft ? 1 : length + 1]);",
      "    if (node.right) stack.push([node.right, false, cameFromLeft ? length + 1 : 1]);",
      "  }",
      "  return longest;",
      "}",
    ],
    run: (values): TreeStep[] => {
      const { root, nodes } = buildTree(values);
      if (!root) {
        return emptyTreeStep("Empty tree: longest zigzag = 0", "Longest = 0", {
          label: "Done",
          tone: "success",
        });
      }

      const steps: TreeStep[] = [];
      const states: StateMap = new Map();
      const notes: NoteMap = new Map();
      let longest = 0;
      let bestPath: number[] = [root.id];

      interface Frame {
        node: TreeModelNode;
        cameFromLeft: boolean;
        length: number;
        segment: TreeModelNode[];
      }

      const stack: Frame[] = [
        { node: root, cameFromLeft: false, length: 0, segment: [root] },
      ];

      while (stack.length > 0) {
        const frame = stack.pop() as Frame;
        const { node, cameFromLeft, length, segment } = frame;
        states.set(node.id, "active");
        notes.set(node.id, `len:${length}`);
        const improved = length > longest;
        if (improved) {
          longest = length;
          bestPath = segment.map((n) => n.id);
        }
        const arrival =
          node === root && length === 0
            ? "starting at root"
            : cameFromLeft
              ? "arrived by going left"
              : "arrived by going right";

        const leftChild = node.left;
        const leftLength = cameFromLeft ? 1 : length + 1;
        const leftSegment =
          leftChild === null
            ? segment
            : leftLength === 1
              ? [node, leftChild]
              : [...segment, leftChild];
        if (leftChild) {
          stack.push({
            node: leftChild,
            cameFromLeft: true,
            length: leftLength,
            segment: leftSegment,
          });
        }

        const rightChild = node.right;
        const rightLength = cameFromLeft ? length + 1 : 1;
        const rightSegment =
          rightChild === null
            ? segment
            : rightLength === 1
              ? [node, rightChild]
              : [...segment, rightChild];
        if (rightChild) {
          stack.push({
            node: rightChild,
            cameFromLeft: false,
            length: rightLength,
            segment: rightSegment,
          });
        }

        steps.push({
          description: `Pop ${node.value} (${arrival}) with zigzag length ${length}.${improved ? ` New longest = ${length}.` : ""}${leftChild || rightChild ? " Push its children with their updated lengths." : ""}`,
          nodes: snapshot(nodes, states, notes),
          structure: {
            label: "current zigzag path",
            entries: segment.map((n) => n.value),
          },
          variables: {
            node: node.value,
            length,
            longest,
            stackSize: stack.length,
          },
          headline: `len ${length} \u00b7 best ${longest}`,
          tag: improved
            ? { label: "New best", tone: "success" }
            : { label: "Explore", tone: "info" },
          codeLine: 7,
        });
        states.set(node.id, "visited");
      }

      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const finalStates: StateMap = new Map();
      for (const n of nodes) finalStates.set(n.id, "visited");
      for (const id of bestPath) finalStates.set(id, "result");
      const bestNodes = bestPath
        .map((id) => nodeById.get(id))
        .filter((n): n is TreeModelNode => Boolean(n));
      steps.push({
        description: `Stack is empty — no path can be longer than ${longest} edge${longest === 1 ? "" : "s"}. Highlighted nodes form one longest zigzag path.`,
        nodes: snapshot(nodes, finalStates, notes),
        output: bestNodes.map((n) => n.value),
        outputLabel: "longest zigzag path",
        variables: { longest, edges: longest },
        headline: `Longest = ${longest}`,
        tag: { label: "Done", tone: "success" },
        done: true,
        codeLine: 11,
      });
      return steps;
    },
  },
};
