import type {
  TrieApproachRunner,
  TrieStep,
  TrieVizNode,
} from "./TrieVisualizer";

type Approaches = Partial<Record<"brute" | "optimal", TrieApproachRunner>>;
type StateMap = Map<number, TrieVizNode["state"]>;
type NoteMap = Map<number, string>;

interface TrieNodeModel {
  id: number;
  parentId: number | null;
  char: string;
  depth: number;
  isEnd: boolean;
  x: number;
  y: number;
  children: Map<string, TrieNodeModel>;
}

interface TrieModel {
  root: TrieNodeModel;
  nodes: TrieNodeModel[];
}

const ROW_HEIGHT = 86;
const LEAF_GAP = 88;

function createNode(
  id: number,
  parentId: number | null,
  char: string,
  depth: number,
): TrieNodeModel {
  return {
    id,
    parentId,
    char,
    depth,
    isEnd: false,
    x: 0,
    y: 0,
    children: new Map(),
  };
}

function buildTrie(words: string[]): TrieModel {
  const root = createNode(0, null, "•", 0);
  const nodes = [root];
  let nextId = 1;

  for (const word of words) {
    if (!word) {
      root.isEnd = true;
      continue;
    }
    let node = root;
    for (const ch of word) {
      let child = node.children.get(ch);
      if (!child) {
        child = createNode(nextId++, node.id, ch, node.depth + 1);
        node.children.set(ch, child);
        nodes.push(child);
      }
      node = child;
    }
    node.isEnd = true;
  }

  let leafCursor = 0;
  const place = (node: TrieNodeModel) => {
    const kids = Array.from(node.children.values());
    if (kids.length === 0) {
      node.x = leafCursor;
      leafCursor += LEAF_GAP;
    } else {
      let total = 0;
      for (const child of kids) {
        place(child);
        total += child.x;
      }
      node.x = total / kids.length;
    }
    node.y = node.depth * ROW_HEIGHT;
  };
  place(root);

  return { root, nodes };
}

function snapshot(
  model: TrieModel,
  states: StateMap,
  notes?: NoteMap,
  visible?: Set<number>,
): TrieVizNode[] {
  return model.nodes
    .filter((node) => !visible || visible.has(node.id))
    .map((node) => ({
      id: node.id,
      parentId: node.parentId,
      x: node.x,
      y: node.y,
      label: node.char,
      state: states.get(node.id) ?? "idle",
      note: notes?.get(node.id),
    }));
}

function sortedChildren(node: TrieNodeModel): TrieNodeModel[] {
  return [...node.children.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, child]) => child);
}

/* ------------------------------------------------------------------ */
/* 01 · Search a Word                                                  */
/* ------------------------------------------------------------------ */

const searchWordIterativeCode = [
  "function search(word) {",
  "  let node = root;",
  "  for (const ch of word) {",
  "    node = node.children.get(ch);",
  "    if (!node) return false;",
  "  }",
  "  return node.isEnd;",
  "}",
];

function searchWordIterativeRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Start at the root and follow "${query}" one character at a time.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { word: query },
    headline: `search("${query}")`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  for (const ch of query) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' from the current node → "${query}" is not stored.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "stored words", entries: stored },
        output: [query, "false"],
        outputLabel: "search result",
        variables: { char: ch, found: false },
        headline: "return false",
        tag: { label: "Missing edge", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    states.set(node.id, "visited");
    states.set(child.id, "active");
    steps.push({
      description: `Follow edge '${ch}' to its child node.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      variables: { char: ch },
      headline: `matched '${ch}'`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
    node = child;
  }

  if (node.isEnd) {
    states.set(node.id, "result");
    notes.set(node.id, "END");
    steps.push({
      description:
        "The whole word was matched and the final node is marked END → return true.",
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      output: [query, "true"],
      outputLabel: "search result",
      variables: { word: query, isEnd: true },
      headline: "true",
      tag: { label: "Word found", tone: "success" },
      done: true,
      codeLine: 7,
    });
  } else {
    states.set(node.id, "rejected");
    notes.set(node.id, "not END");
    steps.push({
      description: `The path exists, but the final node is not marked END → "${query}" is only a prefix, so return false.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      output: [query, "false"],
      outputLabel: "search result",
      variables: { word: query, isEnd: false },
      headline: "false",
      tag: { label: "Not a word", tone: "danger" },
      done: true,
      codeLine: 7,
    });
  }
  return steps;
}

const searchWordRecursiveCode = [
  "function search(word) {",
  "  return dfs(root, word, 0);",
  "}",
  "function dfs(node, word, i) {",
  "  if (!node) return false;",
  "  if (i === word.length) return node.isEnd;",
  "  const ch = word[i];",
  "  return dfs(node.children.get(ch), word, i + 1);",
  "}",
];

function searchWordRecursiveRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const callStack = ["dfs(root, 0)"];

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Call dfs(root, 0) and match "${query}" from index 0.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "call stack", entries: [...callStack] },
    variables: { word: query, index: 0 },
    headline: "dfs(root, 0)",
    tag: { label: "Call", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  for (let i = 0; i < query.length; i++) {
    const ch = query[i] ?? "";
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      callStack.push(`dfs(null, ${i + 1})`);
      steps.push({
        description: `Index ${i}: child '${ch}' is null → call dfs(null, ${i + 1}).`,
        nodes: snapshot(model, states, notes),
        structure: { label: "call stack", entries: [...callStack] },
        variables: { index: i, char: ch, node: "null" },
        headline: `dfs(null, ${i + 1})`,
        tag: { label: "Missing edge", tone: "danger" },
        codeLine: 8,
      });
      callStack.pop();
      steps.push({
        description: `dfs(null, ${i + 1}) hits the null guard and returns false.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "call stack", entries: [...callStack] },
        output: [query, "false"],
        outputLabel: "search result",
        variables: { found: false },
        headline: "return false",
        tag: { label: "False", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `i=${i + 1}`);
    callStack.push(`dfs('${child.char}', ${i + 1})`);
    steps.push({
      description: `Index ${i}: literal '${ch}' matches a child → recurse with i = ${i + 1}.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "call stack", entries: [...callStack] },
      variables: { index: i, char: ch },
      headline: `dfs('${child.char}', ${i + 1})`,
      tag: { label: "Recurse", tone: "info" },
      codeLine: 8,
    });
    node = child;
  }

  if (node.isEnd) {
    states.set(node.id, "result");
    notes.set(node.id, "END");
    steps.push({
      description: `Index ${query.length} equals the word length → base case returns true from the end-of-word flag.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "call stack", entries: [...callStack] },
      output: [query, "true"],
      outputLabel: "search result",
      variables: { index: query.length, isEnd: true },
      headline: "return true",
      tag: { label: "True", tone: "success" },
      done: true,
      codeLine: 6,
    });
  } else {
    states.set(node.id, "rejected");
    notes.set(node.id, "not END");
    steps.push({
      description: `Index ${query.length} equals the word length → base case returns false from the end-of-word flag.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "call stack", entries: [...callStack] },
      output: [query, "false"],
      outputLabel: "search result",
      variables: { index: query.length, isEnd: false },
      headline: "return false",
      tag: { label: "False", tone: "danger" },
      done: true,
      codeLine: 6,
    });
  }
  return steps;
}

const searchWordApproaches: Approaches = {
  brute: {
    label: "Iterative Walk · Check End Flag",
    complexity:
      "Time: O(L) · Space: O(1) beyond the trie — follow one child pointer per character",
    explanation: [
      "Start at the root and move to the matching child for each character of the word.",
      "If any character has no matching child, the word cannot be stored.",
      "After consuming every character, return the final node's end-of-word flag.",
    ],
    code: searchWordIterativeCode,
    run: searchWordIterativeRun,
  },
  optimal: {
    label: "Recursive Walk · Index by Index",
    complexity:
      "Time: O(L) · Space: O(L) recursion stack — the base case checks isEnd",
    explanation: [
      "dfs(node, word, i) matches word[i] against the current node's children.",
      "A null child returns false immediately; reaching word.length checks the end-of-word flag.",
      "The recursion is a clean way to express the same path walk with an explicit index.",
    ],
    code: searchWordRecursiveCode,
    run: searchWordRecursiveRun,
  },
};

/* ------------------------------------------------------------------ */
/* 02 · Check Whether a Prefix Exists                                  */
/* ------------------------------------------------------------------ */

const prefixExistsIterativeCode = [
  "function startsWith(prefix) {",
  "  let node = root;",
  "  for (const ch of prefix) {",
  "    node = node.children.get(ch);",
  "    if (!node) return false;",
  "  }",
  "  return true;",
  "}",
];

function prefixExistsIterativeRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Start at the root and check whether the path for "${query}" exists.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { prefix: query },
    headline: `startsWith("${query}")`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  for (const ch of query) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' from the current node → no stored word has this prefix.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "stored words", entries: stored },
        output: [query, "false"],
        outputLabel: "startsWith result",
        variables: { char: ch, exists: false },
        headline: "return false",
        tag: { label: "Missing edge", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    states.set(node.id, "visited");
    states.set(child.id, "active");
    steps.push({
      description: `Follow edge '${ch}' to its child node.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      variables: { char: ch },
      headline: `matched '${ch}'`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
    node = child;
  }

  states.set(node.id, "result");
  notes.set(node.id, node.isEnd ? "END · valid prefix" : "valid prefix");
  steps.push({
    description: `Reached the end of "${query}" → the path exists, so return true. The final node does not need to be marked END.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    output: [query, "true"],
    outputLabel: "startsWith result",
    variables: { prefix: query, isEnd: node.isEnd },
    headline: "true",
    tag: { label: "Prefix exists", tone: "success" },
    done: true,
    codeLine: 7,
  });
  return steps;
}

