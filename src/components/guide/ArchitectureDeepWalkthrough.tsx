import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  type DeepWalkthroughSpec,
  type EdgeKind,
  type NodeCategory,
  type SymbolIconId,
  WALKTHROUGH_CATEGORY_LABELS,
  type WalkthroughNodeDef,
} from "@/data/deepWalkthroughData";
import { soundEffects } from "@/lib/soundEffects";

interface ArchitectureDeepWalkthroughProps {
  spec: DeepWalkthroughSpec;
  onClose: () => void;
  onBackToGraph?: () => void;
}

const FULL_VIEWBOX: [number, number, number, number] = [0, 0, 1210, 775];

const CAT_VAR: Record<NodeCategory, string> = {
  client: "var(--dw-client)",
  edge: "var(--dw-edge)",
  service: "var(--dw-service)",
  data: "var(--dw-data)",
  stream: "var(--dw-stream)",
  external: "var(--dw-external)",
  ml: "var(--dw-ml)",
  ops: "var(--dw-ops)",
};

const EDGE_VAR: Record<EdgeKind, string> = {
  sync: "var(--dw-ksync)",
  async: "var(--dw-kasync)",
  push: "var(--dw-kpush)",
  data: "var(--dw-kdata)",
};

function renderSymbolPaths(id: SymbolIconId) {
  switch (id) {
    case "phone":
      return (
        <>
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M11 18.5h2" />
        </>
      );
    case "car":
      return (
        <>
          <path d="M3.5 15.5V12l2.2-4.5h12.6l2.2 4.5v3.5z" />
          <path d="M3.5 12h17" />
          <circle cx="7.5" cy="17" r="1.8" />
          <circle cx="16.5" cy="17" r="1.8" />
        </>
      );
    case "globe":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18" />
        </>
      );
    case "cloud":
      return (
        <>
          <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.8 8.6a4 4 0 0 1-.3 9.9z" />
          <path d="M9 14.6h.01M12 14.6h.01M15 14.6h.01" strokeWidth="2.8" />
        </>
      );
    case "split":
      return (
        <>
          <circle cx="4.5" cy="12" r="2" />
          <path d="M6.5 12H10M10 12l3.5-6H19M10 12h9M10 12l3.5 6H19" />
          <path d="M17 4l2 2-2 2M17 10l2 2-2 2M17 16l2 2-2 2" />
        </>
      );
    case "antenna":
      return (
        <>
          <circle cx="12" cy="12" r="2" />
          <path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8" />
        </>
      );
    case "key":
      return (
        <>
          <circle cx="8" cy="15" r="4" />
          <path d="M10.8 12.2L19 4M16 7l2.5 2.5M13.8 9.2l2 2" />
        </>
      );
    case "gate":
      return (
        <>
          <path d="M4 20.5V9l8-5 8 5v11.5" />
          <path d="M9 20.5v-5.5a3 3 0 0 1 6 0v5.5" />
          <path d="M2.5 20.5h19" />
        </>
      );
    case "bell":
      return (
        <>
          <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" />
          <path d="M10 20.5a2 2 0 0 0 4 0" />
        </>
      );
    case "bank":
      return (
        <>
          <path d="M3 9.5L12 4l9 5.5z" />
          <path d="M5.5 10.5v7.5M10 10.5v7.5M14 10.5v7.5M18.5 10.5v7.5M3 20.5h18" />
        </>
      );
    case "trend":
      return (
        <>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M15 7h6v6" />
        </>
      );
    case "flag":
      return (
        <>
          <path d="M5 21V3.5" />
          <path d="M5 4h12l-2.5 4L17 12H5" />
        </>
      );
    case "link":
      return (
        <>
          <path d="M10 13.5a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7" />
          <path d="M14 10.5a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7" />
        </>
      );
    case "pin":
      return (
        <>
          <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
          <circle cx="12" cy="10" r="2.4" />
        </>
      );
    case "card":
      return (
        <>
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19M6 15h4" />
        </>
      );
    case "db":
      return (
        <>
          <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
          <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" />
          <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
        </>
      );
    case "map":
      return (
        <>
          <path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" />
          <path d="M9 4v13.5M15 6.5V20" />
        </>
      );
    case "hex":
      return (
        <g transform="translate(0 2.5)">
          <path d="M8.5 0L11.96 2v4L8.5 8 5.04 6V2z" />
          <path d="M15.43 0l3.46 2v4l-3.46 2-3.46-2V2z" />
          <path d="M11.97 6l3.46 2v4l-3.46 2-3.46-2V8z" />
          <circle cx="11.97" cy="10" r="1" fill="currentColor" />
        </g>
      );
    case "bolt":
      return (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
          <path d="M13 6.5L9 12.5h4l-2 5" />
        </>
      );
    case "log":
      return (
        <>
          <rect x="3" y="4.5" width="18" height="4" rx="1" />
          <rect x="3" y="10" width="18" height="4" rx="1" />
          <rect x="3" y="15.5" width="18" height="4" rx="1" />
          <path d="M8 4.5v4M13 4.5v4M7 10v4M11 10v4M16 10v4M9.5 15.5v4M15 15.5v4" />
        </>
      );
    case "book":
      return (
        <>
          <path d="M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z" />
          <path d="M5 16.5a3 3 0 0 1 3-3h11" />
          <path d="M9 8h6" />
        </>
      );
    case "ringdb":
      return (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="4.5" r="2" fill="currentColor" />
          <circle cx="19.5" cy="12" r="2" fill="currentColor" />
          <circle cx="12" cy="19.5" r="2" fill="currentColor" />
          <circle cx="4.5" cy="12" r="2" fill="currentColor" />
        </>
      );
    case "waves":
      return (
        <>
          <path d="M3 7.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M3 12.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
          <path d="M3 17.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        </>
      );
    case "layers":
      return (
        <>
          <path d="M12 3.5l9 4.5-9 4.5-9-4.5z" />
          <path d="M3 12.5l9 4.5 9-4.5" />
          <path d="M3 16.5l9 4.5 9-4.5" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      );
    case "brain":
      return (
        <>
          <circle cx="5" cy="7" r="1.9" />
          <circle cx="5" cy="17" r="1.9" />
          <circle cx="12" cy="12" r="1.9" />
          <circle cx="19" cy="7" r="1.9" />
          <circle cx="19" cy="17" r="1.9" />
          <path d="M6.6 8l3.8 3M6.6 16l3.8-3M13.6 11l3.8-3M13.6 13l3.8 3" />
        </>
      );
  }
}

