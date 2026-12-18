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

function emptyStep(
  message: string,
  headline: string,
  tag: TrieStep["tag"] = { label: "Done", tone: "info" },
): TrieStep[] {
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

function findNode(root: TrieNodeModel, prefix: string): TrieNodeModel | null {
  let node: TrieNodeModel | null = root;
  for (const ch of prefix) {
    node = node.children.get(ch) ?? null;
    if (!node) return null;
  }
  return node;
}

function pathToNode(
  root: TrieNodeModel,
  target: TrieNodeModel,
): TrieNodeModel[] {
  const parentById = new Map<number, TrieNodeModel | null>();
  const stack: TrieNodeModel[] = [root];
  while (stack.length) {
    const node = stack.pop() as TrieNodeModel;
    if (node.id === target.id) break;
    for (const child of node.children.values()) {
      parentById.set(child.id, node);
      stack.push(child);
    }
  }
  const path: TrieNodeModel[] = [];
  let cursor: TrieNodeModel | null = target;
  while (cursor) {
    path.push(cursor);
    if (cursor.id === root.id) break;
    cursor = parentById.get(cursor.id) ?? null;
  }
  return path.reverse();
}

interface CollectedWords {
  words: string[];
  ends: TrieNodeModel[];
}

function collectWords(
  node: TrieNodeModel,
  prefix: string,
  limit: number,
): CollectedWords {
  const words: string[] = [];
  const ends: TrieNodeModel[] = [];
  const dfs = (current: TrieNodeModel, built: string) => {
    if (words.length >= limit) return;
    if (current.isEnd) {
      words.push(built);
      ends.push(current);
    }
    const keys = Array.from(current.children.keys()).sort();
    for (const ch of keys) {
      if (words.length >= limit) return;
      const child = current.children.get(ch);
      if (child) dfs(child, built + ch);
    }
  };
  dfs(node, prefix);
  return { words, ends };
}

/* ------------------------------------------------------------------ */
/* 01 · Implement Trie (Prefix Tree)                                   */
/* ------------------------------------------------------------------ */

interface ImplementTrieLines {
  init: number;
  insertStart: number;
  create: number;
  existing: number;
  markEnd: number;
  searchStart: number;
  searchMove: number;
  searchFail: number;
  searchEnd: number;
  searchDone: number;
}

function implementTrieRun(lines: ImplementTrieLines) {
  return (words: string[], query: string): TrieStep[] => {
    const model = buildTrie(words);
    const steps: TrieStep[] = [];
    const states: StateMap = new Map();
    const notes: NoteMap = new Map();
    const visible = new Set<number>([model.root.id]);
    const root = model.root;

    states.set(root.id, "active");
    notes.set(root.id, "root");
    steps.push({
      description: "Start at the root, which represents the empty prefix.",
      nodes: snapshot(model, states, notes, visible),
      structure: {
        label: "operations",
        entries: [...words.map((w) => `insert(${w})`), `search(${query})`],
      },
      variables: { words: words.length },
      headline: "root ready",
      tag: { label: "Init", tone: "info" },
      codeLine: lines.init,
    });

    for (const word of words) {
      let node = root;
      states.clear();
      notes.clear();
      for (const visibleId of visible) {
        states.set(visibleId, "visited");
      }
      states.set(root.id, "active");
      notes.set(root.id, "root");
      steps.push({
        description: `Insert "${word}": walk from the root and create missing edges.`,
        nodes: snapshot(model, states, notes, visible),
        variables: { op: `insert("${word}")` },
        headline: `insert("${word}")`,
        tag: { label: "Insert", tone: "info" },
        codeLine: lines.insertStart,
      });

      for (const ch of word) {
        const existed = node.children.has(ch);
        const child = node.children.get(ch) as TrieNodeModel;
        visible.add(child.id);
        states.set(node.id, "visited");
        states.set(child.id, "active");
        notes.set(child.id, existed ? "" : "new");
        steps.push({
          description: existed
            ? `Edge '${ch}' already exists — move to node '${ch}'.`
            : `No edge '${ch}' yet — create a new node for '${ch}'.`,
          nodes: snapshot(model, states, notes, visible),
          variables: { op: "insert", char: ch, created: !existed },
          headline: existed ? `follow '${ch}'` : `create '${ch}'`,
          tag: { label: existed ? "Existing" : "New node", tone: "info" },
          codeLine: existed ? lines.existing : lines.create,
        });
        node = child;
      }

      states.set(node.id, "result");
      notes.set(node.id, "END");
      steps.push({
        description: `Mark the last node of "${word}" as a word end.`,
        nodes: snapshot(model, states, notes, visible),
        variables: { op: "insert", word, isEnd: true },
        headline: `"${word}" stored`,
        tag: { label: "Word end", tone: "success" },
        codeLine: lines.markEnd,
      });
    }

    states.clear();
    notes.clear();
    for (const visibleId of visible) {
      states.set(visibleId, "visited");
    }
    states.set(root.id, "active");
    notes.set(root.id, "root");
    steps.push({
      description: `Now search for "${query}" by following its characters from the root.`,
      nodes: snapshot(model, states, notes, visible),
      variables: { op: `search("${query}")` },
      headline: `search("${query}")`,
      tag: { label: "Search", tone: "info" },
      codeLine: lines.searchStart,
    });

    let node: TrieNodeModel = root;
    let missing = false;
    for (const ch of query) {
      const child = node.children.get(ch);
      if (!child) {
        states.set(node.id, "rejected");
        steps.push({
          description: `No edge '${ch}' from the current node → "${query}" is not in the trie.`,
          nodes: snapshot(model, states, notes, visible),
          variables: { op: "search", char: ch, found: false },
          headline: "return false",
          tag: { label: "False", tone: "danger" },
          done: true,
          codeLine: lines.searchFail,
        });
        missing = true;
        break;
      }
      states.set(node.id, "visited");
      states.set(child.id, "active");
      steps.push({
        description: `Follow '${ch}' to the matching child.`,
        nodes: snapshot(model, states, notes, visible),
        variables: { op: "search", char: ch },
        headline: `follow '${ch}'`,
        tag: { label: "Path exists", tone: "info" },
        codeLine: lines.searchMove,
      });
      node = child;
    }

    if (!missing) {
      if (node.isEnd) {
        states.set(node.id, "result");
        notes.set(node.id, "END");
        steps.push({
          description: `The whole word "${query}" is a path and the final node is marked END → return true.`,
          nodes: snapshot(model, states, notes, visible),
          variables: { op: "search", word: query, isEnd: true },
          headline: "Found word",
          tag: { label: "True", tone: "success" },
          done: true,
          codeLine: lines.searchDone,
        });
      } else {
        states.set(node.id, "rejected");
        notes.set(node.id, "not END");
        steps.push({
          description: `The path exists, but its final node is not marked END — "${query}" is only a prefix.`,
          nodes: snapshot(model, states, notes, visible),
          variables: { op: "search", word: query, isEnd: false },
          headline: "Not a stored word",
          tag: { label: "False", tone: "danger" },
          done: true,
          codeLine: lines.searchEnd,
        });
      }
    }

    return steps;
  };
}

const implementTrieMapCode = [
  "class Trie {",
  "  constructor() { this.root = { children: new Map(), isEnd: false }; }",
  "  insert(word) {",
  "    let node = this.root;",
  "    for (const ch of word) {",
  "      if (!node.children.has(ch)) {",
  "        node.children.set(ch, { children: new Map(), isEnd: false });",
  "      }",
  "      node = node.children.get(ch);",
  "    }",
  "    node.isEnd = true;",
  "  }",
  "  search(word) {",
  "    let node = this.root;",
  "    for (const ch of word) {",
  "      node = node.children.get(ch);",
  "      if (!node) return false;",
  "    }",
  "    return node.isEnd;",
  "  }",
  "}",
];

const implementTrieArrayCode = [
  "class TrieNode {",
  "  TrieNode[] next = new TrieNode[26];",
  "  boolean isEnd = false;",
  "}",
  "class Trie {",
  "  private TrieNode root = new TrieNode();",
  "  public void insert(String word) {",
  "    TrieNode node = root;",
  "    for (char ch : word.toCharArray()) {",
  "      int i = ch - 'a';",
  "      if (node.next[i] == null) {",
  "        node.next[i] = new TrieNode();",
  "      }",
  "      node = node.next[i];",
  "    }",
  "    node.isEnd = true;",
  "  }",
  "  public boolean search(String word) {",
  "    TrieNode node = root;",
  "    for (char ch : word.toCharArray()) {",
  "      node = node.next[ch - 'a'];",
  "      if (node == null) return false;",
  "    }",
  "    return node.isEnd;",
  "  }",
  "}",
];

const implementTrie: Approaches = {
  brute: {
    label: "Map Children · Insert & Search",
    complexity:
      "Time: O(L) per insert/search · Space: O(total characters) — each node stores a map of only the edges it needs",
    explanation: [
      "A trie node holds a map from character to child node plus an isEnd flag.",
      "Insert creates missing child nodes while walking the word, then marks the final node as a word end.",
      "Search follows the same path and succeeds only when the path exists and the final node is marked isEnd.",
      "startsWith is the same walk without the isEnd check — useful for prefix queries.",
    ],
    code: implementTrieMapCode,
    run: implementTrieRun({
      init: 2,
      insertStart: 3,
      create: 7,
      existing: 9,
      markEnd: 11,
      searchStart: 14,
      searchMove: 16,
      searchFail: 17,
      searchEnd: 19,
      searchDone: 19,
    }),
  },
  optimal: {
    label: "Fixed 26-Array Nodes · Insert & Search",
    complexity:
      "Time: O(L) per operation · Space: O(26 × nodes) — direct indexing removes hash-map overhead",
    explanation: [
      "When the alphabet is lowercase English letters, each node can store a fixed array of 26 child pointers.",
      "Character ch maps to index ch - 'a', so moving to a child is an O(1) array lookup with no hashing.",
      "The trade-off is memory: each node reserves 26 slots even if most are empty.",
    ],
    code: implementTrieArrayCode,
    run: implementTrieRun({
      init: 6,
      insertStart: 7,
      create: 12,
      existing: 14,
      markEnd: 16,
      searchStart: 19,
      searchMove: 21,
      searchFail: 22,
      searchEnd: 24,
      searchDone: 24,
    }),
  },
};

/* ------------------------------------------------------------------ */
/* 02 · Longest Common Prefix                                          */
/* ------------------------------------------------------------------ */

function longestCommonPrefixTrieRun(
  words: string[],
  _query: string,
): TrieStep[] {
  const trimmed = words.filter((w) => w.length > 0);
  if (trimmed.length === 0 || words.some((w) => w.length === 0)) {
    return emptyStep(
      "At least one word is empty, so the longest common prefix is empty.",
      '""',
      { label: "Done", tone: "info" },
    );
  }

  const model = buildTrie(trimmed);
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const steps: TrieStep[] = [];
  const root = model.root;

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Insert every word into the trie, then walk down while there is only one choice.",
    nodes: snapshot(model, states, notes),
    variables: { words: trimmed.length },
    headline: "start at root",
    tag: { label: "Trie built", tone: "info" },
    codeLine: 2,
  });

  let node = root;
  let prefix = "";
  while (!node.isEnd && node.children.size === 1) {
    const [ch, child] = Array.from(node.children.entries())[0];
    states.set(node.id, "visited");
    states.set(child.id, "active");
    notes.set(child.id, "prefix");
    prefix += ch;
    steps.push({
      description: `Only child '${ch}' and the current node is not a word end → extend the common prefix to "${prefix}".`,
      nodes: snapshot(model, states, notes),
      structure: { label: "common prefix", entries: prefix.split("") },
      variables: { prefix, children: node.children.size, isEnd: node.isEnd },
      headline: `"${prefix}"`,
      tag: { label: "Still common", tone: "info" },
      codeLine: 7,
    });
    node = child;
  }

  const stopReason = node.isEnd
    ? "A word ends at this node, so the prefix cannot grow any longer."
    : node.children.size === 0
      ? "There are no more characters to follow."
      : `There are ${node.children.size} possible next characters, so the common prefix must stop.`;

  const finalPath = pathToNode(root, node);
  for (const pathNode of finalPath) {
    states.set(pathNode.id, "result");
  }
  steps.push({
    description: `${stopReason} Return "${prefix}".`,
    nodes: snapshot(model, states, notes),
    output: [prefix],
    outputLabel: "longest common prefix",
    structure: { label: "common prefix", entries: prefix.split("") },
    variables: { prefix, isEnd: node.isEnd, children: node.children.size },
    headline: `"${prefix}"`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 10,
  });
  return steps;
}