const prefixExistsRecursiveCode = [
  "function startsWith(prefix) {",
  "  return walk(root, prefix, 0);",
  "}",
  "function walk(node, prefix, i) {",
  "  if (!node) return false;",
  "  if (i === prefix.length) return true;",
  "  return walk(node.children.get(prefix[i]), prefix, i + 1);",
  "}",
];

function prefixExistsRecursiveRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const callStack = ["walk(root, 0)"];

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Call walk(root, 0) to check the prefix "${query}".`,
    nodes: snapshot(model, states, notes),
    structure: { label: "call stack", entries: [...callStack] },
    variables: { prefix: query, index: 0 },
    headline: "walk(root, 0)",
    tag: { label: "Call", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  for (let i = 0; i < query.length; i++) {
    const ch = query[i] ?? "";
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      callStack.push(`walk(null, ${i + 1})`);
      steps.push({
        description: `Index ${i}: child '${ch}' is null → call walk(null, ${i + 1}).`,
        nodes: snapshot(model, states, notes),
        structure: { label: "call stack", entries: [...callStack] },
        variables: { index: i, char: ch, node: "null" },
        headline: `walk(null, ${i + 1})`,
        tag: { label: "Missing edge", tone: "danger" },
        codeLine: 7,
      });
      callStack.pop();
      steps.push({
        description: `walk(null, ${i + 1}) hits the null guard and returns false.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "call stack", entries: [...callStack] },
        output: [query, "false"],
        outputLabel: "startsWith result",
        variables: { exists: false },
        headline: "return false",
        tag: { label: "False", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `i=${i + 1}`);
    callStack.push(`walk('${child.char}', ${i + 1})`);
    steps.push({
      description: `Index ${i}: literal '${ch}' exists → recurse with i = ${i + 1}.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "call stack", entries: [...callStack] },
      variables: { index: i, char: ch },
      headline: `walk('${child.char}', ${i + 1})`,
      tag: { label: "Recurse", tone: "info" },
      codeLine: 7,
    });
    node = child;
  }

  states.set(node.id, "result");
  notes.set(node.id, node.isEnd ? "END · valid prefix" : "valid prefix");
  steps.push({
    description: `Index ${query.length} reaches the end of the prefix → base case returns true even though the node may not be marked END.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "call stack", entries: [...callStack] },
    output: [query, "true"],
    outputLabel: "startsWith result",
    variables: { index: query.length, isEnd: node.isEnd },
    headline: "return true",
    tag: { label: "Prefix exists", tone: "success" },
    done: true,
    codeLine: 6,
  });
  return steps;
}

const prefixExistsApproaches: Approaches = {
  brute: {
    label: "Iterative Walk · Ignore End Flag",
    complexity:
      "Time: O(L) · Space: O(1) beyond the trie — only the path must exist",
    explanation: [
      "startsWith(prefix) is the same walk as search(word), stopping one check earlier.",
      "Every character must have a matching child, but the final node does not need isEnd.",
      "This is why a prefix of a longer stored word still returns true.",
    ],
    code: prefixExistsIterativeCode,
    run: prefixExistsIterativeRun,
  },
  optimal: {
    label: "Recursive Walk · Index by Index",
    complexity:
      "Time: O(L) · Space: O(L) recursion stack — base case succeeds at prefix.length",
    explanation: [
      "walk(node, prefix, i) recurses on the child for prefix[i].",
      "A null child returns false, while reaching prefix.length returns true immediately.",
      "Unlike search, the base case never inspects the end-of-word flag.",
    ],
    code: prefixExistsRecursiveCode,
    run: prefixExistsRecursiveRun,
  },
};

/* ------------------------------------------------------------------ */
/* 03 · Count Words with a Prefix                                      */
/* ------------------------------------------------------------------ */

const countPrefixStoredCode = [
  "function insert(word) {",
  "  let node = root;",
  "  node.count++;",
  "  for (const ch of word) {",
  "    if (!node.children.has(ch))",
  "      node.children.set(ch, makeNode());",
  "    node = node.children.get(ch);",
  "    node.count++;",
  "  }",
  "  node.isEnd = true;",
  "}",
  "function countWordsWithPrefix(prefix) {",
  "  let node = root;",
  "  for (const ch of prefix) {",
  "    node = node.children.get(ch);",
  "    if (!node) return 0;",
  "  }",
  "  return node.count;",
  "}",
];

