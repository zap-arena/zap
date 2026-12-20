import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FEATURES } from "@/config/features";
import {
  buildDesignSystemGraph,
  GRAPH_WORLD_H,
  GRAPH_WORLD_W,
  type GraphNodeData,
  HIERARCHY_DOMAINS,
} from "@/data/designSystemGraphData";
import { soundEffects } from "@/lib/soundEffects";

interface DesignSystemGraphCanvasProps {
  onOpenUberScenario: () => void;
  onQuickOpenScenario?: (id: "uber" | "netflix" | "spotify") => void;
  onOpenBuilder?: (seedNode?: GraphNodeData) => void;
}

type DepthFilterMode = "all" | "deep" | "core";

interface ProjectedNode {
  node: GraphNodeData;
  sx: number;
  sy: number;
  r: number;
  visible: boolean;
}

export default function DesignSystemGraphCanvas({
  onOpenUberScenario,
  onQuickOpenScenario,
  onOpenBuilder,
}: DesignSystemGraphCanvasProps) {
  const graph = useMemo(() => buildDesignSystemGraph(), []);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stickyCoords, setStickyCoords] = useState<{ x: number; y: number }>({
    x: 40,
    y: 120,
  });
  const [hoverCoords, setHoverCoords] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pillarFilter, setPillarFilter] = useState("all");
  const [depthMode, setDepthMode] = useState<DepthFilterMode>("all");
  const [floatingEnabled, setFloatingEnabled] = useState(true);
  const [zoomPct, setZoomPct] = useState(85);
  const [isPanning, setIsPanning] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable animation, projection & camera state for locked 60fps across 3,674+ nodes
  const camRef = useRef({
    scale: 0.85,
    x: -1400,
    y: -900,
    momX: 0,
    momY: 0,
  });

  const projectedRef = useRef<ProjectedNode[]>([]);
  const projectedByIdxRef = useRef<(ProjectedNode | undefined)[]>([]);

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
  });
  const pinchDistRef = useRef<number | null>(null);

  const focusId = hoveredId ?? selectedId;

  const focusAncestors = useMemo(() => {
    const set = new Set<string>();
    if (!focusId) return set;
    let cur = graph.nodeById[focusId];
    while (cur?.parentId) {
      set.add(cur.parentId);
      cur = graph.nodeById[cur.parentId];
    }
    return set;
  }, [focusId, graph.nodeById]);

  const focusNeighbors = useMemo(() => {
    if (!focusId) return new Set<string>();
    return new Set(graph.adjacency[focusId] ?? []);
  }, [focusId, graph.adjacency]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  // Precompute active visibility / search / highlight sets in refs so animation loop stays allocation-free
  const renderStateRef = useRef({
    hoveredId: null as string | null,
    selectedId: null as string | null,
    focusId: null as string | null,
    floatingEnabled: true,
    pillarFilter: "all",
    depthMode: "all" as DepthFilterMode,
    search: "",
    focusAncestors: new Set<string>(),
    focusNeighbors: new Set<string>(),
  });
  renderStateRef.current = {
    hoveredId,
    selectedId,
    focusId,
    floatingEnabled,
    pillarFilter,
    depthMode,
    search: trimmedSearch,
    focusAncestors,
    focusNeighbors,
  };

  const maxVisibleTier = useMemo(() => {
    if (depthMode === "core") return 2;
    if (depthMode === "deep") return 4;
    return 99;
  }, [depthMode]);

  const activeNodeCount = useMemo(() => {
    let cnt = 0;
    for (const n of graph.nodes) {
      if (n.tier > maxVisibleTier) continue;
      if (
        pillarFilter !== "all" &&
        n.pillarId !== pillarFilter &&
        n.tier !== 0
      ) {
        continue;
      }
      cnt++;
    }
    return cnt;
  }, [graph.nodes, maxVisibleTier, pillarFilter]);

  const focusNodeInCamera = useCallback((node: GraphNodeData) => {
    const board = boardRef.current;
    const vw = board?.clientWidth || window.innerWidth;
    const vh = board?.clientHeight || window.innerHeight;
    const scale = camRef.current.scale;
    const spanX = GRAPH_WORLD_W * scale;
    const spanY = GRAPH_WORLD_H * scale;
    const curSx =
      (((node.bx * scale + camRef.current.x) % spanX) + spanX) % spanX;
    const curSy =
      (((node.by * scale + camRef.current.y) % spanY) + spanY) % spanY;
    camRef.current.x += vw / 2 - curSx;
    camRef.current.y += vh / 2 - curSy;
  }, []);

  const clampStickyCoords = useCallback((rawX: number, rawY: number) => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const cardW = Math.min(360, vw - 24);
    return {
      x: Math.min(vw - cardW - 12, Math.max(12, rawX)),
      y: Math.min(vh - 335, Math.max(82, rawY)),
    };
  }, []);

  const openSticky = useCallback(
    (node: GraphNodeData, clientX: number, clientY: number) => {
      soundEffects.playPop();
      setSelectedId(node.id);
      setStickyCoords(clampStickyCoords(clientX + 16, clientY - 30));
    },
    [clampStickyCoords],
  );

  // 60fps Infinite Torus Canvas Render Loop with LOD Labels & Viewport Culling
  useEffect(() => {
    let rafId = 0;

    const tick = (ts: number) => {
      const board = boardRef.current;
      const canvas = canvasRef.current;
      if (!board || !canvas) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const vw = board.clientWidth || window.innerWidth;
      const vh = board.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(vw * dpr);
      const targetH = Math.floor(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const isDark = document.documentElement.classList.contains("dark");
      const bgCol = isDark ? "#070b12" : "#f8fafc";
      const dotCol = isDark ? "#1e293b" : "#cbd5e1";
      const fgCol = isDark ? "#e2e8f0" : "#0f172a";
      const edgeCol = isDark ? "#94a3b8" : "#64748b";
      const pillBg = isDark
        ? "rgba(7, 11, 18, 0.82)"
        : "rgba(248, 250, 252, 0.84)";

      const t = ts * 0.001;
      const cam = camRef.current;
      cam.momX *= 0.9;
      cam.momY *= 0.9;

      const rs = renderStateRef.current;
      const spanX = GRAPH_WORLD_W * cam.scale;
      const spanY = GRAPH_WORLD_H * cam.scale;
      const tierCap =
        rs.depthMode === "core" ? 2 : rs.depthMode === "deep" ? 4 : 99;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, vw, vh);

      // Subtle wrap-around dot matrix background
      const gridStep = 28;
      const ox = ((cam.x % gridStep) + gridStep) % gridStep;
      const oy = ((cam.y % gridStep) + gridStep) % gridStep;
      ctx.fillStyle = dotCol;
      for (let gx = ox; gx < vw; gx += gridStep) {
        for (let gy = oy; gy < vh; gy += gridStep) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      // Project visible nodes in toroidal space
      const projList: ProjectedNode[] = [];
      const projByIdx: (ProjectedNode | undefined)[] =
        projectedByIdxRef.current;
      if (projByIdx.length !== graph.nodes.length) {
        projByIdx.length = graph.nodes.length;
      }

      const orbScale = Math.max(0.68, Math.min(1.22, cam.scale));

      for (let i = 0; i < graph.nodes.length; i++) {
        const n = graph.nodes[i];
        if (!n) continue;

        let swayX = 0;
        let swayY = 0;
        if (rs.floatingEnabled && n.id !== rs.hoveredId) {
          swayX =
            Math.sin(t * n.speed + n.phaseX) * n.ampX +
            cam.momX * ((i % 5) - 2) * 0.16;
          swayY =
            Math.cos(t * (n.speed * 0.85) + n.phaseY) * n.ampY +
            cam.momY * ((i % 5) - 2) * 0.16;
        }

        let sx =
          ((((n.bx + swayX) * cam.scale + cam.x) % spanX) + spanX) % spanX;
        let sy =
          ((((n.by + swayY) * cam.scale + cam.y) % spanY) + spanY) % spanY;
        if (sx > vw + 140) sx -= spanX;
        if (sy > vh + 110) sy -= spanY;

        const baseR =
          n.tier === 0
            ? 19
            : n.tier === 1
              ? 13
              : n.tier === 2
                ? 8.5
                : n.tier === 3
                  ? 5.8
                  : 4.3;

        const isAllowed =
          n.tier <= tierCap &&
          (rs.pillarFilter === "all" ||
            n.pillarId === rs.pillarFilter ||
            n.tier === 0 ||
            (rs.search.length > 0 &&
              n.label.toLowerCase().includes(rs.search)));

        const visible =
          isAllowed && sx > -140 && sx < vw + 140 && sy > -110 && sy < vh + 110;

        const item: ProjectedNode = {
          node: n,
          sx,
          sy,
          r: baseR * orbScale,
          visible,
        };
        projByIdx[i] = item;
        if (visible) projList.push(item);
      }

      projectedRef.current = projList;

      // 1. Draw Edges (Passive muted lines + glowing animated hot hierarchy links)
      const hotLinks: {
        ax: number;
        ay: number;
        bx: number;
        by: number;
        color: string;
      }[] = [];

      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = edgeCol;
      ctx.globalAlpha = rs.focusId ? 0.035 : 0.11;
      ctx.beginPath();

      for (let j = 0; j < graph.links.length; j++) {
        const l = graph.links[j];
        if (!l) continue;
        const pA = projByIdx[l.aIdx];
        const pB = projByIdx[l.bIdx];
        if (!pA || !pB || (!pA.visible && !pB.visible)) continue;

        let ax = pA.sx;
        let ay = pA.sy;
        let bx = pB.sx;
        let by = pB.sy;
        const dx = bx - ax;
        const dy = by - ay;
        if (pA.visible) {
          if (dx > spanX * 0.5) bx -= spanX;
          else if (dx < -spanX * 0.5) bx += spanX;
          if (dy > spanY * 0.5) by -= spanY;
          else if (dy < -spanY * 0.5) by += spanY;
        } else {
          if (dx > spanX * 0.5) ax += spanX;
          else if (dx < -spanX * 0.5) ax -= spanX;
          if (dy > spanY * 0.5) ay += spanY;
          else if (dy < -spanY * 0.5) ay -= spanY;
        }

        const isDirectHot =
          rs.focusId !== null && (l.aId === rs.focusId || l.bId === rs.focusId);
        const isAncestryHot =
          rs.focusId !== null &&
          l.isHierarchyEdge &&
          ((rs.focusAncestors.has(l.aId) &&
            (rs.focusAncestors.has(l.bId) || l.bId === rs.focusId)) ||
            (rs.focusAncestors.has(l.bId) &&
              (rs.focusAncestors.has(l.aId) || l.aId === rs.focusId)));

        if (isDirectHot || isAncestryHot) {
          hotLinks.push({ ax, ay, bx, by, color: l.color });
        } else if (Math.hypot(bx - ax, by - ay) < 1600) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Glowing animated dashed edges for focused node ancestry & cross-links
      if (hotLinks.length > 0) {
        ctx.save();
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -(ts * 0.03);
        ctx.globalAlpha = 0.94;
        for (const hl of hotLinks) {
          ctx.strokeStyle = hl.color;
          ctx.shadowColor = hl.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(hl.ax, hl.ay);
          ctx.lineTo(hl.bx, hl.by);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Draw Neon Orbs (deep nodes first, upper hierarchy tiers on top)
      projList.sort((a, b) => b.node.tier - a.node.tier);

      const labelQueue: {
        item: ProjectedNode;
        hot: boolean;
        searchHit: boolean;
      }[] = [];

      for (const item of projList) {
        const n = item.node;
        const isFocus = n.id === rs.focusId;
        const isRelated =
          rs.focusNeighbors.has(n.id) || rs.focusAncestors.has(n.id);
        const searchHit =
          rs.search.length > 0 && n.label.toLowerCase().includes(rs.search);

        const dimmed =
          (rs.search.length > 0 && !searchHit && !isFocus) ||
          (rs.focusId !== null && !isFocus && !isRelated);

        const radius = isFocus
          ? item.r * 1.42
          : isRelated || searchHit
            ? item.r * 1.22
            : item.r;

        ctx.save();
        ctx.globalAlpha = dimmed ? 0.16 : 1;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = isFocus
          ? 22
          : isRelated || searchHit
            ? 15
            : n.tier <= 2
              ? 12
              : 6;

        const grad = ctx.createRadialGradient(
          item.sx - radius * 0.3,
          item.sy - radius * 0.3,
          radius * 0.1,
          item.sx,
          item.sy,
          radius,
        );
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.45, n.color);
        grad.addColorStop(1, n.color);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.lineWidth = n.tier <= 1 || isFocus ? 2 : 1.2;
        ctx.strokeStyle = isFocus ? "#ffffff" : n.color;
        ctx.stroke();
        ctx.restore();

        const showLabel =
          isFocus ||
          isRelated ||
          searchHit ||
          n.tier <= 1 ||
          (n.tier === 2 && cam.scale >= 0.72) ||
          (n.tier === 3 && (cam.scale >= 1.08 || rs.pillarFilter !== "all")) ||
          (n.tier >= 4 && cam.scale >= 1.38);

        if (showLabel && !dimmed) {
          labelQueue.push({
            item,
            hot: isFocus || isRelated,
            searchHit,
          });
        }
      }

      // 3. Draw Crisp Pill Labels (LOD capped to keep viewport sharp at 60fps)
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const maxLabels = rs.pillarFilter !== "all" || rs.search ? 260 : 120;
      const shownLabels = labelQueue.slice(0, maxLabels);

      for (const entry of shownLabels) {
        const { item, hot, searchHit } = entry;
        const n = item.node;
        const shortLbl =
          n.label.length > 26 ? `${n.label.slice(0, 24)}…` : n.label;
        const fontSize =
          n.tier === 0 ? 12.5 : n.tier === 1 ? 11.5 : hot ? 11 : 10;
        ctx.font = `${n.tier <= 2 || hot ? 700 : 600} ${fontSize}px ui-sans-serif, system-ui, sans-serif`;

        const tw = ctx.measureText(shortLbl).width;
        const pw = tw + 10;
        const ph = fontSize + 6;
        const lx = item.sx;
        const ly = item.sy + item.r + 12;

        ctx.fillStyle = pillBg;
        ctx.beginPath();
        ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 5);
        ctx.fill();

        if (hot || searchHit) {
          ctx.strokeStyle = n.color;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.fillStyle = fgCol;
        ctx.fillText(shortLbl, lx, ly + 0.5);
      }
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [graph]);

  // Non-passive wheel listener for infinite scroll & Ctrl+wheel zoom
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const prev = camRef.current.scale;
        const next = Math.max(
          0.42,
          Math.min(1.85, prev + (e.deltaY < 0 ? 0.08 : -0.08)),
        );
        const factor = next / prev;
        camRef.current.scale = next;
        camRef.current.x = e.clientX - (e.clientX - camRef.current.x) * factor;
        camRef.current.y = e.clientY - (e.clientY - camRef.current.y) * factor;
        setZoomPct(Math.round(next * 100));
      } else {
        const dx =
          Math.abs(e.deltaX) > 0
            ? e.deltaX
            : e.shiftKey
              ? e.deltaY
              : e.deltaY * 0.65;
        const dy =
          !e.shiftKey && Math.abs(e.deltaX) === 0
            ? e.deltaY * 0.35
            : e.deltaY * 0.25;
        camRef.current.x -= dx;
        camRef.current.y -= dy;
        camRef.current.momX = Math.max(-28, Math.min(28, -dx * 0.3));
        camRef.current.momY = Math.max(-28, Math.min(28, -dy * 0.3));
      }
    };
    board.addEventListener("wheel", handleWheel, { passive: false });
    return () => board.removeEventListener("wheel", handleWheel);
  }, []);

  const hitTestNode = useCallback((clientX: number, clientY: number) => {
    const board = boardRef.current;
    if (!board) return null;
    const rect = board.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const list = projectedRef.current;
    // Check smaller-tier last-drawn (top-tier) first cleanly
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i];
      if (!item?.visible) continue;
      const hitR = Math.max(12, item.r + 8);
      const dx = x - item.sx;
      const dy = y - item.sy;
      if (dx * dx + dy * dy <= hitR * hitR) {
        return item.node;
      }
    }
    return null;
  }, []);

  const handleZoomButton = (delta: number) => {
    const next = Math.max(0.42, Math.min(1.85, camRef.current.scale + delta));
    camRef.current.scale = next;
    setZoomPct(Math.round(next * 100));
  };

  const handleCenterReset = () => {
    soundEffects.playPop();
    camRef.current = { scale: 0.85, x: -1400, y: -900, momX: 0, momY: 0 };
    setZoomPct(85);
  };

  const glideHorizontal = (deltaX: number) => {
    camRef.current.momX = deltaX > 0 ? 24 : -24;
    camRef.current.x += deltaX;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-graph-ui='true']")) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX - camRef.current.x,
      startY: e.clientY - camRef.current.y,
    };
    setIsPanning(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      dragRef.current.moved = true;
      const nextX = e.clientX - dragRef.current.startX;
      const nextY = e.clientY - dragRef.current.startY;
      camRef.current.momX = Math.max(
        -28,
        Math.min(28, nextX - camRef.current.x),
      );
      camRef.current.momY = Math.max(
        -28,
        Math.min(28, nextY - camRef.current.y),
      );
      camRef.current.x = nextX;
      camRef.current.y = nextY;
      setHoveredId(null);
      setHoverCoords(null);
      return;
    }

    const target = e.target as HTMLElement;
    if (target.closest("[data-graph-ui='true']")) {
      if (hoveredId !== null) setHoveredId(null);
      return;
    }

    const hit = hitTestNode(e.clientX, e.clientY);
    if (hit) {
      setHoveredId(hit.id);
      setHoverCoords({ x: e.clientX, y: e.clientY });
    } else if (hoveredId !== null) {
      setHoveredId(null);
      setHoverCoords(null);
    }
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
    setIsPanning(false);
  };

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.moved) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-graph-ui='true']")) return;
    const hit = hitTestNode(e.clientX, e.clientY);
    if (hit) {
      openSticky(hit, e.clientX, e.clientY);
    } else {
      setSelectedId(null);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-graph-ui='true']")) return;
    if (e.touches.length === 1) {
      const t = e.touches[0];
      if (!t) return;
      pinchDistRef.current = null;
      dragRef.current = {
        active: true,
        moved: false,
        startX: t.clientX - camRef.current.x,
        startY: t.clientY - camRef.current.y,
      };
    } else if (e.touches.length === 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      if (!t0 || !t1) return;
      dragRef.current.active = false;
      pinchDistRef.current = Math.hypot(
        t1.clientX - t0.clientX,
        t1.clientY - t0.clientY,
      );
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && dragRef.current.active) {
      const t = e.touches[0];
      if (!t) return;
      dragRef.current.moved = true;
      const nextX = t.clientX - dragRef.current.startX;
      const nextY = t.clientY - dragRef.current.startY;
      camRef.current.momX = Math.max(
        -22,
        Math.min(22, nextX - camRef.current.x),
      );
      camRef.current.momY = Math.max(
        -22,
        Math.min(22, nextY - camRef.current.y),
      );
      camRef.current.x = nextX;
      camRef.current.y = nextY;
    } else if (e.touches.length === 2 && pinchDistRef.current !== null) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      if (!t0 || !t1) return;
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const diff = dist - pinchDistRef.current;
      if (Math.abs(diff) > 6) {
        handleZoomButton(diff > 0 ? 0.06 : -0.06);
        pinchDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    dragRef.current.active = false;
    pinchDistRef.current = null;
  };

  const selectedNode = selectedId ? graph.nodeById[selectedId] : undefined;
  const hoveredNode = hoveredId ? graph.nodeById[hoveredId] : undefined;

  return (
    <div
      ref={boardRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        handleMouseUp();
        setHoveredId(null);
        setHoverCoords(null);
      }}
      onClick={handleBoardClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`ds-graph-board relative w-full h-full overflow-hidden select-none ${
        isPanning
          ? "cursor-grabbing"
          : hoveredNode
            ? "cursor-pointer"
            : "cursor-grab"
      }`}
    >
      <style>{`
        .ds-graph-board {
          --ds-fg: #0f172a;
          --ds-muted: #64748b;
          --ds-border: #cbd5e1;
          --ds-surface: #ffffff;
          --ds-hud-bg: rgba(255, 255, 255, 0.92);
          --ds-sticky-bg: #fffdf0;
          --ds-sticky-border: #d97706;
          --ds-sticky-fg: #451a03;
          color: var(--ds-fg);
          touch-action: none;
        }
        .dark .ds-graph-board {
          --ds-fg: #e2e8f0;
          --ds-muted: #94a3b8;
          --ds-border: #1e293b;
          --ds-surface: #0f172a;
          --ds-hud-bg: rgba(15, 23, 42, 0.9);
          --ds-sticky-bg: #1f1b0c;
          --ds-sticky-border: #b45309;
          --ds-sticky-fg: #fef3c7;
        }
      `}</style>

      {/* High-FPS Canvas for 3,674+ Mixed Neon Hierarchy Nodes & Animated Edges */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />

      {/* Top-Left Scenarios, Builder, Search & 33-Domain Filter HUD */}
      <div
        data-graph-ui="true"
        className="absolute top-3 left-3 z-30 flex items-center gap-2 flex-wrap max-w-[calc(100vw-24px)] rounded-xl border px-2.5 py-1.5 shadow-lg backdrop-blur-md"
        style={{
          background: "var(--ds-hud-bg)",
          borderColor: "var(--ds-border)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            soundEffects.playWhoosh();
            onOpenUberScenario();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer shadow-md transition-transform hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, #0f766e, #147eba)",
          }}
        >
          🌐 All Scenarios
        </button>

        {onQuickOpenScenario && (
          <div className="hidden sm:inline-flex items-center rounded-lg border border-border bg-card p-0.5 gap-0.5">
            {(
              [
                ["uber", "🚕 Uber"],
                ["netflix", "🎬 Netflix"],
                ["spotify", "🎵 Spotify"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  onQuickOpenScenario(id);
                }}
                className="rounded-md px-2 py-1 text-[11px] font-bold hover:bg-muted cursor-pointer transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {FEATURES.designSystems.showBuilder && onOpenBuilder && (
          <button
            type="button"
            onClick={() => {
              soundEffects.playPop();
              onOpenBuilder();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card hover:border-teal-500 px-3 py-1.5 text-xs font-extrabold cursor-pointer shadow-sm"
          >
            ✨ Build Custom
          </button>
        )}

        <input
          type="search"
          aria-label="Search 3,674 system design nodes"
          value={searchQuery}
          onChange={(e) => {
            const val = e.target.value;
            setSearchQuery(val);
            const q = val.trim().toLowerCase();
            if (q) {
              const firstMatch = graph.nodes.find((n) =>
                n.label.toLowerCase().includes(q),
              );
              if (firstMatch) focusNodeInCamera(firstMatch);
            }
          }}
          placeholder="Search 3,674 nodes (CAP, MVCC, Kafka, FAISS...)"
          className="rounded-lg border px-2.5 py-1 text-xs w-[175px] sm:w-[235px]"
          style={{
            background: "var(--ds-surface)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
          }}
        />

        <select
          aria-label="Filter hierarchy domain"
          value={pillarFilter}
          onChange={(e) => {
            const val = e.target.value;
            setPillarFilter(val);
            if (val !== "all") {
              const hub = graph.nodes.find(
                (n) => n.pillarId === val && n.tier === 1,
              );
              if (hub) focusNodeInCamera(hub);
            }
          }}
          className="rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer max-w-[235px]"
          style={{
            background: "var(--ds-surface)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
          }}
        >
          <option value="all">
            All 33 Domains ({graph.nodes.length.toLocaleString()} nodes)
          </option>
          {HIERARCHY_DOMAINS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.num}. {d.name} ({d.nodeCount})
            </option>
          ))}
        </select>
      </div>

      {/* Top-Right Status, Depth LOD & Float Toggle */}
      <div
        data-graph-ui="true"
        className="hidden lg:flex absolute top-3 right-3 z-30 items-center gap-2 rounded-xl border px-2.5 py-1.5 shadow-lg backdrop-blur-md"
        style={{
          background: "var(--ds-hud-bg)",
          borderColor: "var(--ds-border)",
        }}
      >
        <div
          className="inline-flex rounded-lg border p-0.5 text-[10.5px] font-bold"
          style={{ borderColor: "var(--ds-border)" }}
        >
          {(
            [
              ["core", "L0-2 Core"],
              ["deep", "L0-4 Deep"],
              ["all", "All 7 Levels"],
            ] as const
          ).map(([mode, lbl]) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                soundEffects.playPop();
                setDepthMode(mode);
              }}
              className={`rounded-md px-2 py-0.5 cursor-pointer transition-colors ${
                depthMode === mode
                  ? "bg-teal-600 text-white"
                  : "text-muted-foreground"
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] font-bold text-teal-600 dark:text-teal-400">
          {activeNodeCount.toLocaleString()} Neon Nodes
        </span>
        <button
          type="button"
          onClick={() => setFloatingEnabled((v) => !v)}
          className="rounded-lg border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
          style={
            floatingEnabled
              ? {
                  background: "#1e293b",
                  color: "#ffffff",
                  borderColor: "#1e293b",
                }
              : {
                  background: "var(--ds-surface)",
                  color: "var(--ds-fg)",
                  borderColor: "var(--ds-border)",
                }
          }
        >
          {floatingEnabled ? "✨ Float: ON" : "⏸ Float: OFF"}
        </button>
      </div>

      {/* Left / Right Glide Arrows */}
      <button
        data-graph-ui="true"
        type="button"
        aria-label="Glide left"
        onClick={() => glideHorizontal(420)}
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-25 w-9 h-14 rounded-xl border items-center justify-center text-lg font-extrabold cursor-pointer shadow-md backdrop-blur-md hover:border-sky-500"
        style={{
          background: "var(--ds-hud-bg)",
          color: "var(--ds-fg)",
          borderColor: "var(--ds-border)",
        }}
      >
        ‹
      </button>
      <button
        data-graph-ui="true"
        type="button"
        aria-label="Glide right"
        onClick={() => glideHorizontal(-420)}
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-25 w-9 h-14 rounded-xl border items-center justify-center text-lg font-extrabold cursor-pointer shadow-md backdrop-blur-md hover:border-sky-500"
        style={{
          background: "var(--ds-hud-bg)",
          color: "var(--ds-fg)",
          borderColor: "var(--ds-border)",
        }}
      >
        ›
      </button>

      {/* Bottom Controls HUD */}
      <div
        data-graph-ui="true"
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 flex-wrap justify-center max-w-[calc(100vw-24px)] rounded-xl border px-2.5 py-1.5 shadow-lg backdrop-blur-md"
        style={{
          background: "var(--ds-hud-bg)",
          borderColor: "var(--ds-border)",
        }}
      >
        <button
          type="button"
          onClick={() => handleZoomButton(-0.14)}
          className="rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--ds-surface)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
          }}
        >
          Zoom −
        </button>
        <span className="font-mono text-xs font-bold min-w-[44px] text-center">
          {zoomPct}%
        </span>
        <button
          type="button"
          onClick={() => handleZoomButton(0.14)}
          className="rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--ds-surface)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
          }}
        >
          Zoom +
        </button>
        <button
          type="button"
          onClick={handleCenterReset}
          className="rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--ds-surface)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
          }}
        >
          Center
        </button>
        <span
          className="hidden xl:inline text-[11px] pl-1"
          style={{ color: "var(--ds-muted)" }}
        >
          {graph.domains.length} domains · {graph.nodes.length.toLocaleString()}{" "}
          nodes · Zoom in to reveal L3-L7 labels · Click any orb for Sticky Note
        </span>
      </div>

      {/* Hover Tooltip */}
      {hoveredNode && hoverCoords && !selectedNode && (
        <div
          className="pointer-events-none fixed z-40 max-w-[290px] rounded-lg border px-2.5 py-1.5 shadow-xl text-[11px]"
          style={{
            background: "var(--ds-hud-bg)",
            color: "var(--ds-fg)",
            borderColor: "var(--ds-border)",
            borderLeft: `3px solid ${hoveredNode.color}`,
            left: Math.min(
              (typeof window !== "undefined" ? window.innerWidth : 1280) - 300,
              hoverCoords.x + 14,
            ),
            top: Math.min(
              (typeof window !== "undefined" ? window.innerHeight : 800) - 75,
              hoverCoords.y + 14,
            ),
          }}
        >
          <strong>{hoveredNode.label}</strong>{" "}
          <span style={{ color: "var(--ds-muted)" }}>
            · L{hoveredNode.tier} ({hoveredNode.pillarName}) ·{" "}
            {(graph.adjacency[hoveredNode.id] ?? []).length} links
          </span>
        </div>
      )}

      {/* Sticky Note Card */}
      {selectedNode && (
        <div
          data-graph-ui="true"
          role="dialog"
          aria-label={`${selectedNode.label} sticky note`}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-[360px] max-w-[calc(100vw-24px)] rounded-xl border-[1.5px] p-3.5 shadow-2xl"
          style={{
            background: "var(--ds-sticky-bg)",
            color: "var(--ds-sticky-fg)",
            borderColor: "var(--ds-sticky-border)",
            left: stickyCoords.x,
            top: stickyCoords.y,
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <div className="font-mono text-[9.5px] font-bold opacity-75 leading-snug">
                {selectedNode.path.join(" › ")}
              </div>
              <h4 className="text-[15px] font-extrabold leading-tight mt-0.5">
                {selectedNode.label}
              </h4>
            </div>
            <button
              type="button"
              aria-label="Close sticky note"
              onClick={() => setSelectedId(null)}
              className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-extrabold cursor-pointer shrink-0"
              style={{ background: "rgba(0, 0, 0, 0.1)" }}
            >
              ×
            </button>
          </div>

          <p className="text-xs leading-relaxed mb-2.5">{selectedNode.desc}</p>

          {selectedNode.parentId && graph.nodeById[selectedNode.parentId] && (
            <div className="mb-2 text-[11px]">
              <strong className="mr-1">Parent:</strong>
              <button
                type="button"
                onClick={() => {
                  const parentNode =
                    graph.nodeById[selectedNode.parentId ?? ""];
                  if (parentNode) {
                    focusNodeInCamera(parentNode);
                    openSticky(
                      parentNode,
                      window.innerWidth / 2 - 170,
                      window.innerHeight / 2 - 80,
                    );
                  }
                }}
                className="rounded-full border px-2 py-0.5 text-[10.5px] font-bold cursor-pointer bg-white/50 dark:bg-black/30"
                style={{ borderColor: "rgba(180, 83, 9, 0.35)" }}
              >
                ↑ {graph.nodeById[selectedNode.parentId]?.label}
              </button>
            </div>
          )}

          {(() => {
            const childNodes = selectedNode.childrenIds
              .map((id) => graph.nodeById[id])
              .filter((n): n is GraphNodeData => Boolean(n));
            const linkedNodes = (graph.adjacency[selectedNode.id] ?? [])
              .map((id) => graph.nodeById[id])
              .filter((n): n is GraphNodeData => Boolean(n));
            const chipNodes =
              childNodes.length > 0
                ? childNodes.slice(0, 8)
                : linkedNodes.slice(0, 8);
            const heading =
              childNodes.length > 0
                ? `CHILD NODES (${childNodes.length})`
                : `LINKED NODES (${linkedNodes.length})`;
            return (
              chipNodes.length > 0 && (
                <>
                  <div className="font-mono text-[10px] font-bold opacity-85 mb-1">
                    {heading}:
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2.5 max-h-[110px] overflow-y-auto">
                    {chipNodes.map((nb) => (
                      <button
                        key={nb.id}
                        type="button"
                        onClick={() => {
                          focusNodeInCamera(nb);
                          openSticky(
                            nb,
                            window.innerWidth / 2 - 170,
                            window.innerHeight / 2 - 80,
                          );
                        }}
                        className="rounded-full border px-2 py-0.5 text-[10.5px] font-bold cursor-pointer bg-white/45 dark:bg-black/30 hover:border-amber-600"
                        style={{ borderColor: "rgba(180, 83, 9, 0.32)" }}
                      >
                        {nb.label} ↗
                      </button>
                    ))}
                  </div>
                </>
              )
            );
          })()}

          <div className="flex flex-col sm:flex-row gap-1.5">
            {FEATURES.designSystems.showBuilder && onOpenBuilder && (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  onOpenBuilder(selectedNode);
                }}
                className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold border border-amber-700/40 bg-amber-500/20 hover:bg-amber-500/30 cursor-pointer"
              >
                ✨ Build With Node
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEffects.playWhoosh();
                onOpenUberScenario();
              }}
              className="flex-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-white flex items-center justify-center gap-1 cursor-pointer shadow-sm"
              style={{
                background: "linear-gradient(135deg, #0f766e, #147eba)",
              }}
            >
              Scenarios →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
