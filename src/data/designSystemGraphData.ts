import rawHierarchy from "@/data/systemDesignHierarchy.json";

export interface HierarchyDomainDef {
  id: string;
  num: number;
  name: string;
  color: string;
  nodeCount: number;
  stepIndices: number[];
}

export interface HierarchyMeta {
  rootLabel: string;
  domainCount: number;
  nodeCount: number;
  maxDepth: number;
  source: string;
}

type RawHierarchyTuple = [
  label: string,
  note: string,
  domainIdx: number,
  depth: number,
  parentIdx: number,
];

interface RawHierarchyPayload {
  meta: HierarchyMeta;
  domains: HierarchyDomainDef[];
  nodes: RawHierarchyTuple[];
  crossLinks: [number, number][];
}

export interface GraphNodeData {
  id: string;
  idx: number;
  label: string;
  desc: string;
  pillarId: string;
  pillarName: string;
  stepIndices: number[];
  path: string[];
  tier: number;
  parentId: string | null;
  childrenIds: string[];
  color: string;
  bx: number;
  by: number;
  phaseX: number;
  phaseY: number;
  ampX: number;
  ampY: number;
  speed: number;
}

export interface GraphLinkData {
  id: string;
  aId: string;
  bId: string;
  aIdx: number;
  bIdx: number;
  color: string;
  isHierarchyEdge: boolean;
}

export interface BuiltDesignSystemGraph {
  meta: HierarchyMeta;
  domains: HierarchyDomainDef[];
  nodes: GraphNodeData[];
  links: GraphLinkData[];
  nodeById: Record<string, GraphNodeData>;
  adjacency: Record<string, string[]>;
}

const payload = rawHierarchy as unknown as RawHierarchyPayload;

export const GRAPH_WORLD_W = 5600;
export const GRAPH_WORLD_H = 3800;

export const HIERARCHY_META: HierarchyMeta = payload.meta;
export const HIERARCHY_DOMAINS: HierarchyDomainDef[] = payload.domains;
export const GRAPH_HIERARCHY: HierarchyDomainDef[] = payload.domains;

// Permutes indices cleanly across the 2D torus using the R2 low-discrepancy quasirandom sequence
// so all 33 domain colors scatter evenly across space in O(N) time (< 4ms for 3,674 nodes).
const PHI2 = 1.324717957244746;
const ALPHA_X = 1 / PHI2;
const ALPHA_Y = 1 / (PHI2 * PHI2);

let cachedGraph: BuiltDesignSystemGraph | null = null;