function countPrefixStoredRun(words: string[], prefix: string): TrieStep[] {
  const model = buildTrie(words);
  const root = model.root;
  const counts = new Map<number, number>();
  const computeCounts = (node: TrieNodeModel): number => {
    let total = node.isEnd ? 1 : 0;
    for (const child of node.children.values()) {
      total += computeCounts(child);
    }
    counts.set(node.id, total);
    return total;
  };
  computeCounts(root);

  const countNotes = (): NoteMap => {
    const map: NoteMap = new Map();
    for (const node of model.nodes) {
      map.set(node.id, `cnt ${counts.get(node.id) ?? 0}`);
    }
    return map;
  };

  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes = countNotes();
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  steps.push({
    description:
      "Insert each word while incrementing count on every node along its path. The root count is the total number of stored words.",
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { words: stored.length, rootCount: counts.get(root.id) ?? 0 },
    headline: `root.count = ${counts.get(root.id) ?? 0}`,
    tag: { label: "Counts stored", tone: "info" },
    codeLine: 3,
  });

  let node = root;
  const pathNodes: TrieNodeModel[] = [root];
  let built = "";
  for (const ch of prefix) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      notes.set(node.id, "no path");
      steps.push({
        description: `No child '${ch}' after "${built}" → no stored word starts with "${prefix}", so return 0.`,
        nodes: snapshot(model, states, notes),
        output: [0],
        outputLabel: "words with prefix",
        variables: { prefix, char: ch, count: 0 },
        headline: "0",
        tag: { label: "No match", tone: "danger" },
        done: true,
        codeLine: 16,
      });
      return steps;
    }
    built += ch;
    pathNodes.push(child);
    states.set(node.id, "visited");
    states.set(child.id, "active");
    node = child;
    steps.push({
      description: `Follow '${ch}' → the node for "${built}" stores count = ${counts.get(child.id) ?? 0}.`,
      nodes: snapshot(model, states, notes),
      structure: {
        label: "path counts",
        entries: pathNodes.map((n) => `${n.char}:${counts.get(n.id) ?? 0}`),
      },
      variables: { prefix: built, count: counts.get(child.id) ?? 0 },
      headline: `cnt ${counts.get(child.id) ?? 0}`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 15,
    });
  }

  for (const pathNode of pathNodes) states.set(pathNode.id, "visited");
  states.set(node.id, "result");
  notes.set(node.id, `cnt ${counts.get(node.id) ?? 0}`);
  const answer = counts.get(node.id) ?? 0;
  steps.push({
    description: `Read the stored count at the node for "${prefix}" → ${answer} word(s) pass through this prefix.`,
    nodes: snapshot(model, states, notes),
    output: [answer],
    outputLabel: "words with prefix",
    structure: {
      label: "path counts",
      entries: pathNodes.map((n) => `${n.char}:${counts.get(n.id) ?? 0}`),
    },
    variables: { prefix, count: answer },
    headline: `${answer}`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 18,
  });
  return steps;
}

const countPrefixDfsCode = [
  "function countWordsWithPrefix(prefix) {",
  "  let node = root;",
  "  for (const ch of prefix) {",
  "    node = node.children.get(ch);",
  "    if (!node) return 0;",
  "  }",
  "  return countEnds(node, 0);",
  "}",
  "function countEnds(node, total) {",
  "  if (!node) return total;",
  "  if (node.isEnd) total++;",
  "  for (const child of node.children.values())",
  "    total = countEnds(child, total);",
  "  return total;",
  "}",
];

function countPrefixDfsRun(words: string[], prefix: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Walk to the prefix node, then DFS its subtree and count every node marked END.",
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { prefix },
    headline: `count("${prefix}")`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  let built = "";
  for (const ch of prefix) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' after "${built}" → return 0.`,
        nodes: snapshot(model, states, notes),
        output: [0],
        outputLabel: "words with prefix",
        variables: { prefix, char: ch, count: 0 },
        headline: "0",
        tag: { label: "No path", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    built += ch;
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `"${built}"`);
    node = child;
    steps.push({
      description: `Follow '${ch}' → reach the node for "${built}".`,
      nodes: snapshot(model, states, notes),
      variables: { prefix: built },
      headline: `"${built}"`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
  }

  const collected: string[] = [];
  const dfs = (current: TrieNodeModel, currentWord: string) => {
    if (current.isEnd) {
      collected.push(currentWord);
      states.set(current.id, "result");
      notes.set(current.id, "END");
      steps.push({
        description: `Visit node '${current.char}' → marked END, so count becomes ${collected.length}.`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "counted", entries: [...collected] },
        variables: { word: currentWord, count: collected.length },
        headline: `count = ${collected.length}`,
        tag: { label: "END found", tone: "success" },
        codeLine: 11,
      });
    } else {
      if (states.get(current.id) !== "result") {
        states.set(current.id, "active");
      }
      notes.set(current.id, "visit");
      steps.push({
        description: `Visit node '${current.char}' → not an END node; continue into its children.`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "counted", entries: [...collected] },
        variables: { count: collected.length },
        headline: `count = ${collected.length}`,
        tag: { label: "Visit", tone: "info" },
        codeLine: 12,
      });
    }
    for (const child of sortedChildren(current)) {
      if (states.get(current.id) !== "result") {
        states.set(current.id, "visited");
      }
      dfs(child, currentWord + child.char);
    }
  };

  dfs(node, prefix);
  steps.push({
    description: `DFS finished → ${collected.length} word(s) in this subtree are marked END.`,
    nodes: snapshot(model, states, notes),
    output: [collected.length],
    outputLabel: "words with prefix",
    structure: { label: "counted", entries: [...collected] },
    variables: { prefix, count: collected.length },
    headline: `${collected.length}`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 14,
  });
  return steps;
}