function longestCommonPrefixScanRun(
  words: string[],
  _query: string,
): TrieStep[] {
  const trimmed = words.filter((w) => w.length > 0);
  if (trimmed.length === 0 || words.some((w) => w.length === 0)) {
    return emptyStep(
      "At least one word is empty, so the longest common prefix is empty.",
      '""',
      { label: "Done", tone: "info" },
    );
  }

  const model = buildTrie(trimmed);
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const steps: TrieStep[] = [];
  const root = model.root;
  const first = trimmed[0];

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Use "${first}" as the reference word and compare one column at a time.`,
    nodes: snapshot(model, states, notes),
    variables: { reference: first, column: 0 },
    headline: `reference: "${first}"`,
    tag: { label: "Vertical scan", tone: "info" },
    codeLine: 3,
  });

  let node: TrieNodeModel | null = root;
  let prefix = "";
  for (let i = 0; i < first.length; i++) {
    const ch = first[i] ?? "";
    let mismatchWord: string | null = null;
    let shortWord = false;
    for (let j = 1; j < trimmed.length; j++) {
      const candidate = trimmed[j] ?? "";
      if (i >= candidate.length) {
        mismatchWord = candidate;
        shortWord = true;
        break;
      }
      if (candidate[i] !== ch) {
        mismatchWord = candidate;
        break;
      }
    }

    const nextNode: TrieNodeModel | null = node
      ? (node.children.get(ch) ?? null)
      : null;
    if (nextNode) {
      states.set(node?.id ?? root.id, "visited");
      states.set(nextNode.id, "active");
      node = nextNode;
    }

    if (mismatchWord !== null) {
      if (nextNode) states.set(nextNode.id, "rejected");
      const result = first.slice(0, i);
      steps.push({
        description: shortWord
          ? `Column ${i}: "${mismatchWord}" is too short to have character '${ch}' → stop with "${result}".`
          : `Column ${i}: "${mismatchWord}" has '${mismatchWord[i] ?? ""}' instead of '${ch}' → stop with "${result}".`,
        nodes: snapshot(model, states, notes),
        output: [result],
        outputLabel: "longest common prefix",
        variables: { column: i, char: ch, mismatch: mismatchWord },
        headline: `"${result}"`,
        tag: { label: "Mismatch", tone: "danger" },
        done: true,
        codeLine: 7,
      });
      return steps;
    }

    prefix += ch;
    if (nextNode) notes.set(nextNode.id, "matches");
    steps.push({
      description: `Column ${i}: every word has '${ch}' → prefix grows to "${prefix}".`,
      nodes: snapshot(model, states, notes),
      structure: { label: "common prefix", entries: prefix.split("") },
      variables: { column: i, char: ch, prefix },
      headline: `"${prefix}"`,
      tag: { label: "Column matches", tone: "info" },
      codeLine: 6,
    });
  }

  const finalNode = findNode(root, first);
  if (finalNode) {
    for (const p of pathToNode(root, finalNode)) states.set(p.id, "result");
  }
  steps.push({
    description: `Every character of the reference word matched → return "${first}".`,
    nodes: snapshot(model, states, notes),
    output: [first],
    outputLabel: "longest common prefix",
    variables: { prefix: first },
    headline: `"${first}"`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 11,
  });
  return steps;
}

const longestCommonPrefixTrieCode = [
  "function longestCommonPrefix(words) {",
  "  const root = buildTrie(words);",
  "  let node = root;",
  '  let prefix = "";',
  "  while (!node.isEnd && node.children.size === 1) {",
  "    const [ch, child] = [...node.children.entries()][0];",
  "    prefix += ch;",
  "    node = child;",
  "  }",
  "  return prefix;",
  "}",
];

const longestCommonPrefixScanCode = [
  "function longestCommonPrefix(words) {",
  '  if (words.length === 0) return "";',
  "  for (let i = 0; i < words[0].length; i++) {",
  "    const ch = words[0][i];",
  "    for (let j = 1; j < words.length; j++) {",
  "      if (i >= words[j].length || words[j][i] !== ch) {",
  "        return words[0].slice(0, i);",
  "      }",
  "    }",
  "  }",
  "  return words[0];",
  "}",
];

const longestCommonPrefix: Approaches = {
  brute: {
    label: "Trie Walk · Count Children",
    complexity:
      "Time: O(total characters) to build + O(L) to walk · Space: O(total characters)",
    explanation: [
      "Insert all words into one trie so shared prefixes are represented once.",
      "The common prefix can only continue while the current node has exactly one child and is not itself the end of a word.",
      "When the walk stops, the characters collected so far are the longest common prefix.",
    ],
    code: longestCommonPrefixTrieCode,
    run: longestCommonPrefixTrieRun,
  },
  optimal: {
    label: "Vertical Scanning · Column by Column",
    complexity:
      "Time: O(n × L) worst case · Space: O(1) extra beyond the input",
    explanation: [
      "Use the first word as the reference and compare its characters against every other word.",
      "For each column i, all words must have the same character at index i.",
      "The first missing character or mismatch ends the scan immediately.",
    ],
    code: longestCommonPrefixScanCode,
    run: longestCommonPrefixScanRun,
  },
};

/* ------------------------------------------------------------------ */
/* 03 · Replace Words                                                  */
/* ------------------------------------------------------------------ */

function replaceWordsTrieRun(dictionary: string[], sentence: string) {
  const roots = dictionary.filter((w) => w.length > 0);
  const model = buildTrie(roots);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const sentenceWords = sentence
    .split(" ")
    .map((w) => w.trim())
    .filter((w) => w.length > 0);

  if (sentenceWords.length === 0) {
    return emptyStep("The sentence has no words to replace.", '""', {
      label: "Done",
      tone: "info",
    });
  }

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Build a trie from the dictionary roots, then process each word of the sentence.",
    nodes: snapshot(model, states, notes),
    variables: { dictionary: roots.length, words: sentenceWords.length },
    headline: "trie ready",
    tag: { label: "Init", tone: "info" },
    codeLine: 2,
  });

  const result: string[] = [];

  for (const word of sentenceWords) {
    states.clear();
    notes.clear();
    states.set(root.id, "active");
    notes.set(root.id, "root");
    steps.push({
      description: `Process "${word}" by following characters until a dictionary root ends.`,
      nodes: snapshot(model, states, notes),
      variables: { word },
      headline: `word "${word}"`,
      tag: { label: "Lookup", tone: "info" },
      codeLine: 5,
    });

    let node: TrieNodeModel | null = root;
    let prefix = "";
    let found = false;
    for (const ch of word) {
      node = node ? (node.children.get(ch) ?? null) : null;
      if (!node) {
        steps.push({
          description: `There is no trie edge '${ch}' after "${prefix}" → keep the original word.`,
          nodes: snapshot(model, states, notes),
          variables: { word, prefix, kept: word },
          headline: "no root path",
          tag: { label: "Keep word", tone: "danger" },
          codeLine: 9,
        });
        break;
      }
      states.set(node.parentId === null ? root.id : node.parentId, "visited");
      states.set(node.id, "active");
      prefix += ch;
      steps.push({
        description: `Follow '${ch}' → current prefix is "${prefix}".`,
        nodes: snapshot(model, states, notes),
        variables: { word, prefix },
        headline: `prefix "${prefix}"`,
        tag: { label: "Descend", tone: "info" },
        codeLine: 10,
      });
      if (node.isEnd) {
        states.set(node.id, "result");
        notes.set(node.id, "END");
        found = true;
        steps.push({
          description: `"${prefix}" is a complete dictionary root → replace "${word}" with "${prefix}".`,
          nodes: snapshot(model, states, notes),
          variables: { word, replacement: prefix },
          headline: `replace with "${prefix}"`,
          tag: { label: "Shortest root", tone: "success" },
          codeLine: 11,
        });
        break;
      }
    }

    const chosen = found ? prefix : word;
    result.push(chosen);
    steps.push({
      description: `Resolved "${word}" → "${chosen}".`,
      nodes: snapshot(model, states, notes),
      output: [...result],
      outputLabel: "replaced words",
      variables: { word, chosen },
      headline: `"${chosen}"`,
      tag: { label: "Resolved", tone: "info" },
      codeLine: 13,
    });
  }

  steps.push({
    description: `All words processed → return "${result.join(" ")}".`,
    nodes: snapshot(model, states, notes),
    output: [result.join(" ")],
    outputLabel: "replaced sentence",
    variables: { replaced: result.length },
    headline: "Done",
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 15,
  });

  return steps;
}

function replaceWordsSetRun(dictionary: string[], sentence: string) {
  const roots = dictionary.filter((w) => w.length > 0);
  const rootSet = new Set(roots);
  const model = buildTrie(roots);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const sentenceWords = sentence
    .split(" ")
    .map((w) => w.trim())
    .filter((w) => w.length > 0);

  if (sentenceWords.length === 0) {
    return emptyStep("The sentence has no words to replace.", '""', {
      label: "Done",
      tone: "info",
    });
  }

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Put the dictionary roots in a set, then test prefixes of each sentence word from shortest to longest.",
    nodes: snapshot(model, states, notes),
    structure: { label: "root set", entries: [...rootSet].sort() },
    variables: { dictionary: rootSet.size },
    headline: "set ready",
    tag: { label: "Init", tone: "info" },
    codeLine: 2,
  });

  const result: string[] = [];

  for (const word of sentenceWords) {
    states.clear();
    notes.clear();
    states.set(root.id, "active");
    notes.set(root.id, "root");
    let node: TrieNodeModel | null = root;
    let replacement = word;
    let matched = false;

    for (let len = 1; len <= word.length; len++) {
      const prefix = word.slice(0, len);
      if (node) {
        node = node.children.get(prefix[prefix.length - 1] ?? "") ?? null;
        if (node) {
          states.set(node.id, "active");
          notes.set(node.id, `${len}`);
        }
      }

      if (rootSet.has(prefix)) {
        if (node) {
          states.set(node.id, "result");
          notes.set(node.id, "END");
        }
        replacement = prefix;
        matched = true;
        steps.push({
          description: `Prefix "${prefix}" is in the root set → replace "${word}" with "${prefix}".`,
          nodes: snapshot(model, states, notes),
          structure: { label: "root set", entries: [...rootSet].sort() },
          variables: { word, prefix, found: true },
          headline: `"${prefix}"`,
          tag: { label: "Shortest root", tone: "success" },
          codeLine: 9,
        });
        break;
      }

      steps.push({
        description: `Prefix "${prefix}" is not in the root set → try a longer prefix.`,
        nodes: snapshot(model, states, notes),
        structure: { label: "root set", entries: [...rootSet].sort() },
        variables: { word, prefix, found: false },
        headline: `check "${prefix}"`,
        tag: { label: "Keep looking", tone: "info" },
        codeLine: 8,
      });
    }

    result.push(replacement);
    steps.push({
      description: matched
        ? `Resolved "${word}" → "${replacement}".`
        : `No prefix matched → keep "${word}".`,
      nodes: snapshot(model, states, notes),
      output: [...result],
      outputLabel: "replaced words",
      variables: { word, replacement },
      headline: `"${replacement}"`,
      tag: { label: "Resolved", tone: "info" },
      codeLine: 13,
    });
  }

  steps.push({
    description: `All words processed → return "${result.join(" ")}".`,
    nodes: snapshot(model, states, notes),
    output: [result.join(" ")],
    outputLabel: "replaced sentence",
    variables: { replaced: result.length },
    headline: "Done",
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 15,
  });

  return steps;
}

const replaceWordsTrieCode = [
  "function replaceWords(dictionary, sentence) {",
  "  const root = buildTrie(dictionary);",
  "  const result = [];",
  '  for (const word of sentence.split(" ")) {',
  "    let node = root;",
  '    let replacement = "";',
  "    for (const ch of word) {",
  "      node = node.children.get(ch);",
  "      if (!node) break;",
  "      replacement += ch;",
  "      if (node.isEnd) break;",
  "    }",
  "    result.push(node && node.isEnd ? replacement : word);",
  "  }",
  '  return result.join(" ");',
  "}",
];

const replaceWordsSetCode = [
  "function replaceWords(dictionary, sentence) {",
  "  const roots = new Set(dictionary);",
  "  const result = [];",
  '  for (const word of sentence.split(" ")) {',
  "    let replacement = word;",
  "    for (let len = 1; len <= word.length; len++) {",
  "      const prefix = word.slice(0, len);",
  "      if (roots.has(prefix)) {",
  "        replacement = prefix;",
  "        break;",
  "      }",
  "    }",
  "    result.push(replacement);",
  "  }",
  '  return result.join(" ");',
  "}",
];

const replaceWords: Approaches = {
  brute: {
    label: "Trie · Shortest Root Walk",
    complexity:
      "Time: O(total dictionary characters + sentence characters) · Space: O(total dictionary characters)",
    explanation: [
      "Build a trie of all dictionary roots once.",
      "For each word in the sentence, walk characters through the trie and stop at the first node marked isEnd.",
      "That first end is the shortest prefix that is a root; if the path breaks, keep the original word.",
    ],
    code: replaceWordsTrieCode,
    run: replaceWordsTrieRun,
  },
  optimal: {
    label: "Hash Set · Test Prefixes",
    complexity:
      "Time: O(total dictionary characters + Σ word length²) · Space: O(total dictionary characters)",
    explanation: [
      "Store every dictionary root in a hash set for O(1) membership checks.",
      "For each word, build prefixes from length 1 upward and stop at the first one found in the set.",
      "Checking shorter prefixes first guarantees the shortest root wins.",
    ],
    code: replaceWordsSetCode,
    run: replaceWordsSetRun,
  },
};

/* ------------------------------------------------------------------ */
/* 04 · Add and Search Words Data Structure                            */
/* ------------------------------------------------------------------ */

function addAndSearchRecursiveRun(words: string[], pattern: string) {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const search = pattern;

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Trie contains ${words.length} word(s). Search for "${search}" with recursive wildcard DFS.`,
    nodes: snapshot(model, states, notes),
    variables: { words: words.length, pattern: search },
    headline: `search("${search}")`,
    tag: { label: "Init", tone: "info" },
    codeLine: 4,
  });

  if (!search) {
    steps.push({
      description:
        "The pattern is empty; only an empty stored word could match, so return false.",
      nodes: snapshot(model, states, notes),
      variables: { pattern: search, found: false },
      headline: "return false",
      tag: { label: "False", tone: "danger" },
      done: true,
      codeLine: 7,
    });
    return steps;
  }

  const dfs = (node: TrieNodeModel, index: number): boolean => {
    states.set(node.id, "active");
    notes.set(node.id, index < search.length ? `i=${index}` : "END?");
    steps.push({
      description:
        index === search.length
          ? `Reached the end of the pattern at node '${node.char}' — check isEnd (${node.isEnd}).`
          : `At node '${node.char}', index ${index}: match '${search[index] ?? ""}'.`,
      nodes: snapshot(model, states, notes),
      variables: {
        index,
        node: node.char,
        token: search[index] ?? "end",
        isEnd: node.isEnd,
      },
      headline: `dfs('${node.char}', i=${index})`,
      tag: { label: "DFS", tone: "info" },
      codeLine: index === search.length ? 7 : search[index] === "." ? 10 : 9,
    });

    if (index === search.length) {
      if (node.isEnd) {
        states.set(node.id, "result");
        notes.set(node.id, "END");
        return true;
      }
      states.set(node.id, "rejected");
      return false;
    }

    const ch = search[index] ?? "";
    if (ch !== ".") {
      const child = node.children.get(ch);
      if (!child) {
        states.set(node.id, "rejected");
        return false;
      }
      return dfs(child, index + 1);
    }

    const children = Array.from(node.children.values()).sort((a, b) =>
      a.char.localeCompare(b.char),
    );
    for (const child of children) {
      if (dfs(child, index + 1)) return true;
      states.set(child.id, "rejected");
    }
    return false;
  };

  const found = dfs(root, 0);
  if (found) {
    steps.push({
      description: `A stored word matches the pattern "${search}" → return true.`,
      nodes: snapshot(model, states, notes),
      output: [search, "true"],
      outputLabel: "search result",
      variables: { pattern: search, found: true },
      headline: "Found",
      tag: { label: "True", tone: "success" },
      done: true,
      codeLine: 7,
    });
  } else {
    states.set(root.id, "rejected");
    steps.push({
      description: `Every branch failed for the pattern "${search}" → return false.`,
      nodes: snapshot(model, states, notes),
      output: [search, "false"],
      outputLabel: "search result",
      variables: { pattern: search, found: false },
      headline: "No match",
      tag: { label: "False", tone: "danger" },
      done: true,
      codeLine: 13,
    });
  }
  return steps;
}