export function buildDesignSystemGraph(): BuiltDesignSystemGraph {
  if (cachedGraph) return cachedGraph;

  const rawNodes = payload.nodes;
  const domains = payload.domains;
  const nLen = rawNodes.length;
  const nodes: GraphNodeData[] = new Array(nLen);
  const nodeById: Record<string, GraphNodeData> = {};

  // First pass: instantiate all nodes with domain metadata & fast deterministic positions
  for (let i = 0; i < nLen; i++) {
    const [label, note, domIdx, depth, parentIdx] = rawNodes[i] ?? [
      "Node",
      "",
      -1,
      0,
      -1,
    ];
    const dom = domIdx >= 0 ? domains[domIdx] : undefined;
    const id = i === 0 ? "root" : `n-${i}`;
    const parentId =
      parentIdx >= 0 ? (parentIdx === 0 ? "root" : `n-${parentIdx}`) : null;
    const color = dom?.color ?? "#f8fafc";
    const pillarId = dom?.id ?? "all";
    const pillarName = dom?.name ?? payload.meta.rootLabel;

    // Shuffle index for color-mixed uniform scattering on canvas
    const mixedSeq = (i * 2654435761) >>> 0;
    const u = (((mixedSeq * ALPHA_X) % 1) + 1) % 1;
    const v = (((mixedSeq * ALPHA_Y) % 1) + 1) % 1;
    const bx =
      i === 0 ? Math.round(GRAPH_WORLD_W * 0.5) : Math.round(u * GRAPH_WORLD_W);
    const by =
      i === 0 ? Math.round(GRAPH_WORLD_H * 0.5) : Math.round(v * GRAPH_WORLD_H);

    const h1 = (i * 2654435761) >>> 0;
    const h2 = ((i + 17) * 2246822519) >>> 0;

    const node: GraphNodeData = {
      id,
      idx: i,
      label,
      desc: note,
      pillarId,
      pillarName,
      stepIndices: dom?.stepIndices ?? [0],
      path: [],
      tier: depth,
      parentId,
      childrenIds: [],
      color,
      bx,
      by,
      phaseX: ((h1 % 628) / 100) * 1.0,
      phaseY: ((h2 % 628) / 100) * 1.0,
      ampX: depth === 0 ? 1.5 : depth === 1 ? 4 + (h1 % 5) : 7 + (h1 % 9),
      ampY: depth === 0 ? 1.5 : depth === 1 ? 4 + (h2 % 5) : 7 + (h2 % 9),
      speed: 0.24 + (h1 % 35) / 100,
    };
    nodes[i] = node;
    nodeById[id] = node;
  }

  // Second pass: populate childrenIds, exact breadcrumb paths, and contextual descriptions
  for (let i = 1; i < nLen; i++) {
    const node = nodes[i];
    if (!node) continue;
    if (node.parentId) {
      const parent = nodeById[node.parentId];
      if (parent) {
        parent.childrenIds.push(node.id);
      }
    }
    const chain: string[] = [];
    let cur: GraphNodeData | undefined = node;
    let guard = 0;
    while (cur && guard < 12) {
      chain.push(cur.label);
      cur = cur.parentId ? nodeById[cur.parentId] : undefined;
      guard++;
    }
    node.path = chain.reverse();

    if (!node.desc) {
      const parentLbl = node.path[node.path.length - 2] ?? node.pillarName;
      node.desc = `${node.label} inside ${parentLbl} (${node.pillarName}, Level ${node.tier}).`;
    }
  }
  const rootNode = nodes[0];
  if (rootNode) {
    rootNode.path = [rootNode.label];
  }

  const links: GraphLinkData[] = [];
  const edgeKeys = new Set<string>();
  const adjacencySets: Record<string, Set<string>> = {};
  for (const n of nodes) adjacencySets[n.id] = new Set();

  const connect = (
    a: GraphNodeData | undefined,
    b: GraphNodeData | undefined,
    isHierarchyEdge: boolean,
  ) => {
    if (!a || !b || a.id === b.id) return;
    const key = a.idx < b.idx ? `${a.idx}|${b.idx}` : `${b.idx}|${a.idx}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    adjacencySets[a.id]?.add(b.id);
    adjacencySets[b.id]?.add(a.id);
    links.push({
      id: key,
      aId: a.id,
      bId: b.id,
      aIdx: a.idx,
      bIdx: b.idx,
      color: b.color || a.color,
      isHierarchyEdge,
    });
  };

  for (let i = 1; i < nLen; i++) {
    const n = nodes[i];
    if (n?.parentId) connect(nodeById[n.parentId], n, true);
  }
  for (const [ia, ib] of payload.crossLinks) {
    connect(nodes[ia], nodes[ib], false);
  }

  const adjacency: Record<string, string[]> = {};
  for (const id of Object.keys(adjacencySets)) {
    adjacency[id] = Array.from(adjacencySets[id] ?? []);
  }

  cachedGraph = {
    meta: payload.meta,
    domains,
    nodes,
    links,
    nodeById,
    adjacency,
  };
  return cachedGraph;
}

export function getRecommendedStepForDomain(pillarId: string): number {
  const dom = payload.domains.find((d) => d.id === pillarId);
  return dom?.stepIndices[0] ?? 4;
}

/**
 * Returns real nodes from the 3,674-node System Design Hierarchy matching a Builder pipeline step
 * (e.g., Step 5 Messaging & Streaming, Step 6 Databases & Caching) and optional live search text.
 */
export function getHierarchyNodesForStep(
  stepIdx: number,
  query = "",
  limit = 28,
): GraphNodeData[] {
  const graph = buildDesignSystemGraph();
  const q = query.trim().toLowerCase();

  // When searching explicitly inside the builder, scan the entire 3,674-node hierarchy (ranking step matches higher)
  const candidates: { node: GraphNodeData; score: number }[] = [];
  for (let i = 1; i < graph.nodes.length; i++) {
    const n = graph.nodes[i];
    if (!n) continue;
    const inStep = n.stepIndices.includes(stepIdx);
    if (!q && !inStep) continue;
    // Skip shallow generic containers like "Examples" unless searched
    if (!q && (n.label === "Examples" || n.label === "Core Concepts")) continue;

    let score = 0;
    if (inStep) score += 25;
    if (n.tier >= 2 && n.tier <= 4) score += 10;
    if (n.childrenIds.length > 0 && n.childrenIds.length <= 12) score += 4;

    if (q) {
      const lblLow = n.label.toLowerCase();
      const descLow = n.desc.toLowerCase();
      if (lblLow === q) score += 100;
      else if (lblLow.startsWith(q)) score += 60;
      else if (lblLow.includes(q)) score += 40;
      else if (descLow.includes(q) || n.pillarName.toLowerCase().includes(q)) {
        score += 18;
      } else {
        continue;
      }
    }

    candidates.push({ node: n, score });
  }

  candidates.sort((a, b) => b.score - a.score || a.node.tier - b.node.tier);
  return candidates.slice(0, limit).map((c) => c.node);
}

/**
 * Matches plain-English architecture prompts directly against all 3,674 hierarchy nodes
 * so users building new systems auto-discover technologies, patterns, databases & trade-offs.
 */
export function matchHierarchyNodesFromPrompt(
  prompt: string,
  limit = 16,
): {
  nodes: GraphNodeData[];
  matchedDomains: HierarchyDomainDef[];
} {
  const graph = buildDesignSystemGraph();
  const cleanTokens = prompt
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  if (cleanTokens.length === 0) {
    return { nodes: [], matchedDomains: [] };
  }

  const normalizedPrompt = ` ${prompt.toLowerCase()} `;
  const scored: { node: GraphNodeData; score: number }[] = [];

  for (let i = 1; i < graph.nodes.length; i++) {
    const n = graph.nodes[i];
    if (!n || n.tier < 2) continue;
    const rawLbl = n.label.toLowerCase();
    // Extract canonical name before parentheses for clean matching (e.g. "MVCC — ..." -> "mvcc")
    const shortName = rawLbl.split("(")[0]?.trim() ?? rawLbl;
    if (shortName.length < 3 || shortName === "examples") continue;

    let score = 0;
    if (shortName.length >= 4 && normalizedPrompt.includes(` ${shortName} `)) {
      score += 55 + Math.min(20, shortName.length);
    } else {
      for (const tok of cleanTokens) {
        if (shortName === tok) score += 45;
        else if (shortName.includes(tok) && tok.length >= 4) score += 16;
      }
    }
    if (score > 0) {
      scored.push({ node: n, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.node.tier - b.node.tier);
  const picked = scored.slice(0, limit).map((s) => s.node);

  const domSeen = new Set<string>();
  const matchedDomains: HierarchyDomainDef[] = [];
  for (const node of picked) {
    if (!domSeen.has(node.pillarId)) {
      domSeen.add(node.pillarId);
      const foundDom = payload.domains.find((d) => d.id === node.pillarId);
      if (foundDom) matchedDomains.push(foundDom);
    }
  }
  return { nodes: picked, matchedDomains };
}

/**
 * Surfaces related concepts, patterns & trade-offs from the 3,674-node hierarchy
 * for any architecture node inspected on Uber, Netflix, Spotify, or Custom scenarios.
 */
export function getRelatedHierarchyInsights(
  keywords: string[],
  limit = 6,
): GraphNodeData[] {
  const graph = buildDesignSystemGraph();
  const terms = keywords
    .flatMap((k) => k.toLowerCase().split(/[\s,/|·+-]+/))
    .map((w) => w.trim())
    .filter((w) => w.length >= 3);

  if (terms.length === 0) return [];

  const scored: { node: GraphNodeData; score: number }[] = [];
  for (let i = 1; i < graph.nodes.length; i++) {
    const n = graph.nodes[i];
    if (!n || n.label === "Examples") continue;
    const lbl = n.label.toLowerCase();
    const pathTxt = n.path.join(" ").toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (lbl === term) score += 50;
      else if (lbl.includes(term)) score += 26;
      else if (pathTxt.includes(term)) score += 6;
    }
    if (score > 0) {
      // Boost richer architectural/trade-off leaves slightly
      if (n.desc && !n.desc.includes("Level ")) score += 4;
      scored.push({ node: n, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || b.node.tier - a.node.tier);
  return scored.slice(0, limit).map((s) => s.node);
}