const countPrefixApproaches: Approaches = {
  brute: {
    label: "Stored Count at Each Node",
    complexity:
      "Insert: O(L) per word · Query: O(L) reading node.count · Space: O(nodes)",
    explanation: [
      "During insert, increment a count on every node you pass through, including the root.",
      "Every word that shares a prefix updates all nodes along that prefix's path.",
      "After walking to the prefix node, its stored count is already the answer.",
    ],
    code: countPrefixStoredCode,
    run: countPrefixStoredRun,
  },
  optimal: {
    label: "Walk Prefix · DFS Count Ends",
    complexity:
      "Query: O(L + subtree nodes) · Space: O(L) recursion stack, no extra counts stored",
    explanation: [
      "Walk the prefix first; if the path breaks, no word can have that prefix.",
      "From the prefix node, DFS the subtree and count every node whose isEnd is true.",
      "This avoids storing counts but visits the whole matching subtree for each query.",
    ],
    code: countPrefixDfsCode,
    run: countPrefixDfsRun,
  },
};

/* ------------------------------------------------------------------ */
/* 04 · Delete a Word                                                  */
/* ------------------------------------------------------------------ */

const deleteLazyCode = [
  "function deleteWord(word) {",
  "  let node = root;",
  "  for (const ch of word) {",
  "    node = node.children.get(ch);",
  "    if (!node) return false;",
  "  }",
  "  if (!node.isEnd) return false;",
  "  node.isEnd = false;",
  "  return true;",
  "}",
];

function deleteLazyRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Walk to the end of "${query}" to locate the word-end marker.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { word: query },
    headline: `delete("${query}")`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  let walked = "";
  for (const ch of query) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' → "${query}" is not in the trie, so nothing can be deleted.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "stored words", entries: stored },
        output: [query, "false"],
        outputLabel: "delete result",
        variables: { char: ch, deleted: false },
        headline: "return false",
        tag: { label: "Not found", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    walked += ch;
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `"${walked}"`);
    steps.push({
      description: `Follow edge '${ch}' → prefix "${walked}".`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      variables: { char: ch },
      headline: `matched '${ch}'`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
    node = child;
    notes.delete(child.id);
  }

  if (!node.isEnd) {
    states.set(node.id, "rejected");
    notes.set(node.id, "not END");
    steps.push({
      description: `The path exists but the final node is not marked END → "${query}" is not a stored word.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stored words", entries: stored },
      output: [query, "false"],
      outputLabel: "delete result",
      variables: { isEnd: false },
      headline: "return false",
      tag: { label: "Not a word", tone: "danger" },
      done: true,
      codeLine: 7,
    });
    return steps;
  }

  node.isEnd = false;
  notes.set(node.id, "isEnd = false");
  steps.push({
    description: `Clear isEnd at the final node and return true. The unused nodes stay in the trie, but "${query}" is no longer a stored word.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    output: [query, "true"],
    outputLabel: "delete result",
    variables: { isEnd: false, deleted: true },
    headline: "deleted (lazy)",
    tag: { label: "Deleted", tone: "success" },
    done: true,
    codeLine: 8,
  });
  return steps;
}

const deletePruneCode = [
  "function deleteWord(word) {",
  "  const path = [];",
  "  let node = root;",
  "  for (const ch of word) {",
  "    const child = node.children.get(ch);",
  "    if (!child) return false;",
  "    path.push([node, ch, child]);",
  "    node = child;",
  "  }",
  "  if (!node.isEnd) return false;",
  "  node.isEnd = false;",
  "  for (let i = path.length - 1; i >= 0; i--) {",
  "    const [parent, ch, child] = path[i];",
  "    if (child.isEnd || child.children.size > 0) break;",
  "    parent.children.delete(ch);",
  "  }",
  "  return true;",
  "}",
];

interface DeletePathEntry {
  parent: TrieNodeModel;
  ch: string;
  child: TrieNodeModel;
}

function deletePruneRun(words: string[], query: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);
  const visible = new Set(model.nodes.map((n) => n.id));

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Walk down "${query}" and remember every parent edge so nodes can be removed bottom-up.`,
    nodes: snapshot(model, states, notes, visible),
    structure: { label: "stored words", entries: stored },
    variables: { word: query },
    headline: `delete("${query}")`,
    tag: { label: "Start", tone: "info" },
    codeLine: 3,
  });

  let node = root;
  const path: DeletePathEntry[] = [];
  let walked = "";
  for (const ch of query) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' → "${query}" is not stored, so return false.`,
        nodes: snapshot(model, states, notes, visible),
        structure: { label: "stored words", entries: stored },
        output: [query, "false"],
        outputLabel: "delete result",
        variables: { char: ch, deleted: false },
        headline: "return false",
        tag: { label: "Not found", tone: "danger" },
        done: true,
        codeLine: 6,
      });
      return steps;
    }
    walked += ch;
    path.push({ parent: node, ch, child });
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `"${walked}"`);
    node = child;
    steps.push({
      description: `Follow '${ch}' and push the edge (parent → '${ch}') onto the path list.`,
      nodes: snapshot(model, states, notes, visible),
      structure: {
        label: "path",
        entries: path.map((entry) => `${entry.parent.char}→${entry.ch}`),
      },
      variables: { char: ch, pathLength: path.length },
      headline: `"${walked}"`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 7,
    });
  }

  if (!node.isEnd) {
    states.set(node.id, "rejected");
    notes.set(node.id, "not END");
    steps.push({
      description: `The final node is not marked END → "${query}" is not a stored word, so return false.`,
      nodes: snapshot(model, states, notes, visible),
      output: [query, "false"],
      outputLabel: "delete result",
      variables: { isEnd: false, deleted: false },
      headline: "return false",
      tag: { label: "Not a word", tone: "danger" },
      done: true,
      codeLine: 10,
    });
    return steps;
  }

  node.isEnd = false;
  notes.set(node.id, "isEnd = false");
  steps.push({
    description: `Clear isEnd at "${query}". Now walk the recorded path backward and prune nodes that are no longer needed.`,
    nodes: snapshot(model, states, notes, visible),
    output: [query, "true"],
    outputLabel: "delete result",
    variables: { isEnd: false, pathLength: path.length },
    headline: "clear END",
    tag: { label: "Mark removed", tone: "info" },
    codeLine: 11,
  });

  for (let i = path.length - 1; i >= 0; i--) {
    const entry = path[i];
    if (!entry) continue;
    const { parent, ch, child } = entry;
    const keep = child.isEnd || child.children.size > 0;
    if (keep) {
      notes.set(child.id, child.isEnd ? "END · keep" : "has children · keep");
      if (states.get(child.id) !== "result") {
        states.set(child.id, "visited");
      }
      steps.push({
        description: child.isEnd
          ? `Node '${child.char}' is still a word end → stop pruning.`
          : `Node '${child.char}' still has children → stop pruning.`,
        nodes: snapshot(model, states, notes, visible),
        structure: {
          label: "path",
          entries: path.map((e) => `${e.parent.char}→${e.ch}`),
        },
        variables: { node: child.char, keep: true },
        headline: `keep '${child.char}'`,
        tag: { label: "Needed", tone: "success" },
        codeLine: 14,
      });
      break;
    }
    parent.children.delete(ch);
    visible.delete(child.id);
    states.delete(child.id);
    notes.delete(child.id);
    steps.push({
      description: `Node '${child.char}' has no children and is not a word end → remove it from its parent.`,
      nodes: snapshot(model, states, notes, visible),
      structure: {
        label: "path",
        entries: path.map((e) => `${e.parent.char}→${e.ch}`),
      },
      variables: { pruned: child.char, removed: query.length - i },
      headline: `prune '${child.char}'`,
      tag: { label: "Prune", tone: "info" },
      codeLine: 15,
    });
  }

  steps.push({
    description: `"${query}" is removed and every now-unused node has been pruned.`,
    nodes: snapshot(model, states, notes, visible),
    structure: {
      label: "stored words",
      entries: stored.filter((w) => w !== query),
    },
    output: [query, "true"],
    outputLabel: "delete result",
    variables: { deleted: true },
    headline: "deleted + pruned",
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 17,
  });
  return steps;
}

const deleteWordApproaches: Approaches = {
  brute: {
    label: "Lazy Delete · Clear End Flag",
    complexity:
      "Time: O(L) · Space: O(1) — old nodes stay reachable but are no longer marked as words",
    explanation: [
      "Walk to the end of the word exactly like search.",
      "If the path or the final isEnd is missing, the word was not stored.",
      "Otherwise clear the end-of-word flag; search and exact-word queries stop finding it immediately.",
    ],
    code: deleteLazyCode,
    run: deleteLazyRun,
  },
  optimal: {
    label: "Delete · Prune Unused Nodes",
    complexity:
      "Time: O(L) · Space: O(L) for the path stack — removes nodes only when nothing else needs them",
    explanation: [
      "Record every parent edge while walking to the word's final node.",
      "Clear isEnd, then walk the recorded path backward.",
      "Stop as soon as a node is still a word end or still has another child; otherwise unlink it from its parent.",
    ],
    code: deletePruneCode,
    run: deletePruneRun,
  },
};