function addAndSearchIterativeRun(words: string[], pattern: string) {
  const model = buildTrie(words);
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const root = model.root;
  const search = pattern;
  const stack: { node: TrieNodeModel; index: number; prefix: string }[] = [
    { node: root, index: 0, prefix: "" },
  ];

  const stackEntries = () =>
    stack.map((entry) => `${entry.prefix || "root"}@${entry.index}`);

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description: `Trie contains ${words.length} word(s). Search for "${search}" with an explicit stack.`,
    nodes: snapshot(model, states, notes),
    structure: { label: "stack", entries: stackEntries() },
    variables: { words: words.length, pattern: search },
    headline: `search("${search}")`,
    tag: { label: "Init", tone: "info" },
    codeLine: 5,
  });

  if (!search) {
    steps.push({
      description:
        "The pattern is empty; no non-empty stored word can match, so return false.",
      nodes: snapshot(model, states, notes),
      variables: { pattern: search, found: false },
      headline: "return false",
      tag: { label: "False", tone: "danger" },
      done: true,
      codeLine: 22,
    });
    return steps;
  }

  let found = false;
  while (stack.length) {
    const current = stack.pop() as {
      node: TrieNodeModel;
      index: number;
      prefix: string;
    };
    const { node, index, prefix } = current;
    states.set(node.id, "active");
    notes.set(node.id, `i=${index}`);
    steps.push({
      description: `Pop '${prefix || "root"}' at index ${index} and compare '${search[index] ?? "end"}'.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "stack", entries: stackEntries() },
      variables: {
        node: node.char,
        prefix: prefix || "root",
        index,
        token: search[index] ?? "end",
      },
      headline: `pop "${prefix || "root"}"`,
      tag: { label: "Stack", tone: "info" },
      codeLine: 7,
    });

    if (index === search.length) {
      if (node.isEnd) {
        states.set(node.id, "result");
        notes.set(node.id, "END");
        found = true;
        steps.push({
          description: `"${prefix}" is a stored word and the pattern is consumed → return true.`,
          nodes: snapshot(model, states, notes),
          structure: { label: "stack", entries: stackEntries() },
          output: [search, "true"],
          outputLabel: "search result",
          variables: { prefix, found: true },
          headline: "Found",
          tag: { label: "True", tone: "success" },
          done: true,
          codeLine: 9,
        });
        break;
      }
      states.set(node.id, "rejected");
      continue;
    }

    const ch = search[index] ?? "";
    if (ch !== ".") {
      const child = node.children.get(ch);
      if (child) {
        stack.push({ node: child, index: index + 1, prefix: prefix + ch });
        steps.push({
          description: `Pattern character '${ch}' is a literal → push its child '${ch}'.`,
          nodes: snapshot(model, states, notes),
          structure: { label: "stack", entries: stackEntries() },
          variables: { pushed: prefix + ch, index: index + 1 },
          headline: `push "${prefix + ch}"`,
          tag: { label: "Push", tone: "info" },
          codeLine: 15,
        });
      } else {
        states.set(node.id, "rejected");
      }
    } else {
      const children = Array.from(node.children.values()).sort((a, b) =>
        b.char.localeCompare(a.char),
      );
      for (const child of children) {
        stack.push({
          node: child,
          index: index + 1,
          prefix: prefix + child.char,
        });
      }
      steps.push({
        description: `'.' matches any character → push ${children.length} possible child branch(es).`,
        nodes: snapshot(model, states, notes),
        structure: { label: "stack", entries: stackEntries() },
        variables: { pushed: children.length, index: index + 1 },
        headline: `branch × ${children.length}`,
        tag: { label: "Wildcard", tone: "info" },
        codeLine: 18,
      });
    }
  }

  if (!found) {
    states.set(root.id, "rejected");
    steps.push({
      description: `The stack is empty and no path matched "${search}" → return false.`,
      nodes: snapshot(model, states, notes),
      output: [search, "false"],
      outputLabel: "search result",
      variables: { pattern: search, found: false },
      headline: "No match",
      tag: { label: "False", tone: "danger" },
      done: true,
      codeLine: 22,
    });
  }
  return steps;
}

const addAndSearchRecursiveCode = [
  "class WordDictionary {",
  "  constructor() { this.root = { children: new Map(), isEnd: false }; }",
  "  addWord(word) { /* insert into trie */ }",
  "  search(word) { return this.dfs(this.root, word, 0); }",
  "  dfs(node, word, i) {",
  "    if (!node) return false;",
  "    if (i === word.length) return node.isEnd;",
  "    const ch = word[i];",
  '    if (ch !== ".") return this.dfs(node.children.get(ch), word, i + 1);',
  "    for (const child of node.children.values()) {",
  "      if (this.dfs(child, word, i + 1)) return true;",
  "    }",
  "    return false;",
  "  }",
  "}",
];

const addAndSearchIterativeCode = [
  "class WordDictionary {",
  "  constructor() { this.root = { children: new Map(), isEnd: false }; }",
  "  addWord(word) { /* insert into trie */ }",
  "  search(word) {",
  "    const stack = [[this.root, 0]];",
  "    while (stack.length) {",
  "      const [node, i] = stack.pop();",
  "      if (i === word.length) {",
  "        if (node.isEnd) return true;",
  "        continue;",
  "      }",
  "      const ch = word[i];",
  '      if (ch !== ".") {',
  "        const child = node.children.get(ch);",
  "        if (child) stack.push([child, i + 1]);",
  "      } else {",
  "        for (const child of node.children.values()) {",
  "          stack.push([child, i + 1]);",
  "        }",
  "      }",
  "    }",
  "    return false;",
  "  }",
  "}",
];

const addAndSearch: Approaches = {
  brute: {
    label: "Recursive Wildcard DFS",
    complexity:
      "Time: O(26^wildcards × L) worst case · Space: O(L) recursion stack",
    explanation: [
      "A literal character has one possible child, so the search simply descends into it.",
      "A '.' can match any child, so the recursion tries every child branch at that index.",
      "When the pattern is fully consumed, the current node must be marked isEnd.",
    ],
    code: addAndSearchRecursiveCode,
    run: addAndSearchRecursiveRun,
  },
  optimal: {
    label: "Iterative Stack Wildcard Search",
    complexity:
      "Time: O(26^wildcards × L) worst case · Space: O(26^wildcards) stack entries",
    explanation: [
      "Each stack entry stores a node and the pattern index matched so far.",
      "Literal characters push their single matching child; '.' pushes every child.",
      "If a popped entry lands at the end of the pattern and is marked isEnd, a word matches.",
    ],
    code: addAndSearchIterativeCode,
    run: addAndSearchIterativeRun,
  },
};

/* ------------------------------------------------------------------ */
/* 05 · Search Suggestions System                                      */
/* ------------------------------------------------------------------ */

function suggestionsTrieRun(products: string[], searchWord: string) {
  const query = searchWord.trim();
  const cleanProducts = products.filter((p) => p.length > 0);
  if (!query || cleanProducts.length === 0) {
    return emptyStep(
      "Typing starts with no products or an empty search word, so every prefix returns no suggestions.",
      "[]",
      { label: "Done", tone: "info" },
    );
  }

  const model = buildTrie(cleanProducts);
  const root = model.root;
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  let node: TrieNodeModel | null = root;
  let prefix = "";
  let lastSuggestions: string[] = [];

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Build a trie from the products, then type the search word one character at a time.",
    nodes: snapshot(model, states, notes),
    variables: { products: cleanProducts.length },
    headline: "trie ready",
    tag: { label: "Init", tone: "info" },
    codeLine: 2,
  });

  for (let i = 0; i < query.length; i++) {
    const ch = query[i] ?? "";
    prefix += ch;
    states.clear();
    notes.clear();

    if (!node) {
      steps.push({
        description: `There is no child '${ch}' after the previous prefix → suggestions for "${prefix}" are empty.`,
        nodes: snapshot(model, states, notes),
        output: [],
        outputLabel: `suggestions for "${prefix}"`,
        variables: { prefix, count: 0 },
        headline: "[]",
        tag: { label: "No matches", tone: "danger" },
        codeLine: 9,
      });
      lastSuggestions = [];
      continue;
    }

    node = node.children.get(ch) ?? null;
    if (!node) {
      steps.push({
        description: `There is no child '${ch}' after the previous prefix → suggestions for "${prefix}" are empty.`,
        nodes: snapshot(model, states, notes),
        output: [],
        outputLabel: `suggestions for "${prefix}"`,
        variables: { prefix, count: 0 },
        headline: "[]",
        tag: { label: "No matches", tone: "danger" },
        codeLine: 9,
      });
      lastSuggestions = [];
      continue;
    }

    const path = pathToNode(root, node);
    for (const pathNode of path) {
      states.set(pathNode.id, pathNode.id === node.id ? "active" : "visited");
      if (pathNode.id === root.id) notes.set(pathNode.id, "root");
      else notes.set(pathNode.id, prefix);
    }

    const collected = collectWords(node, prefix, 3);
    for (const endNode of collected.ends) {
      states.set(endNode.id, "result");
      notes.set(endNode.id, "END");
    }
    lastSuggestions = collected.words;
    steps.push({
      description:
        collected.words.length > 0
          ? `Prefix "${prefix}" → lexicographic DFS returns [${collected.words.join(", ")}].`
          : `Prefix "${prefix}" has no words ending below it → [].`,
      nodes: snapshot(model, states, notes),
      output: collected.words,
      outputLabel: `suggestions for "${prefix}"`,
      variables: { prefix, suggestions: collected.words.length },
      headline: collected.words.length ? collected.words.join(", ") : "[]",
      tag: {
        label: "Top 3",
        tone: collected.words.length ? "success" : "danger",
      },
      codeLine: 12,
    });
  }

  steps.push({
    description:
      "All search characters processed — the collected suggestions are the answer.",
    nodes: snapshot(model, states, notes),
    output: lastSuggestions,
    outputLabel: `suggestions after "${prefix}"`,
    variables: { prefixes: query.length },
    headline: "Done",
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 14,
  });
  return steps;
}

function suggestionsBinaryRun(products: string[], searchWord: string) {
  const query = searchWord.trim();
  const sorted = [...products.filter((p) => p.length > 0)].sort();
  if (!query || sorted.length === 0) {
    return emptyStep(
      "Typing starts with no products or an empty search word, so every prefix returns no suggestions.",
      "[]",
      { label: "Done", tone: "info" },
    );
  }

  const model = buildTrie(sorted);
  const root = model.root;
  const steps: TrieStep[] = [];
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  let prefix = "";
  let lastSuggestions: string[] = [];

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Sort the products once, then use binary search to find the first product with each typed prefix.",
    nodes: snapshot(model, states, notes),
    structure: { label: "sorted products", entries: sorted },
    variables: { products: sorted.length },
    headline: "products sorted",
    tag: { label: "Init", tone: "info" },
    codeLine: 2,
  });

  for (let i = 0; i < query.length; i++) {
    const ch = query[i] ?? "";
    prefix += ch;

    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((sorted[mid] ?? "") < prefix) lo = mid + 1;
      else hi = mid;
    }

    const matches: string[] = [];
    for (let j = lo; j < sorted.length; j++) {
      const product = sorted[j] ?? "";
      if (!product.startsWith(prefix)) break;
      matches.push(product);
      if (matches.length === 3) break;
    }
    lastSuggestions = matches;

    states.clear();
    notes.clear();
    const prefixNode = findNode(root, prefix);
    const prefixPath = prefixNode ? pathToNode(root, prefixNode) : null;
    if (prefixPath) {
      for (const pathNode of prefixPath) {
        states.set(
          pathNode.id,
          pathNode.id === prefixNode?.id ? "active" : "visited",
        );
        if (pathNode.id === root.id) notes.set(pathNode.id, "root");
      }
    } else {
      let cursor = root;
      for (const c of prefix) {
        const next = cursor.children.get(c);
        if (!next) break;
        cursor = next;
      }
      states.set(cursor.id, "rejected");
    }
    for (const match of matches) {
      const endNode = findNode(root, match);
      if (endNode) {
        states.set(endNode.id, "result");
        notes.set(endNode.id, "END");
      }
    }

    steps.push({
      description: `Prefix "${prefix}": lower_bound points at index ${lo} and the first up-to-3 matching products are ${matches.length ? `[${matches.join(", ")}]` : "[]"}.`,
      nodes: snapshot(model, states, notes),
      output: matches,
      outputLabel: `suggestions for "${prefix}"`,
      structure: { label: "sorted products", entries: sorted },
      variables: { prefix, lo, matches: matches.length },
      headline: matches.length ? matches.join(", ") : "[]",
      tag: { label: "Top 3", tone: matches.length ? "success" : "danger" },
      codeLine: 14,
    });
  }

  steps.push({
    description:
      "All search characters processed — return the suggestions collected for every prefix.",
    nodes: snapshot(model, states, notes),
    output: lastSuggestions,
    outputLabel: `suggestions after "${prefix}"`,
    variables: { prefixes: query.length },
    headline: "Done",
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 20,
  });
  return steps;
}

const suggestionsTrieCode = [
  "function suggestedProducts(products, searchWord) {",
  "  const root = buildTrie(products);",
  "  const answer = [];",
  "  let node = root;",
  '  let prefix = "";',
  "  for (const ch of searchWord) {",
  "    prefix += ch;",
  "    node = node ? node.children.get(ch) : null;",
  "    if (!node) { answer.push([]); continue; }",
  "    const suggestions = [];",
  "    dfs(node, prefix, suggestions);",
  "    answer.push(suggestions.slice(0, 3));",
  "  }",
  "  return answer;",
  "}",
  "function dfs(node, prefix, out) {",
  "  if (out.length === 3) return;",
  "  if (node.isEnd) out.push(prefix);",
  "  for (const ch of [...node.children.keys()].sort()) {",
  "    dfs(node.children.get(ch), prefix + ch, out);",
  "  }",
  "}",
];

const suggestionsBinaryCode = [
  "function suggestedProducts(products, searchWord) {",
  "  const sorted = [...products].sort();",
  "  const answer = [];",
  '  let prefix = "";',
  "  for (const ch of searchWord) {",
  "    prefix += ch;",
  "    let lo = 0, hi = sorted.length;",
  "    while (lo < hi) {",
  "      const mid = (lo + hi) >> 1;",
  "      if (sorted[mid] < prefix) lo = mid + 1;",
  "      else hi = mid;",
  "    }",
  "    const matches = [];",
  "    for (let i = lo; i < sorted.length && sorted[i].startsWith(prefix); i++) {",
  "      matches.push(sorted[i]);",
  "      if (matches.length === 3) break;",
  "    }",
  "    answer.push(matches);",
  "  }",
  "  return answer;",
  "}",
];

const searchSuggestions: Approaches = {
  brute: {
    label: "Trie + Lexicographic DFS",
    complexity:
      "Time: O(total product characters + typed characters + 3 × word length) · Space: O(total product characters)",
    explanation: [
      "Insert every product into a trie so a typed prefix corresponds to one node.",
      "From that node, run a pre-order DFS over children in sorted character order.",
      "The first three words whose nodes are marked isEnd are the top three suggestions.",
    ],
    code: suggestionsTrieCode,
    run: suggestionsTrieRun,
  },
  optimal: {
    label: "Sorted Products + Binary Search",
    complexity:
      "Time: O(P log P + Q log P + 3Q · L) · Space: O(P) for the sorted copy",
    explanation: [
      "Sorting the products lexicographically turns each prefix query into a contiguous range.",
      "Binary search finds the first product that is >= the typed prefix (lower_bound).",
      "Walk right from that index, collecting at most three products that still start with the prefix.",
    ],
    code: suggestionsBinaryCode,
    run: suggestionsBinaryRun,
  },
};

/* ------------------------------------------------------------------ */
/* 06 · Extra Characters in a String                                   */
/* ------------------------------------------------------------------ */

function extraCharsRecursiveRun(dictionary: string[], sentence: string) {
  const words = dictionary.filter((w) => w.length > 0);
  const s = sentence;
  const model = buildTrie(words);
  const root = model.root;
  const n = s.length;
  const memo = new Map<number, number>();
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const steps: TrieStep[] = [];

  const memoEntries = () =>
    Array.from(memo.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([idx, value]) => `${idx}:${value}`);

  if (n === 0) {
    return emptyStep(
      "The sentence is empty, so the minimum extra characters is 0.",
      "0",
      { label: "Done", tone: "success" },
    );
  }

  steps.push({
    description:
      "Build a trie from the dictionary, then recursively try skipping one character or matching a dictionary word.",
    nodes: snapshot(model, states, notes),
    structure: { label: "memo", entries: [] },
    variables: { sentence: `"${s}"`, words: words.length },
    headline: "memo ready",
    tag: { label: "Init", tone: "info" },
    codeLine: 2,
  });

  const solve = (start: number): number => {
    if (start === n) return 0;
    const cached = memo.get(start);
    if (cached !== undefined) return cached;

    states.clear();
    notes.clear();
    states.set(root.id, "active");
    notes.set(root.id, "root");

    const skipped = 1 + solve(start + 1);
    let best = skipped;
    steps.push({
      description: `solve(${start}): option 1 skips '${s[start] ?? ""}' → 1 + solve(${start + 1}) = ${skipped}.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "memo", entries: memoEntries() },
      variables: { start, skipCost: skipped },
      headline: `skip '${s[start] ?? ""}'`,
      tag: { label: "Try skipping", tone: "info" },
      codeLine: 8,
    });

    let node: TrieNodeModel | null = root;
    for (let i = start; i < n; i++) {
      const ch = s[i] ?? "";
      node = node ? (node.children.get(ch) ?? null) : null;
      if (!node) {
        steps.push({
          description: `solve(${start}): no trie edge '${ch}' at position ${i} → stop matching.`,
          nodes: snapshot(model, states, notes),
          structure: { label: "memo", entries: memoEntries() },
          variables: { start, index: i, char: ch },
          headline: "path ends",
          tag: { label: "No word path", tone: "danger" },
          codeLine: 12,
        });
        break;
      }
      states.set(node.id, "active");
      notes.set(node.id, `i=${i}`);
      steps.push({
        description: `solve(${start}): follow '${ch}' → prefix "${s.slice(start, i + 1)}".`,
        nodes: snapshot(model, states, notes),
        structure: { label: "memo", entries: memoEntries() },
        variables: { start, index: i, char: ch },
        headline: `"${s.slice(start, i + 1)}"`,
        tag: { label: "Match trie", tone: "info" },
        codeLine: 11,
      });

      if (node.isEnd) {
        states.set(node.id, "result");
        notes.set(node.id, "END");
        const candidate = solve(i + 1);
        const previous = best;
        if (candidate < best) best = candidate;
        steps.push({
          description: `"${s.slice(start, i + 1)}" is a dictionary word → solve(${i + 1}) = ${candidate}; best becomes ${best} (was ${previous}).`,
          nodes: snapshot(model, states, notes),
          structure: { label: "memo", entries: memoEntries() },
          variables: { start, wordEnd: i + 1, candidate, best },
          headline: `word → cost ${candidate}`,
          tag: { label: "Word match", tone: "success" },
          codeLine: 13,
        });
      }
    }

    memo.set(start, best);
    steps.push({
      description: `Store memo[${start}] = ${best}.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "memo", entries: memoEntries() },
      variables: { start, best },
      headline: `memo[${start}] = ${best}`,
      tag: { label: "Memoized", tone: "info" },
      codeLine: 15,
    });
    return best;
  };

  const answer = solve(0);
  steps.push({
    description: `solve(0) returns ${answer} — that is the minimum number of extra characters.`,
    nodes: snapshot(model, states, notes),
    output: [answer],
    outputLabel: "minimum extra characters",
    structure: { label: "memo", entries: memoEntries() },
    variables: { answer },
    headline: `${answer}`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 18,
  });
  return steps;
}

function extraCharsIterativeRun(dictionary: string[], sentence: string) {
  const words = dictionary.filter((w) => w.length > 0);
  const s = sentence;
  const model = buildTrie(words);
  const root = model.root;
  const n = s.length;
  const dp = new Array<number>(n + 1).fill(0);
  const states: StateMap = new Map();
  const notes: NoteMap = new Map();
  const steps: TrieStep[] = [];

  const dpEntries = (from: number) =>
    Array.from({ length: n - from + 1 }, (_, k) => from + k).map(
      (idx) => `${idx}:${dp[idx] ?? 0}`,
    );

  states.set(root.id, "active");
  notes.set(root.id, "root");
  steps.push({
    description:
      "Start from the empty suffix: dp[n] = 0, then fill dp from right to left.",
    nodes: snapshot(model, states, notes),
    structure: { label: "dp", entries: dpEntries(n) },
    variables: { n },
    headline: `dp[${n}] = 0`,
    tag: { label: "Init", tone: "info" },
    codeLine: 4,
  });

  for (let i = n - 1; i >= 0; i--) {
    states.clear();
    notes.clear();
    states.set(root.id, "active");
    notes.set(root.id, "root");
    dp[i] = 1 + (dp[i + 1] ?? 0);
    steps.push({
      description: `i=${i}: skipping '${s[i] ?? ""}' gives dp[${i}] = 1 + dp[${i + 1}] = ${dp[i]}.`,
      nodes: snapshot(model, states, notes),
      structure: { label: "dp", entries: dpEntries(i) },
      variables: { i, skipCost: dp[i] ?? 0 },
      headline: `skip '${s[i] ?? ""}'`,
      tag: { label: "Initialize", tone: "info" },
      codeLine: 6,
    });

    let node: TrieNodeModel | null = root;
    for (let j = i; j < n; j++) {
      const ch = s[j] ?? "";
      node = node ? (node.children.get(ch) ?? null) : null;
      if (!node) {
        steps.push({
          description: `At i=${i}, no trie edge '${ch}' at j=${j} → stop trying longer words.`,
          nodes: snapshot(model, states, notes),
          structure: { label: "dp", entries: dpEntries(i) },
          variables: { i, j, char: ch },
          headline: "stop matching",
          tag: { label: "No path", tone: "danger" },
          codeLine: 10,
        });
        break;
      }
      states.set(node.id, "active");
      notes.set(node.id, `j=${j}`);
      steps.push({
        description: `At i=${i}, follow '${ch}' → prefix "${s.slice(i, j + 1)}".`,
        nodes: snapshot(model, states, notes),
        structure: { label: "dp", entries: dpEntries(i) },
        variables: { i, j, char: ch },
        headline: `"${s.slice(i, j + 1)}"`,
        tag: { label: "Match trie", tone: "info" },
        codeLine: 9,
      });

      if (node.isEnd) {
        const previous = dp[i] ?? 0;
        dp[i] = Math.min(previous, dp[j + 1] ?? 0);
        states.set(node.id, "result");
        notes.set(node.id, "END");
        steps.push({
          description: `"${s.slice(i, j + 1)}" is a word → dp[${i}] = min(${previous}, dp[${j + 1}]) = ${dp[i]}.`,
          nodes: snapshot(model, states, notes),
          structure: { label: "dp", entries: dpEntries(i) },
          variables: { i, wordEnd: j + 1, dp: dp[i] ?? 0 },
          headline: `dp[${i}] = ${dp[i]}`,
          tag: { label: "Word match", tone: "success" },
          codeLine: 11,
        });
      }
    }
  }

  steps.push({
    description: `dp[0] = ${dp[0] ?? 0} — the minimum number of extra characters.`,
    nodes: snapshot(model, states, notes),
    output: [dp[0] ?? 0],
    outputLabel: "minimum extra characters",
    structure: { label: "dp", entries: dpEntries(0) },
    variables: { answer: dp[0] ?? 0 },
    headline: `${dp[0] ?? 0}`,
    tag: { label: "Done", tone: "success" },
    done: true,
    codeLine: 14,
  });
  return steps;
}

const extraCharsRecursiveCode = [
  "function minExtraChar(sentence, dictionary) {",
  "  const root = buildTrie(dictionary);",
  "  const n = sentence.length;",
  "  const memo = new Map();",
  "  function solve(start) {",
  "    if (start === n) return 0;",
  "    if (memo.has(start)) return memo.get(start);",
  "    let best = 1 + solve(start + 1);",
  "    let node = root;",
  "    for (let i = start; i < n; i++) {",
  "      node = node.children.get(sentence[i]);",
  "      if (!node) break;",
  "      if (node.isEnd) best = Math.min(best, solve(i + 1));",
  "    }",
  "    memo.set(start, best);",
  "    return best;",
  "  }",
  "  return solve(0);",
  "}",
];

const extraCharsIterativeCode = [
  "function minExtraChar(sentence, dictionary) {",
  "  const root = buildTrie(dictionary);",
  "  const n = sentence.length;",
  "  const dp = new Array(n + 1).fill(0);",
  "  for (let i = n - 1; i >= 0; i--) {",
  "    dp[i] = 1 + dp[i + 1];",
  "    let node = root;",
  "    for (let j = i; j < n; j++) {",
  "      node = node.children.get(sentence[j]);",
  "      if (!node) break;",
  "      if (node.isEnd) dp[i] = Math.min(dp[i], dp[j + 1]);",
  "    }",
  "  }",
  "  return dp[0];",
  "}",
];

const extraCharacters: Approaches = {
  brute: {
    label: "Trie + Recursive Memo",
    complexity:
      "Time: O(n × max word length × dictionary walk) · Space: O(n + total dictionary characters)",
    explanation: [
      "solve(start) computes the minimum extra characters needed for the suffix sentence[start..].",
      "Skip sentence[start] at cost 1 + solve(start + 1), then start a trie walk to try every dictionary word beginning at start.",
      "When a dictionary word ends at i+1, solve(i+1) is a candidate answer; memoize the best for each start.",
    ],
    code: extraCharsRecursiveCode,
    run: extraCharsRecursiveRun,
  },
  optimal: {
    label: "Trie + Iterative DP",
    complexity:
      "Time: O(n × max word length) · Space: O(n + total dictionary characters)",
    explanation: [
      "dp[i] is the minimum extra characters needed for sentence[i..n-1], with dp[n] = 0.",
      "Process i from right to left: skipping the character costs 1 + dp[i+1].",
      "Walk a trie starting at i; whenever a word ends at j, update dp[i] with dp[j+1].",
    ],
    code: extraCharsIterativeCode,
    run: extraCharsIterativeRun,
  },
};

export const implementTrieApproaches: Approaches = implementTrie;
export const longestCommonPrefixApproaches: Approaches = longestCommonPrefix;
export const replaceWordsApproaches: Approaches = replaceWords;
export const addAndSearchApproaches: Approaches = addAndSearch;
export const searchSuggestionsApproaches: Approaches = searchSuggestions;
export const extraCharactersApproaches: Approaches = extraCharacters;