function SymbolIcon({
  id,
  className = "",
}: {
  id: SymbolIconId;
  className?: string;
}) {
  return (
    <svg
      className={`dw-ico ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {renderSymbolPaths(id)}
    </svg>
  );
}

function buildCubicPath(a: WalkthroughNodeDef, b: WalkthroughNodeDef): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) > 60) {
    const mx = a.x + dx / 2;
    return `M${a.x} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
  }
  const my = a.y + dy / 2;
  return `M${a.x} ${a.y} C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
}

function AnimatedH3HexWidget() {
  const r = 17;
  const w = Math.sqrt(3) * r;
  const cols = 9;
  const rows = 6;

  const cells = useMemo(() => {
    const out: {
      idx: number;
      x: number;
      y: number;
      points: string;
      isCenter: boolean;
      isRing: boolean;
    }[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = 22 + col * w + (row % 2 ? w / 2 : 0);
        const y = 22 + row * 1.5 * r;
        const pts: string[] = [];
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 180) * (60 * k - 30);
          pts.push(
            `${(x + r * Math.cos(ang)).toFixed(1)},${(y + r * Math.sin(ang)).toFixed(1)}`,
          );
        }
        out.push({
          idx: out.length,
          x,
          y,
          points: pts.join(" "),
          isCenter: false,
          isRing: false,
        });
      }
    }
    const center = out[2 * cols + 4];
    if (center) {
      for (const c of out) {
        if (c === center) c.isCenter = true;
        else if (Math.hypot(c.x - center.x, c.y - center.y) < w * 1.1) {
          c.isRing = true;
        }
      }
    }
    return out;
  }, [w]);

  const [carCells, setCarCells] = useState<number[]>([
    0, 6, 11, 15, 21, 23, 29, 31, 37, 41, 45, 50,
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCarCells((prev) =>
        prev.map((idx) => {
          if (Math.random() < 0.35) return idx;
          const cur = cells[idx];
          if (!cur) return idx;
          const neighbors = cells.filter(
            (c) =>
              c.idx !== cur.idx &&
              Math.hypot(c.x - cur.x, c.y - cur.y) < w * 1.1,
          );
          if (neighbors.length === 0) return idx;
          const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
          return pick ? pick.idx : idx;
        }),
      );
    }, 1400);
    return () => window.clearInterval(timer);
  }, [cells, w]);

  const centerCell = cells[2 * cols + 4];

  return (
    <figure className="dw-widget">
      <svg viewBox="0 0 296 178" className="w-full h-auto block">
        {cells.map((c) => (
          <polygon
            key={c.idx}
            points={c.points}
            className={c.isCenter ? "pick" : c.isRing ? "ring" : ""}
          />
        ))}
        {centerCell && (
          <g
            transform={`translate(${centerCell.x - 9} ${centerCell.y - 12})`}
            style={{ color: "var(--dw-data)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" className="dw-ico">
              {renderSymbolPaths("pin")}
            </svg>
          </g>
        )}
        {carCells.map((cellIdx, idx) => {
          const c = cells[cellIdx] ?? cells[0];
          if (!c) return null;
          const hit = c.isCenter || c.isRing;
          return (
            <g
              key={`car-${idx}`}
              className={`dw-car ${hit ? "hit" : ""}`}
              style={{
                transform: `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`,
              }}
            >
              <circle className="cg" r="8" />
              <circle r="4.2" />
            </g>
          );
        })}
      </svg>
      <figcaption className="text-xs text-muted-foreground mt-1.5">
        Pickup hexagon + its 1-ring are highlighted. Green cars are dispatch
        candidates.
      </figcaption>
    </figure>
  );
}

function CyclingStateMachine({ states }: { states: string[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % Math.max(1, states.length));
    }, 1100);
    return () => window.clearInterval(id);
  }, [states.length]);

  return (
    <div className="dw-widget">
      <div className="dw-sm">
        {states.map((st, idx) => (
          <span key={st} className="inline-flex items-center gap-1.5">
            {idx > 0 && <em>→</em>}
            <span
              className={
                idx === activeIdx ? "now" : idx < activeIdx ? "done" : ""
              }
            >
              {st}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ArchitectureDeepWalkthrough({
  spec,
  onClose,
  onBackToGraph,
}: ArchitectureDeepWalkthroughProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const edgePathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const packetLayerRef = useRef<SVGGElement | null>(null);
  const stepElsRef = useRef<(HTMLElement | null)[]>([]);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const vbRef = useRef<[number, number, number, number]>([...FULL_VIEWBOX]);
  const camAnimRef = useRef<number | null>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);

  const allNodes = useMemo(() => Object.values(spec.nodes), [spec.nodes]);

  const activeStep = spec.steps[currentStep] ?? spec.steps[0];

  const findEdge = useCallback(
    (a: string, b: string) => {
      for (const e of spec.edges) {
        if (e[0] === a && e[1] === b) return { edge: e, rev: false };
        if (e[0] === b && e[1] === a) return { edge: e, rev: true };
      }
      return null;
    },
    [spec.edges],
  );

  // Classify nodes & active flows for currentStep
  const { nodeStates, edgeStates, activeFlowsMeta } = useMemo(() => {
    const st = spec.steps[currentStep] ?? spec.steps[0];
    const intro = new Set<string>();
    const act = new Set<string>();

    const extractEndpoints = (flows: string[]) => {
      const list: string[] = [];
      for (const f of flows) {
        for (const p of f.split(">")) list.push(p);
      }
      return list;
    };

    for (let j = 0; j < currentStep; j++) {
      const prev = spec.steps[j];
      if (!prev) continue;
      for (const n of prev.stageNodes) intro.add(n);
      for (const n of extractEndpoints(prev.stageFlows)) intro.add(n);
    }

    if (st) {
      for (const n of st.stageNodes) act.add(n);
      for (const n of extractEndpoints(st.stageFlows)) act.add(n);
    }

    const nStates: Record<string, "future" | "past" | "active"> = {};
    for (const id of Object.keys(spec.nodes)) {
      if (st?.allMode === "active") nStates[id] = "active";
      else if (st?.allMode === "future") nStates[id] = "future";
      else if (act.has(id)) nStates[id] = "active";
      else if (intro.has(id) || st?.allMode === "past") nStates[id] = "past";
      else nStates[id] = "future";
    }

    const flowMap: Record<string, { rev: boolean; both: boolean }> = {};
    for (const f of st?.stageFlows ?? []) {
      const [a, b] = f.split(">");
      if (!a || !b) continue;
      const hit = findEdge(a, b);
      if (!hit) continue;
      const key = `${hit.edge[0]}-${hit.edge[1]}`;
      const existing = flowMap[key];
      if (!existing) flowMap[key] = { rev: hit.rev, both: false };
      else if (existing.rev !== hit.rev) existing.both = true;
    }

    const eStates: Record<
      string,
      { mode: "future" | "past" | "on"; rev: boolean }
    > = {};
    const flowsMeta: {
      key: string;
      kind: EdgeKind;
      rev: boolean;
    }[] = [];

    for (const e of spec.edges) {
      const key = `${e[0]}-${e[1]}`;
      const knownA =
        act.has(e[0]) ||
        intro.has(e[0]) ||
        st?.allMode === "past" ||
        st?.allMode === "active";
      const knownB =
        act.has(e[1]) ||
        intro.has(e[1]) ||
        st?.allMode === "past" ||
        st?.allMode === "active";

      const onInfo = flowMap[key];
      if (onInfo) {
        const rev = onInfo.rev && !onInfo.both;
        eStates[key] = { mode: "on", rev };
        flowsMeta.push({ key, kind: e[2], rev });
      } else if (st?.allMode !== "future" && knownA && knownB) {
        eStates[key] = { mode: "past", rev: false };
      } else {
        eStates[key] = { mode: "future", rev: false };
      }
    }

    return {
      nodeStates: nStates,
      edgeStates: eStates,
      activeFlowsMeta: flowsMeta,
    };
  }, [currentStep, findEdge, spec.edges, spec.nodes, spec.steps]);

  // Smoothly animate SVG viewBox camera to zoom into focused nodes on every step!
  const computeBoxFor = useCallback(
    (focusIds?: string[]): [number, number, number, number] => {
      const valid = (focusIds ?? []).filter((id) => Boolean(spec.nodes[id]));
      if (valid.length === 0) return [...FULL_VIEWBOX];
      const xs = valid.map((id) => spec.nodes[id]?.x ?? 600);
      const ys = valid.map((id) => spec.nodes[id]?.y ?? 380);
      const x0 = Math.min(...xs) - 125;
      const x1 = Math.max(...xs) + 125;
      const y0 = Math.min(...ys) - 90;
      const y1 = Math.max(...ys) + 100;
      let w = Math.max(x1 - x0, 620);
      let h = Math.max(y1 - y0, 410);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const rect = svgRef.current?.getBoundingClientRect();
      const aspect =
        rect && rect.width > 0 && rect.height > 0
          ? rect.width / rect.height
          : 1.6;
      if (w / h < aspect) w = h * aspect;
      else h = w / aspect;
      if (w > FULL_VIEWBOX[2] + 80 || h > FULL_VIEWBOX[3] + 80) {
        return [...FULL_VIEWBOX];
      }
      return [cx - w / 2, cy - h / 2, w, h];
    },
    [spec.nodes],
  );

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const focus = inspectedNodeId ? [inspectedNodeId] : activeStep?.stageFocus;
    const target = computeBoxFor(focus);

    if (camAnimRef.current !== null) {
      cancelAnimationFrame(camAnimRef.current);
    }

    const from = [...vbRef.current] as [number, number, number, number];
    const t0 = performance.now();
    const dur = 820;

    const animate = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      const next: [number, number, number, number] = [
        from[0] + (target[0] - from[0]) * ease,
        from[1] + (target[1] - from[1]) * ease,
        from[2] + (target[2] - from[2]) * ease,
        from[3] + (target[3] - from[3]) * ease,
      ];
      vbRef.current = next;
      svgEl.setAttribute("viewBox", next.map((v) => v.toFixed(1)).join(" "));
      if (p < 1) {
        camAnimRef.current = requestAnimationFrame(animate);
      }
    };
    camAnimRef.current = requestAnimationFrame(animate);
    return () => {
      if (camAnimRef.current !== null) cancelAnimationFrame(camAnimRef.current);
    };
  }, [activeStep, computeBoxFor, inspectedNodeId]);

  // Continuous 60fps glowing packet animation along active SVG edges
  useEffect(() => {
    const gP = packetLayerRef.current;
    if (!gP) return;
    gP.innerHTML = "";

    const perEdge = activeFlowsMeta.length > 10 ? 1 : 2;
    const packets: {
      path: SVGPathElement;
      len: number;
      rev: boolean;
      g: SVGGElement;
      glow: SVGCircleElement;
      core: SVGCircleElement;
      dur: number;
      ph: number;
    }[] = [];

    const NS = "http://www.w3.org/2000/svg";
    activeFlowsMeta.forEach((fm, fi) => {
      const pathEl = edgePathRefs.current[fm.key];
      if (!pathEl) return;
      const len = pathEl.getTotalLength();
      if (!len) return;

      for (let k = 0; k < perEdge; k++) {
        const g = document.createElementNS(NS, "g");
        g.style.setProperty("--kc", EDGE_VAR[fm.kind]);
        const glow = document.createElementNS(NS, "circle");
        glow.setAttribute("class", "dw-pk-glow");
        glow.setAttribute("r", "9");
        const core = document.createElementNS(NS, "circle");
        core.setAttribute("class", "dw-pk-core");
        core.setAttribute("r", "4.6");
        g.appendChild(glow);
        g.appendChild(core);
        gP.appendChild(g);

        packets.push({
          path: pathEl,
          len,
          rev: fm.rev,
          g,
          glow,
          core,
          dur: Math.max(1300, len * 5.2),
          ph: k / perEdge + fi * 0.13,
        });
      }
    });

    if (packets.length === 0) return;

    let rafId = 0;
    const tick = (now: number) => {
      for (const p of packets) {
        const u = (now / p.dur + p.ph) % 1;
        const at = (p.rev ? 1 - u : u) * p.len;
        const pt = p.path.getPointAtLength(at);
        p.core.setAttribute("cx", String(pt.x));
        p.core.setAttribute("cy", String(pt.y));
        p.glow.setAttribute("cx", String(pt.x));
        p.glow.setAttribute("cy", String(pt.y));
        p.g.setAttribute(
          "opacity",
          Math.max(0, Math.sin(Math.PI * u)).toFixed(3),
        );
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeFlowsMeta]);

  const jumpToStep = useCallback(
    (idx: number) => {
      const safeIdx = Math.max(0, Math.min(spec.steps.length - 1, idx));
      soundEffects.playPop();
      setInspectedNodeId(null);
      setCurrentStep(safeIdx);
      const el = stepElsRef.current[safeIdx];
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [spec.steps.length],
  );

  // Scroll-driven step detection inside portal scroller
  const handleScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const max = scroller.scrollHeight - scroller.clientHeight;
    setScrollPct(max > 0 ? Math.min(100, (scroller.scrollTop / max) * 100) : 0);

    if (heroInnerRef.current) {
      const hp = Math.min(
        1,
        scroller.scrollTop / Math.max(1, scroller.clientHeight),
      );
      heroInnerRef.current.style.transform = `translateY(${hp * 90}px) scale(${1 - hp * 0.05})`;
      heroInnerRef.current.style.opacity = String(
        Math.max(0.15, 1 - hp * 1.05),
      );
    }

    const rect = scroller.getBoundingClientRect();
    const triggerY =
      rect.top + rect.height * (window.innerWidth <= 960 ? 0.72 : 0.52);

    let bestIdx = 0;
    stepElsRef.current.forEach((stepEl, i) => {
      if (!stepEl) return;
      if (stepEl.getBoundingClientRect().top < triggerY) {
        bestIdx = i;
      }
    });
    setCurrentStep(bestIdx);
  }, []);

  // Optional auto-play guided tour
  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= spec.steps.length) {
          setAutoPlay(false);
          return prev;
        }
        stepElsRef.current[next]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return next;
      });
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoPlay, spec.steps.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const inspectedNode = inspectedNodeId
    ? spec.nodes[inspectedNodeId]
    : undefined;

  const content = (
    <div
      ref={scrollerRef}
      onScroll={handleScroll}
      className="dw-root fixed inset-0 z-50 overflow-y-auto overflow-x-hidden"
    >
      <style>{`
        .dw-root {
          --dw-bg: #f6f7fb;
          --dw-panel: #ffffff;
          --dw-ink: #0f172a;
          --dw-muted: #5b6478;
          --dw-line: #d5dbe7;
          --dw-zone: #eef1f7;
          --dw-zone-ink: #64748b;
          --dw-node: #ffffff;
          --dw-client: #2563eb;
          --dw-edge: #7c3aed;
          --dw-service: #059669;
          --dw-data: #d97706;
          --dw-stream: #e11d48;
          --dw-external: #64748b;
          --dw-ml: #c026d3;
          --dw-ops: #0891b2;
          --dw-ksync: #2563eb;
          --dw-kasync: #e11d48;
          --dw-kpush: #7c3aed;
          --dw-kdata: #d97706;
          background: var(--dw-bg);
          color: var(--dw-ink);
        }
        .dark .dw-root {
          --dw-bg: #070b14;
          --dw-panel: #0f172a;
          --dw-ink: #e2e8f0;
          --dw-muted: #94a3b8;
          --dw-line: #273250;
          --dw-zone: #111c33;
          --dw-zone-ink: #7c89a6;
          --dw-node: #111c33;
          --dw-client: #60a5fa;
          --dw-edge: #a78bfa;
          --dw-service: #34d399;
          --dw-data: #fbbf24;
          --dw-stream: #fb7185;
          --dw-external: #94a3b8;
          --dw-ml: #e879f9;
          --dw-ops: #22d3ee;
          --dw-ksync: #60a5fa;
          --dw-kasync: #fb7185;
          --dw-kpush: #a78bfa;
          --dw-kdata: #fbbf24;
        }
        .dw-ico {
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .dw-hero {
          min-height: 78vh;
          display: grid;
          place-items: center;
          padding: 56px 16px 36px;
          background-image: radial-gradient(circle at 1px 1px, var(--dw-line) 1px, transparent 0);
          background-size: 26px 26px;
          overflow: hidden;
        }
        .dw-marquee {
          width: 100%;
          max-width: 720px;
          margin: 0 auto;
          overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent);
        }
        .dw-marquee-track {
          display: flex;
          gap: 14px;
          width: max-content;
          animation: dwMarq 36s linear infinite;
        }
        @keyframes dwMarq {
          to { transform: translateX(-50%); }
        }
        .dw-zone rect { fill: var(--dw-zone); stroke: none; }
        .dw-zone text {
          fill: var(--dw-zone-ink);
          font: 700 11px ui-monospace, SFMono-Regular, monospace;
          letter-spacing: 0.1em;
        }
        .dw-edge {
          fill: none;
          stroke: var(--dw-line);
          stroke-width: 1.6;
          transition: opacity 0.45s, stroke 0.35s, stroke-width 0.35s;
        }
        .dw-edge.future { opacity: 0.22; }
        .dw-edge.past { opacity: 0.8; }
        .dw-edge.on {
          stroke: var(--kc);
          stroke-width: 2.7;
          stroke-dasharray: 7 6;
          animation: dwDash 1s linear infinite;
          opacity: 1;
        }
        .dw-edge.rev { animation-direction: reverse; }
        @keyframes dwDash {
          to { stroke-dashoffset: -26; }
        }
        .dw-node { transition: opacity 0.45s ease; cursor: pointer; }
        .dw-node.future { opacity: 0.16; }
        .dw-node.past { opacity: 0.54; }
        .dw-node.active { opacity: 1; }
        .dw-node .halo {
          fill: var(--cc);
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
        }
        .dw-node.active .halo { animation: dwPulse 2s ease-out infinite; }
        @keyframes dwPulse {
          0% { transform: scale(0.8); opacity: 0.45; }
          100% { transform: scale(1.55); opacity: 0; }
        }
        .dw-node .ring { fill: var(--dw-node); stroke: var(--cc); stroke-width: 2; }
        .dw-node.active .ring { stroke-width: 3; }
        .dw-node .tint { fill: var(--cc); opacity: 0.12; }
        .dw-node.external .ring { stroke-dasharray: 4 3; }
        .dw-node .nl {
          font: 700 12.5px Inter, system-ui, sans-serif;
          fill: var(--dw-ink);
          text-anchor: middle;
          paint-order: stroke;
          stroke: var(--dw-panel);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .dw-node .ns {
          font: 500 10.5px Inter, system-ui, sans-serif;
          fill: var(--dw-muted);
          text-anchor: middle;
          paint-order: stroke;
          stroke: var(--dw-panel);
          stroke-width: 4px;
          stroke-linejoin: round;
        }
        .dw-pk-core { fill: var(--kc); }
        .dw-pk-glow { fill: var(--kc); opacity: 0.28; }
        .dw-widget {
          background: var(--dw-zone);
          border: 1px solid var(--dw-line);
          border-radius: 12px;
          padding: 10px;
          margin: 10px 0;
        }
        .dw-widget polygon {
          fill: var(--dw-panel);
          stroke: var(--dw-line);
          stroke-width: 1.2;
          transition: fill 0.4s;
        }
        .dw-widget polygon.ring {
          fill: color-mix(in srgb, var(--dw-data) 20%, var(--dw-panel));
          stroke: color-mix(in srgb, var(--dw-data) 60%, var(--dw-line));
        }
        .dw-widget polygon.pick {
          fill: color-mix(in srgb, var(--dw-data) 42%, var(--dw-panel));
        }
        .dw-car { transition: transform 1.1s cubic-bezier(.45,.05,.3,1); }
        .dw-car circle { fill: var(--dw-muted); transition: fill 0.3s; }
        .dw-car.hit circle { fill: var(--dw-service); }
        .dw-car.hit .cg { fill: var(--dw-service); opacity: 0.3; }
        .dw-car .cg { fill: none; }
        .dw-sm {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
          font: 700 11px ui-monospace, monospace;
        }
        .dw-sm span > span {
          padding: 4px 8px;
          border-radius: 7px;
          border: 1px solid var(--dw-line);
          background: var(--dw-panel);
          color: var(--dw-muted);
          transition: all 0.3s;
        }
        .dw-sm span > span.done {
          color: var(--dw-ink);
          border-color: color-mix(in srgb, var(--dw-service) 55%, var(--dw-line));
        }
        .dw-sm span > span.now {
          background: var(--dw-service);
          color: #ffffff;
          border-color: var(--dw-service);
          transform: translateY(-2px);
        }
        .dw-sm em { color: var(--dw-muted); font-style: normal; }
      `}</style>

      {/* Scroll Progress Line */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none">
        <div
          className="h-full transition-[width] duration-100"
          style={{
            width: `${scrollPct}%`,
            background:
              "linear-gradient(90deg, var(--dw-client), var(--dw-edge), var(--dw-service), var(--dw-data), var(--dw-stream))",
          }}
        />
      </div>

      {/* Sticky Top Control Bar */}
      <header
        className="sticky top-0 z-40 border-b px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 flex-wrap backdrop-blur-md"
        style={{
          background: "color-mix(in srgb, var(--dw-panel) 90%, transparent)",
          borderColor: "var(--dw-line)",
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              onClose();
            }}
            className="rounded-lg border px-2.5 py-1 text-xs font-extrabold cursor-pointer shrink-0 hover:opacity-85"
            style={{
              background: "var(--dw-zone)",
              borderColor: "var(--dw-line)",
            }}
          >
            ← Back to Diagram
          </button>
          {onBackToGraph && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playPop();
                onBackToGraph();
              }}
              className="hidden sm:inline-flex rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer shrink-0 hover:opacity-85"
              style={{
                background: "var(--dw-panel)",
                borderColor: "var(--dw-line)",
              }}
            >
              🌐 Graph Hub
            </button>
          )}
          <span className="font-mono text-xs font-bold truncate">
            STEP {currentStep < 10 ? `0${currentStep}` : currentStep} /{" "}
            {spec.steps.length - 1} · {activeStep?.shortTitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={currentStep === 0}
            onClick={() => {
              setAutoPlay(false);
              jumpToStep(currentStep - 1);
            }}
            className="rounded-md border px-2.5 py-1 text-xs font-bold cursor-pointer disabled:opacity-40"
            style={{
              background: "var(--dw-panel)",
              borderColor: "var(--dw-line)",
            }}
          >
            ◀ Prev
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              if (!autoPlay && currentStep >= spec.steps.length - 1) {
                jumpToStep(0);
              }
              setAutoPlay((v) => !v);
            }}
            className="rounded-md px-3 py-1 text-xs font-extrabold text-white cursor-pointer"
            style={{
              background: autoPlay
                ? "#e11d48"
                : "linear-gradient(135deg, #0f766e, #2563eb)",
            }}
          >
            {autoPlay ? "⏸ Pause Tour" : "▶ Play Animated Tour"}
          </button>
          <button
            type="button"
            disabled={currentStep >= spec.steps.length - 1}
            onClick={() => {
              setAutoPlay(false);
              jumpToStep(currentStep + 1);
            }}
            className="rounded-md border px-2.5 py-1 text-xs font-bold cursor-pointer disabled:opacity-40"
            style={{
              background: "var(--dw-panel)",
              borderColor: "var(--dw-line)",
            }}
          >
            Next ▶
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="dw-hero">
        <div ref={heroInnerRef} className="max-w-[860px] w-full text-center">
          <span
            className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest rounded-full border px-3 py-1"
            style={{
              background: "var(--dw-panel)",
              borderColor: "var(--dw-line)",
              color: "var(--dw-muted)",
            }}
          >
            {spec.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] mt-5 mb-3">
            {spec.heroTitle}
            <br />
            <span
              style={{
                background:
                  "linear-gradient(90deg, var(--dw-client), var(--dw-edge) 45%, var(--dw-stream))",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {spec.heroAccent}
            </span>
          </h1>
          <p
            className="text-sm sm:text-base max-w-[650px] mx-auto"
            style={{ color: "var(--dw-muted)" }}
          >
            {spec.heroLead}
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 my-6">
            {spec.stats.map((st) => (
              <div
                key={st.label}
                className="rounded-xl border px-4 py-2.5 min-w-[120px]"
                style={{
                  background: "var(--dw-panel)",
                  borderColor: "var(--dw-line)",
                }}
              >
                <b className="block text-xl font-extrabold">{st.value}</b>
                <span className="text-xs" style={{ color: "var(--dw-muted)" }}>
                  {st.label}
                </span>
              </div>
            ))}
          </div>

          <div className="dw-marquee mb-6">
            <div className="dw-marquee-track">
              {[...allNodes, ...allNodes].map((node, idx) => (
                <span
                  key={`${node.id}-${idx}`}
                  title={node.label}
                  className="grid place-items-center w-11 h-11 rounded-xl border shrink-0"
                  style={
                    {
                      background: "var(--dw-panel)",
                      borderColor: "var(--dw-line)",
                      color: CAT_VAR[node.category],
                    } as React.CSSProperties
                  }
                >
                  <SymbolIcon id={node.icon} className="w-5 h-5" />
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => jumpToStep(0)}
            className="rounded-full px-5 py-2 text-xs font-extrabold text-white cursor-pointer shadow-md"
            style={{
              background: "linear-gradient(135deg, #2563eb, #7c3aed)",
            }}
          >
            Start Walkthrough ↓
          </button>
        </div>
      </section>

      {/* Split Story: Scrollable Step Cards (Left) + Sticky Animated SVG Stage (Right) */}
      <div className="max-w-[1640px] mx-auto grid grid-cols-1 lg:grid-cols-[0.86fr_1.64fr] gap-4 px-3 sm:px-6 pb-16">
        {/* Steps Cards */}
        <div className="order-2 lg:order-1 space-y-12 py-6">
          {spec.steps.map((st, idx) => {
            const isActive = idx === currentStep;
            return (
              <section
                key={st.kicker}
                ref={(el) => {
                  stepElsRef.current[idx] = el;
                }}
                className="min-h-[54vh] flex items-center"
              >
                <div
                  onClick={() => jumpToStep(idx)}
                  className={`w-full rounded-2xl border p-5 sm:p-6 cursor-pointer transition-all duration-300 ${
                    isActive
                      ? "opacity-100 scale-100 shadow-xl"
                      : "opacity-55 hover:opacity-80 scale-[0.985]"
                  }`}
                  style={{
                    background: "var(--dw-panel)",
                    borderColor: isActive
                      ? "var(--dw-client)"
                      : "var(--dw-line)",
                  }}
                >
                  <span
                    className="font-mono text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--dw-muted)" }}
                  >
                    {st.kicker}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1.5 mb-2.5">
                    {st.title}
                  </h2>

                  {st.paragraphs.map((p) => (
                    <p key={p} className="text-sm leading-relaxed mb-3">
                      {p}
                    </p>
                  ))}

                  {st.requirements && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3 text-xs">
                      <div>
                        <h4
                          className="font-bold uppercase tracking-wider mb-1"
                          style={{ color: "var(--dw-muted)" }}
                        >
                          Functional
                        </h4>
                        <ul className="list-disc pl-4 space-y-1">
                          {st.requirements.functional.map((req) => (
                            <li key={req}>{req}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4
                          className="font-bold uppercase tracking-wider mb-1"
                          style={{ color: "var(--dw-muted)" }}
                        >
                          Non-functional
                        </h4>
                        <ul className="list-disc pl-4 space-y-1">
                          {st.requirements.nonFunctional.map((nfr) => (
                            <li key={nfr}>{nfr}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {st.calc && (
                    <div
                      className="rounded-xl border border-dashed p-3 text-xs my-3"
                      style={{
                        background: "var(--dw-zone)",
                        borderColor: "var(--dw-line)",
                      }}
                    >
                      <span
                        className="block font-mono text-[10.5px] font-bold uppercase mb-1"
                        style={{ color: "var(--dw-muted)" }}
                      >
                        {st.calc.label}
                      </span>
                      {st.calc.text}
                      <strong>{st.calc.highlight}</strong>
                    </div>
                  )}

                  {st.widget === "h3-hex" && <AnimatedH3HexWidget />}

                  {st.widget === "state-machine" && st.stateMachineStates && (
                    <CyclingStateMachine states={st.stateMachineStates} />
                  )}

                  {st.bullets && (
                    <ul className="list-disc pl-4 space-y-1.5 text-sm my-2">
                      {st.bullets.map((b) => (
                        <li key={b.text}>
                          {b.nodeIds?.map((nid) => {
                            const nd = spec.nodes[nid];
                            if (!nd) return null;
                            return (
                              <button
                                key={nid}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedNodeId(nid);
                                }}
                                className="inline-flex items-center gap-1 font-bold rounded-md border px-1.5 py-0.5 mr-1.5 text-xs cursor-pointer"
                                style={{
                                  background: `color-mix(in srgb, ${CAT_VAR[nd.category]} 14%, transparent)`,
                                  borderColor: `color-mix(in srgb, ${CAT_VAR[nd.category]} 38%, transparent)`,
                                }}
                              >
                                <span style={{ color: CAT_VAR[nd.category] }}>
                                  <SymbolIcon
                                    id={nd.icon}
                                    className="w-3.5 h-3.5"
                                  />
                                </span>
                                {nd.label}
                              </button>
                            );
                          })}
                          {b.text}
                        </li>
                      ))}
                    </ul>
                  )}

                  {st.orderedBullets && (
                    <ol className="list-decimal pl-4 space-y-1.5 text-sm my-2">
                      {st.orderedBullets.map((ob) => (
                        <li key={ob.text}>
                          {ob.title && (
                            <strong className="mr-1">{ob.title}:</strong>
                          )}
                          {ob.nodeIds?.map((nid) => {
                            const nd = spec.nodes[nid];
                            if (!nd) return null;
                            return (
                              <button
                                key={nid}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedNodeId(nid);
                                }}
                                className="inline-flex items-center gap-1 font-bold rounded-md border px-1.5 py-0.5 mr-1.5 text-xs cursor-pointer"
                                style={{
                                  background: `color-mix(in srgb, ${CAT_VAR[nd.category]} 14%, transparent)`,
                                  borderColor: `color-mix(in srgb, ${CAT_VAR[nd.category]} 38%, transparent)`,
                                }}
                              >
                                {nd.label}
                              </button>
                            );
                          })}
                          {ob.text}
                        </li>
                      ))}
                    </ol>
                  )}

                  {st.callout && (
                    <div
                      className="rounded-r-xl border-l-4 px-3.5 py-2.5 text-xs my-3"
                      style={{
                        background: "var(--dw-zone)",
                        borderLeftColor: "var(--dw-ink)",
                      }}
                    >
                      <strong
                        className="block font-mono text-[10px] uppercase tracking-wider mb-0.5"
                        style={{ color: "var(--dw-muted)" }}
                      >
                        {st.callout.label}
                      </strong>
                      {st.callout.text}
                    </div>
                  )}

                  {st.tradeoffs && (
                    <div className="overflow-x-auto mt-3">
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr
                            style={{
                              borderBottom: "1px solid var(--dw-line)",
                              color: "var(--dw-muted)",
                            }}
                          >
                            <th className="text-left py-1.5 pr-2 font-mono uppercase text-[10.5px]">
                              Concern
                            </th>
                            <th className="text-left py-1.5 pr-2 font-mono uppercase text-[10.5px]">
                              Choice
                            </th>
                            <th className="text-left py-1.5 font-mono uppercase text-[10.5px]">
                              Why
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {st.tradeoffs.map((row) => (
                            <tr
                              key={row.concern}
                              style={{
                                borderBottom: "1px solid var(--dw-line)",
                              }}
                            >
                              <td className="py-2 pr-2 font-bold">
                                {row.concern}
                              </td>
                              <td className="py-2 pr-2">{row.choice}</td>
                              <td className="py-2 opacity-85">{row.why}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Sticky Right Stage with Auto-Zoom Camera & Flying SVG Packets */}
        <aside className="order-1 lg:order-2 lg:sticky lg:top-[56px] lg:h-[calc(100vh-72px)] flex flex-col">
          <div
            className="flex-1 min-h-[380px] rounded-2xl border shadow-xl flex flex-col overflow-hidden"
            style={{
              background: "var(--dw-panel)",
              borderColor: "var(--dw-line)",
            }}
          >
            {/* Stage Head with Step Dots */}
            <div
              className="px-4 py-2.5 border-b flex items-center gap-3 flex-wrap"
              style={{ borderColor: "var(--dw-line)" }}
            >
              <div className="font-mono text-xs font-bold">
                STEP {currentStep < 10 ? `0${currentStep}` : currentStep} /{" "}
                {spec.steps.length - 1}
              </div>
              <div className="text-sm font-extrabold flex-1 truncate">
                {inspectedNode
                  ? `Focused: ${inspectedNode.label}`
                  : activeStep?.shortTitle}
              </div>
              {inspectedNode && (
                <button
                  type="button"
                  onClick={() => setInspectedNodeId(null)}
                  className="rounded-md border px-2 py-0.5 text-[11px] font-bold cursor-pointer"
                  style={{ borderColor: "var(--dw-line)" }}
                >
                  Reset Zoom
                </button>
              )}
              <div className="hidden sm:flex items-center gap-1.5">
                {spec.steps.map((st, idx) => (
                  <button
                    key={st.kicker}
                    type="button"
                    title={st.shortTitle}
                    aria-label={`Jump to step ${idx}: ${st.shortTitle}`}
                    onClick={() => jumpToStep(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-transform cursor-pointer ${
                      idx === currentStep ? "scale-125" : ""
                    }`}
                    style={{
                      background:
                        idx === currentStep
                          ? "var(--dw-ink)"
                          : "var(--dw-line)",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Animated SVG Canvas */}
            <div className="relative flex-1 min-h-0">
              <svg
                ref={svgRef}
                viewBox="0 0 1210 775"
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full block"
                role="img"
                aria-label="Animated system architecture walkthrough diagram"
              >
                {/* Background Zones */}
                <g>
                  {spec.zones.map((z) => (
                    <g key={z.title} className="dw-zone">
                      <rect x={z.x} y={50} width={z.w} height={715} rx={18} />
                      <text x={z.x + 12} y={38}>
                        {z.title}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Active-Active Multi-Region Overlay */}
                <g
                  style={{
                    opacity: activeStep?.regionOverlay ? 1 : 0,
                    transition: "opacity 0.55s ease",
                  }}
                >
                  <rect
                    x={176}
                    y={62}
                    width={1020}
                    height={704}
                    rx={22}
                    fill="none"
                    stroke="var(--dw-ops)"
                    strokeWidth={2}
                    strokeDasharray="10 7"
                    opacity={0.35}
                  />
                  <rect
                    x={160}
                    y={48}
                    width={1020}
                    height={704}
                    rx={22}
                    fill="none"
                    stroke="var(--dw-ops)"
                    strokeWidth={2}
                    strokeDasharray="10 7"
                  />
                  <text
                    x={176}
                    y={768}
                    fill="var(--dw-ops)"
                    className="font-mono text-xs font-bold"
                  >
                    REGION A · ACTIVE
                  </text>
                  <text
                    x={920}
                    y={768}
                    fill="var(--dw-ops)"
                    className="font-mono text-xs font-bold"
                  >
                    ⇄ REGION B · ACTIVE
                  </text>
                </g>

                {/* Cubic Bézier Flow Edges */}
                <g>
                  {spec.edges.map((e) => {
                    const a = spec.nodes[e[0]];
                    const b = spec.nodes[e[1]];
                    if (!a || !b) return null;
                    const key = `${e[0]}-${e[1]}`;
                    const st = edgeStates[key] ?? {
                      mode: "future",
                      rev: false,
                    };
                    return (
                      <path
                        key={key}
                        ref={(el) => {
                          edgePathRefs.current[key] = el;
                        }}
                        d={buildCubicPath(a, b)}
                        className={`dw-edge ${st.mode} ${st.rev ? "rev" : ""}`}
                        style={
                          { "--kc": EDGE_VAR[e[2]] } as React.CSSProperties
                        }
                      />
                    );
                  })}
                </g>

                {/* Live Glowing Packet Orbs Managed in RAF Loop */}
                <g ref={packetLayerRef} />

                {/* Symbolic Architecture Nodes */}
                <g>
                  {allNodes.map((n) => {
                    const nState = nodeStates[n.id] ?? "future";
                    const cls = `dw-node ${
                      inspectedNodeId === n.id ? "active" : nState
                    } ${n.category === "external" ? "external" : ""}`;
                    return (
                      <g
                        key={n.id}
                        className={cls}
                        transform={`translate(${n.x} ${n.y})`}
                        style={
                          { "--cc": CAT_VAR[n.category] } as React.CSSProperties
                        }
                        onClick={() => {
                          soundEffects.playPop();
                          setInspectedNodeId((prev) =>
                            prev === n.id ? null : n.id,
                          );
                        }}
                      >
                        <circle className="halo" r={30} />
                        <circle className="ring" r={28} />
                        <circle className="tint" r={28} />
                        <g
                          transform="translate(-14 -14)"
                          style={{ color: CAT_VAR[n.category] }}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width={28}
                            height={28}
                            className="dw-ico"
                          >
                            {renderSymbolPaths(n.icon)}
                          </svg>
                        </g>
                        <text className="nl" y={47}>
                          {n.label}
                        </text>
                        <text className="ns" y={61}>
                          {n.sublabel}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Component Quick Inspector Overlay */}
              {inspectedNode && (
                <div
                  className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-[380px] rounded-xl border p-3 shadow-xl text-xs"
                  style={{
                    background: "var(--dw-panel)",
                    borderColor: CAT_VAR[inspectedNode.category],
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <strong className="text-sm">{inspectedNode.label}</strong>
                    <button
                      type="button"
                      onClick={() => setInspectedNodeId(null)}
                      className="rounded-full px-1.5 py-0.5 text-xs font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                  <div
                    className="font-mono text-[10.5px] font-bold mb-1"
                    style={{ color: CAT_VAR[inspectedNode.category] }}
                  >
                    {WALKTHROUGH_CATEGORY_LABELS[inspectedNode.category]} ·{" "}
                    {inspectedNode.sublabel}
                  </div>
                  <p>{inspectedNode.desc}</p>
                </div>
              )}
            </div>

            {/* Flow Legend */}
            <div
              className="px-4 py-2 border-t flex flex-wrap gap-x-4 gap-y-1 text-[11px]"
              style={{
                borderColor: "var(--dw-line)",
                color: "var(--dw-muted)",
              }}
            >
              {(
                [
                  ["sync", "Sync request (HTTP / gRPC)"],
                  ["async", "Async event (Kafka)"],
                  ["push", "Real-time push"],
                  ["data", "Data read / write"],
                ] as const
              ).map(([kind, label]) => (
                <span key={kind} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block w-5 h-0.5 border-t-2 border-dashed"
                    style={{ borderColor: EDGE_VAR[kind] }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Component Symbol Legend */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-16">
        <span
          className="font-mono text-[11px] font-bold uppercase tracking-wider"
          style={{ color: "var(--dw-muted)" }}
        >
          Symbol legend
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 mb-1">
          Every component and its symbol
        </h2>
        <p className="text-sm mb-5" style={{ color: "var(--dw-muted)" }}>
          Ring color marks the component category; dashed rings indicate
          external third parties.
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          {(Object.keys(WALKTHROUGH_CATEGORY_LABELS) as NodeCategory[]).map(
            (cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
                style={{
                  background: "var(--dw-panel)",
                  borderColor: "var(--dw-line)",
                }}
              >
                <i
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ background: CAT_VAR[cat] }}
                />
                {WALKTHROUGH_CATEGORY_LABELS[cat]}
              </span>
            ),
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {allNodes.map((n) => (
            <div
              key={n.id}
              className="flex gap-3 rounded-xl border p-3.5"
              style={{
                background: "var(--dw-panel)",
                borderColor: "var(--dw-line)",
              }}
            >
              <div
                className={`w-11 h-11 rounded-full grid place-items-center shrink-0 border-2 ${
                  n.category === "external" ? "border-dashed" : ""
                }`}
                style={{
                  borderColor: CAT_VAR[n.category],
                  color: CAT_VAR[n.category],
                  background: `color-mix(in srgb, ${CAT_VAR[n.category]} 10%, var(--dw-panel))`,
                }}
              >
                <SymbolIcon id={n.icon} className="w-5 h-5" />
              </div>
              <div>
                <b className="block text-sm font-bold">{n.label}</b>
                <small
                  className="block text-xs mb-1"
                  style={{ color: "var(--dw-muted)" }}
                >
                  {WALKTHROUGH_CATEGORY_LABELS[n.category]} · {n.sublabel}
                </small>
                <p className="text-xs leading-snug">{n.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs mt-6" style={{ color: "var(--dw-muted)" }}>
          {spec.footerNote}
        </p>
      </section>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(content, document.body);
}