/* ------------------------------------------------------------------ */
/* 05 · Print All Words with a Given Prefix                           */
/* ------------------------------------------------------------------ */

const allWordsRecursiveCode = [
  "function wordsWithPrefix(prefix) {",
  "  let node = root;",
  "  for (const ch of prefix) {",
  "    node = node.children.get(ch);",
  "    if (!node) return [];",
  "  }",
  "  const out = [];",
  "  dfs(node, prefix, out);",
  "  return out;",
  "}",
  "function dfs(node, current, out) {",
  "  if (node.isEnd) out.push(current);",
  "  for (const ch of [...node.children.keys()].sort())",
  "    dfs(node.children.get(ch), current + ch, out);",
  "}",
];

function allWordsRecursiveRun(words: string[], prefix: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `First walk to the node for prefix "${prefix}", then DFS its subtree in sorted character order.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { prefix },
    headline: `prefix "${prefix}"`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  let walked = "";
  for (const ch of prefix) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' after "${walked}" → no stored word starts with "${prefix}".`,
        nodes: snapshot(model, states, notes),
        output: [],
        outputLabel: "matching words",
        variables: { prefix, char: ch, count: 0 },
        headline: "[]",
        tag: { label: "No matches", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    walked += ch;
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `"${walked}"`);
    node = child;
    steps.push({
      description: `Follow edge '${ch}' → current prefix is "${walked}".`,
      nodes: snapshot(model, states, notes),
      variables: { prefix: walked },
      headline: `"${walked}"`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
  }

  const collected: string[] = [];
  states.set(node.id, "active");
  steps.push({
    description: `Reached the node for "${prefix}". Start recursive DFS collecting every END node in its subtree.`,
    nodes: snapshot(model, states, notes),
    variables: { prefix, count: 0 },
    headline: `dfs("${prefix}")`,
    tag: { label: "Start DFS", tone: "info" },
    codeLine: 8,
  });

  const dfs = (current: TrieNodeModel, built: string) => {
    if (current.isEnd) {
      collected.push(built);
      states.set(current.id, "result");
      notes.set(current.id, "END");
      steps.push({
        description: `Node represents "${built}" and is marked END → add it to the result (${collected.length} found).`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "result", entries: [...collected] },
        variables: { word: built, count: collected.length },
        headline: `"${built}"`,
        tag: { label: "Collect", tone: "success" },
        codeLine: 12,
      });
    } else if (current.id !== root.id && states.get(current.id) !== "visited") {
      states.set(current.id, "active");
      notes.set(current.id, "visit");
    }
    for (const child of sortedChildren(current)) {
      if (states.get(current.id) !== "result") {
        states.set(current.id, "visited");
      }
      states.set(child.id, "active");
      notes.set(child.id, `"${built + child.char}"`);
      steps.push({
        description: `Try child '${child.char}' from "${built}" → next prefix "${built + child.char}".`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "result", entries: [...collected] },
        variables: { from: built, to: built + child.char },
        headline: `"${built + child.char}"`,
        tag: { label: "Descend", tone: "info" },
        codeLine: 14,
      });
      dfs(child, built + child.char);
    }
  };

  dfs(node, prefix);
  steps.push({
    description: `DFS finished → ${collected.length} word(s) have prefix "${prefix}".`,
    nodes: snapshot(model, states, notes),
    output: [...collected],
    outputLabel: "matching words",
    structure: { label: "result", entries: [...collected] },
    variables: { prefix, count: collected.length },
    headline: `${collected.length} word(s)`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 9,
  });
  return steps;
}

const allWordsIterativeCode = [
  "function wordsWithPrefix(prefix) {",
  "  let node = root;",
  "  for (const ch of prefix) {",
  "    node = node.children.get(ch);",
  "    if (!node) return [];",
  "  }",
  "  const out = [];",
  "  const stack = [[node, prefix]];",
  "  while (stack.length) {",
  "    const [current, built] = stack.pop();",
  "    if (current.isEnd) out.push(built);",
  "    const keys = [...current.children.keys()].sort().reverse();",
  "    for (const ch of keys)",
  "      stack.push([current.children.get(ch), built + ch]);",
  "  }",
  "  return out;",
  "}",
];

interface WordStackEntry {
  node: TrieNodeModel;
  built: string;
}

function allWordsIterativeRun(words: string[], prefix: string): TrieStep[] {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const stored = words.filter((w) => w.length > 0);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Walk to the node for prefix "${prefix}", then collect words with an explicit stack.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stored words", entries: stored },
    variables: { prefix },
    headline: `prefix "${prefix}"`,
    tag: { label: "Start", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  let walked = "";
  for (const ch of prefix) {
    const child = node.children.get(ch);
    if (!child) {
      states.set(node.id, "rejected");
      steps.push({
        description: `No child '${ch}' after "${walked}" → no stored word starts with "${prefix}".`,
        nodes: snapshot(model, states, notes),
        output: [],
        outputLabel: "matching words",
        variables: { prefix, char: ch, count: 0 },
        headline: "[]",
        tag: { label: "No matches", tone: "danger" },
        done: true,
        codeLine: 5,
      });
      return steps;
    }
    walked += ch;
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, `"${walked}"`);
    node = child;
    steps.push({
      description: `Follow edge '${ch}' → current prefix is "${walked}".`,
      nodes: snapshot(model, states, notes),
      variables: { prefix: walked },
      headline: `"${walked}"`,
      tag: { label: "Descend", tone: "info" },
      codeLine: 4,
    });
  }

  const stack: WordStackEntry[] = [{ node, built: prefix }];
  const collected: string[] = [];
  const stackEntries = () => stack.map((entry) => entry.built || "root");

  steps.push({
    description: `Push the prefix node "${prefix}" onto the stack. Children will be pushed in reverse sorted order so the smallest word pops first.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stack", entries: stackEntries() },
    variables: { stackSize: stack.length },
    headline: `stack: ${stackEntries().join(", ")}`,
    tag: { label: "Init stack", tone: "info" },
    codeLine: 8,
  });

  while (stack.length) {
    const entry = stack.pop() as WordStackEntry;
    const { node: current, built } = entry;
    states.set(current.id, "active");
    notes.set(current.id, `"${built}"`);
    steps.push({
      description: `Pop "${built || "root"}" from the stack and inspect its node.`,
      nodes: snapshot(model, states, notes),
      output: [...collected],
      outputLabel: "matching words",
      structure: { label: "stack", entries: stackEntries() },
      variables: { word: built, node: current.char },
      headline: `pop "${built || "root"}"`,
      tag: { label: "Pop", tone: "info" },
      codeLine: 10,
    });

    if (current.isEnd) {
      collected.push(built);
      states.set(current.id, "result");
      notes.set(current.id, "END");
      steps.push({
        description: `Node is marked END → add "${built}" to the result.`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "stack", entries: stackEntries() },
        variables: { word: built, count: collected.length },
        headline: `"${built}"`,
        tag: { label: "Collect", tone: "success" },
        codeLine: 11,
      });
    } else if (states.get(current.id) !== "result") {
      states.set(current.id, "visited");
    }

    const children = sortedChildren(current);
    const reversed = [...children].reverse();
    for (const child of reversed) {
      stack.push({ node: child, built: built + child.char });
    }
    if (reversed.length > 0) {
      steps.push({
        description: `Push children in reverse sorted order: ${reversed.map((child) => `"${built + child.char}"`).join(", ")} → the smallest prefix sits on top.`,
        nodes: snapshot(model, states, notes),
        output: [...collected],
        outputLabel: "matching words",
        structure: { label: "stack", entries: stackEntries() },
        variables: { pushed: reversed.length },
        headline: `stack +${reversed.length}`,
        tag: { label: "Push", tone: "info" },
        codeLine: 14,
      });
    }
  }

  steps.push({
    description: `Stack is empty → ${collected.length} word(s) have prefix "${prefix}".`,
    nodes: snapshot(model, states, notes),
    output: [...collected],
    outputLabel: "matching words",
    structure: { label: "result", entries: [...collected] },
    variables: { prefix, count: collected.length },
    headline: `${collected.length} word(s)`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 16,
  });
  return steps;
}

const allWordsPrefixApproaches: Approaches = {
  brute: {
    label: "Recursive DFS · Sorted Children",
    complexity:
      "Time: O(L + characters in matching words) · Space: O(L + longest word) recursion",
    explanation: [
      "Walk from the root to the prefix node first; if the path breaks, return an empty list.",
      "DFS from that node, appending the current prefix whenever a node is marked END.",
      "Sort each node's child characters before recursing so results come out lexicographically.",
    ],
    code: allWordsRecursiveCode,
    run: allWordsRecursiveRun,
  },
  optimal: {
    label: "Iterative Stack DFS",
    complexity:
      "Time: O(L + characters in matching words) · Space: O(number of pending branches) stack entries",
    explanation: [
      "After reaching the prefix node, place (node, prefix) on an explicit stack.",
      "Pop one entry, collect it if isEnd, then push children in reverse sorted order.",
      "Popping then visits the smallest prefix first, matching the recursive lexicographic order.",
    ],
    code: allWordsIterativeCode,
    run: allWordsIterativeRun,
  },
};

export {
  allWordsPrefixApproaches,
  countPrefixApproaches,
  deleteWordApproaches,
  prefixExistsApproaches,
  searchWordApproaches,
};
