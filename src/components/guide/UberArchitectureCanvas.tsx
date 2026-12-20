import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ArchitectureDeepWalkthrough from "@/components/guide/ArchitectureDeepWalkthrough";
import {
  type DeepWalkthroughSpec,
  getWalkthroughForScenario,
} from "@/data/deepWalkthroughData";
import { getRelatedHierarchyInsights } from "@/data/designSystemGraphData";
import {
  type ArchConnector,
  type ArchFrame,
  type ArchGlyphKind,
  type ArchNode,
  type ArchTierZone,
  type ArchView,
  type ArchViewKey,
  UBER_ARCH_VIEWS,
  UBER_FLOWS,
} from "@/data/uberArchitectureData";
import { soundEffects } from "@/lib/soundEffects";

interface VisibilityControlProps {
  isPublic: boolean;
  isOwner: boolean;
  saving?: boolean;
  onToggle: () => void;
}

interface UberArchitectureCanvasProps {
  onBackToGraph: () => void;
  initialView?: ArchViewKey;
  controlledViewKey?: ArchViewKey;
  onViewChange?: (viewKey: ArchViewKey) => void;
  controlledWalkthroughOpen?: boolean;
  onWalkthroughChange?: (open: boolean) => void;
  scenarioId?: string;
  scenarioLabel?: string;
  onSwitchScenario?: (id: "uber" | "netflix" | "spotify") => void;
  onOpenScenarioHub?: () => void;
  viewsOverride?: Record<ArchViewKey, ArchView>;
  flowsOverride?: Record<
    string,
    { label: string; steps: { nodeId: string; note: string }[] }
  >;
  walkthroughOverride?: DeepWalkthroughSpec;
  onEditBuilder?: () => void;
  visibilityControl?: VisibilityControlProps;
}

const MFE_CELLS = [
  "Map",
  "Book",
  "Fare",
  "Track",
  "Pay",
  "Chat",
  "SOS",
  "Trip",
] as const;
const BACKEND_SERVICES = [
  "GPS",
  "H3",
  "Surge",
  "Trip",
  "Pay",
  "Notif",
] as const;
const QUEUE_BLOCKS = ["PartLog", "Priority", "Jitter", "DLQ"] as const;
const DB_ITEMS: readonly [string, string][] = [
  ["PG Trips", "#147eba"],
  ["PG Ledger", "#5a9e2f"],
  ["Scylla GPS", "#00a88f"],
  ["S3 Lake", "#ec7211"],
];
const OBS_TOOLS: readonly [string, string, ArchGlyphKind][] = [
  ["Dynatrace", "#147eba", "eye"],
  ["Prometheus", "#ec7211", "hex"],
  ["Grafana", "#d91b5c", "ui"],
  ["Jaeger", "#00a88f", "gw"],
];

function GlyphPaths({ kind }: { kind: ArchGlyphKind }) {
  switch (kind) {
    case "phone":
      return (
        <>
          <rect x="6" y="2" width="12" height="20" rx="2" />
          <line x1="10" y1="18" x2="14" y2="18" />
        </>
      );
    case "lb":
      return (
        <>
          <circle cx="5" cy="12" r="2.2" fill="#ffffff" />
          <circle cx="19" cy="6" r="2.2" fill="#ffffff" />
          <circle cx="19" cy="18" r="2.2" fill="#ffffff" />
          <path d="M7 12h4l6-6M11 12l6 6" />
        </>
      );
    case "gw":
      return (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M8 9l-2 3 2 3M16 9l2 3-2 3M13 7l-2 10" />
        </>
      );
    case "ui":
      return (
        <>
          <rect x="2" y="3" width="20" height="18" rx="2" />
          <line x1="2" y1="8" x2="22" y2="8" />
          <line x1="9" y1="8" x2="9" y2="21" />
        </>
      );
    case "hex":
      return <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" />;
    case "pipe":
      return <path d="M3 9h14l-3-3M21 15H7l3 3" />;
    case "db":
      return (
        <>
          <ellipse cx="12" cy="5" rx="7" ry="2.5" />
          <path d="M5 5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5" />
          <path d="M5 11.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
        </>
      );
    case "pay":
      return (
        <>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </>
      );
    case "eye":
      return (
        <>
          <path d="M2 12s3.5-5.5 10-5.5S22 12 22 12s-3.5 5.5-10 5.5S2 12 2 12z" />
          <circle cx="12" cy="12" r="2.2" fill="#ffffff" />
        </>
      );
    case "check":
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12l3 3 5-6" />
        </>
      );
  }
}

function IconTile({
  x,
  y,
  color,
  glyph,
  size = 34,
}: {
  x: number;
  y: number;
  color: string;
  glyph: ArchGlyphKind;
  size?: number;
}) {
  const s = size / 34;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect width="34" height="34" rx="4" fill={color} />
      <g
        transform="translate(5,5)"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.8"
      >
        <GlyphPaths kind={glyph} />
      </g>
    </g>
  );
}

function InsidePill({
  x,
  y,
  w = 60,
  onClick,
}: {
  x: number;
  y: number;
  w?: number;
  onClick: (e: React.MouseEvent<SVGGElement>) => void;
}) {
  return (
    <g
      className="arch-dive-badge"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={18}
        rx={9}
        fill="var(--arch-surface-alt)"
        stroke="var(--arch-border)"
      />
      <text
        x={x + w / 2}
        y={y + 12}
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="var(--arch-blue)"
      >
        Inside ↗
      </text>
    </g>
  );
}

function OrthoConnector({
  connector,
  hot,
}: {
  connector: ArchConnector;
  hot?: boolean;
}) {
  const d = `M ${connector.points.map((p) => `${p[0]} ${p[1]}`).join(" L ")}`;
  return (
    <path
      d={d}
      stroke={
        hot ? "var(--arch-pink)" : (connector.color ?? "var(--arch-line)")
      }
      strokeWidth={hot ? 2.3 : 1.35}
      strokeDasharray={connector.dashed || hot ? "5 4" : undefined}
      className={hot ? "arch-flow-dash" : undefined}
      fill="none"
      markerEnd="url(#arch-arr)"
    />
  );
}

function ArchFrameBox({ frame }: { frame: ArchFrame }) {
  const titleX = frame.titleX ?? frame.x + 30;
  const titleY = frame.titleY ?? frame.y + 35;
  const titleW = Math.max(210, (frame.title?.length ?? 18) * 7.6 + 32);
  return (
    <g>
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.w}
        height={frame.h}
        rx={frame.rx ?? 8}
        fill="none"
        stroke={frame.stroke}
        strokeWidth={1.6}
        strokeDasharray={frame.dashed ? "5 4" : undefined}
      />
      {frame.title && frame.pillTitle ? (
        <>
          <rect
            x={titleX - titleW / 2}
            y={titleY - 13}
            width={titleW}
            height={26}
            rx={13}
            fill="var(--arch-surface)"
            stroke="var(--arch-line)"
            strokeWidth={1.4}
          />
          <text
            x={titleX}
            y={titleY + 4}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {frame.title}
          </text>
        </>
      ) : frame.title ? (
        <text
          x={titleX}
          y={titleY}
          fontSize="14"
          fontWeight="800"
          fill="var(--arch-fg)"
        >
          {frame.title}
        </text>
      ) : null}
    </g>
  );
}

function TierZoneBox({ tier }: { tier: ArchTierZone }) {
  return (
    <g>
      <rect
        x={tier.x}
        y={tier.y}
        width={tier.w}
        height={tier.h}
        rx={8}
        fill={tier.color}
        fillOpacity={0.04}
        stroke={tier.color}
        strokeOpacity={0.45}
        strokeDasharray="5 4"
        strokeWidth={1.2}
      />
      <text
        x={tier.x + 12}
        y={tier.y + 19}
        fontSize="10.5"
        fontWeight="800"
        fill={tier.color}
      >
        {tier.title}
      </text>
    </g>
  );
}

function ArchNodeSvg({
  node,
  hot,
  onDive,
}: {
  node: ArchNode;
  hot: boolean;
  onDive: (node: ArchNode) => void;
}) {
  const strokeColor = hot ? "var(--arch-pink)" : node.color;
  const strokeWidth = hot ? 2.5 : 1.5;

  switch (node.variant) {
    case "user-app": {
      const displayLabel =
        node.label === "Uber App / Web App"
          ? ["Uber App /", "Web App"]
          : [node.label.slice(0, 12), node.label.slice(12, 24).trim()];
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={hot ? "var(--arch-pink)" : "var(--arch-border)"}
            strokeWidth={hot ? 2.4 : 1.3}
          />
          <IconTile
            x={node.x + 23}
            y={node.y + 12}
            color="#147eba"
            glyph="phone"
            size={32}
          />
          <IconTile
            x={node.x + 23}
            y={node.y + 56}
            color="#00a88f"
            glyph="ui"
            size={32}
          />
          <text
            x={node.x + node.w / 2}
            y={node.y + 112}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {displayLabel[0]}
          </text>
          {displayLabel[1] && (
            <text
              x={node.x + node.w / 2}
              y={node.y + 125}
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="var(--arch-fg)"
            >
              {displayLabel[1]}
            </text>
          )}
          <text
            x={node.x + node.w / 2}
            y={node.y + 142}
            textAnchor="middle"
            fontSize="8.8"
            fontWeight="700"
            fill="var(--arch-blue)"
          >
            {node.sublabel}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + 15}
              y={node.y + node.h + 6}
              w={50}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "vbar": {
      const iconX = node.x + (node.w - 32) / 2;
      const cx = node.x + node.w / 2;
      const labelY = node.y + 46 + (node.h - 52) / 2;
      const vbarClipId = `vbar-clip-${node.id}`;
      return (
        <>
          <defs>
            <clipPath id={vbarClipId}>
              <rect
                x={node.x + 2}
                y={node.y + 46}
                width={node.w - 4}
                height={node.h - 52}
                rx={4}
              />
            </clipPath>
          </defs>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={6}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={hot ? 2.4 : 1.6}
          />
          <IconTile
            x={iconX}
            y={node.y + 10}
            color={node.color}
            glyph={node.glyph}
            size={32}
          />
          <g clipPath={`url(#${vbarClipId})`}>
            <text
              x={cx + 3.5}
              y={labelY}
              textAnchor="middle"
              fontSize={node.label.length > 13 ? "9" : "10"}
              fontWeight="800"
              fill="var(--arch-fg)"
              transform={`rotate(-90 ${cx + 3.5} ${labelY})`}
            >
              {node.label}
            </text>
          </g>
          {node.childView && (
            <InsidePill
              x={cx - 25}
              y={node.y + node.h + 6}
              w={50}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "mfe-grid": {
      const cells =
        node.tiles && node.tiles.length > 0 ? node.tiles : MFE_CELLS;
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          {cells.slice(0, 8).map((cell, i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const bx = node.x + 12 + col * 42;
            const by = node.y + 14 + row * 40;
            return (
              <g key={`${cell}-${i}`}>
                <rect
                  x={bx}
                  y={by}
                  width={36}
                  height={32}
                  rx={4}
                  fill="var(--arch-surface-alt)"
                  stroke="var(--arch-border)"
                />
                <text
                  x={bx + 18}
                  y={by + 20}
                  textAnchor="middle"
                  fontSize="8.8"
                  fontWeight="700"
                  fill="var(--arch-fg)"
                >
                  {cell.slice(0, 6)}
                </text>
              </g>
            );
          })}
          <text
            x={node.x + node.w / 2}
            y={node.y + 122}
            textAnchor="middle"
            fontSize={node.label.length > 20 ? "10.5" : "11.5"}
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label.slice(0, 24)}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 130}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "backend-grid": {
      const svcs =
        node.tiles && node.tiles.length > 0 ? node.tiles : BACKEND_SERVICES;
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          {svcs.slice(0, 6).map((svc, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const bx = node.x + 12 + col * 51;
            const by = node.y + 14 + row * 40;
            return (
              <g key={`${svc}-${i}`}>
                <rect
                  x={bx}
                  y={by}
                  width={44}
                  height={32}
                  rx={4}
                  fill="var(--arch-surface-alt)"
                  stroke="#00a88f"
                  strokeOpacity={0.65}
                />
                <text
                  x={bx + 22}
                  y={by + 20}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="var(--arch-fg)"
                >
                  {svc.slice(0, 7)}
                </text>
              </g>
            );
          })}
          <text
            x={node.x + node.w / 2}
            y={node.y + 122}
            textAnchor="middle"
            fontSize={node.label.length > 20 ? "10" : "11.5"}
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label.slice(0, 24)}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 130}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "queue-grid": {
      const qs =
        node.tiles && node.tiles.length > 0 ? node.tiles : QUEUE_BLOCKS;
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          {qs.slice(0, 4).map((q, i) => {
            const bx = node.x + 13 + i * 61;
            return (
              <g key={`${q}-${i}`}>
                <rect
                  x={bx}
                  y={node.y + 13}
                  width={54}
                  height={58}
                  rx={5}
                  fill="var(--arch-surface-alt)"
                  stroke="var(--arch-border)"
                />
                <text
                  x={bx + 27}
                  y={node.y + 46}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="var(--arch-fg)"
                >
                  {q.slice(0, 8)}
                </text>
              </g>
            );
          })}
          <text
            x={node.x + node.w / 2}
            y={node.y + 93}
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 107}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "cache-dual": {
      const cacheLeft = node.tiles?.[0] ?? "Redis";
      const cacheRight = node.tiles?.[1] ?? "Postgres";
      const isDefaultUber = !node.tiles;
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          <text
            x={node.x + node.w / 2}
            y={node.y - 14}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <rect
            x={node.x + 18}
            y={node.y + 16}
            width={106}
            height={58}
            rx={6}
            fill="var(--arch-surface-alt)"
            stroke="#c9252c"
            strokeOpacity={0.65}
          />
          <IconTile
            x={node.x + 26}
            y={node.y + 28}
            color="#c9252c"
            glyph="db"
            size={28}
          />
          <text
            x={node.x + 90}
            y={node.y + (isDefaultUber ? 46 : 51)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {cacheLeft.slice(0, 10)}
          </text>
          {isDefaultUber && (
            <text
              x={node.x + 90}
              y={node.y + 60}
              textAnchor="middle"
              fontSize="9"
              fill="var(--arch-muted)"
            >
              H3 + Lua
            </text>
          )}

          <rect
            x={node.x + 140}
            y={node.y + 16}
            width={108}
            height={58}
            rx={6}
            fill="var(--arch-surface-alt)"
            stroke="#147eba"
            strokeOpacity={0.65}
          />
          <IconTile
            x={node.x + 148}
            y={node.y + 28}
            color="#147eba"
            glyph="db"
            size={28}
          />
          <text
            x={node.x + 212}
            y={node.y + (isDefaultUber ? 46 : 51)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {cacheRight.slice(0, 10)}
          </text>
          {isDefaultUber && (
            <text
              x={node.x + 212}
              y={node.y + 60}
              textAnchor="middle"
              fontSize="9"
              fill="var(--arch-muted)"
            >
              SQL Cache
            </text>
          )}
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 90}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "db-bar": {
      const dbPairs: readonly [string, string][] = node.tiles
        ? node.tiles
            .slice(0, 4)
            .map((t, idx) => [
              t,
              DB_ITEMS[idx % DB_ITEMS.length]?.[1] ?? "#147eba",
            ])
        : DB_ITEMS;
      return (
        <>
          <text
            x={node.x + node.w / 2}
            y={node.y - 13}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          {dbPairs.map(([lbl, clr], i) => {
            const bx = node.x + 14 + i * 87;
            return (
              <g key={`${lbl}-${i}`}>
                <IconTile
                  x={bx}
                  y={node.y + 13}
                  color={clr}
                  glyph="db"
                  size={26}
                />
                <text
                  x={bx + 54}
                  y={node.y + 30}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="var(--arch-fg)"
                >
                  {lbl.slice(0, 10)}
                </text>
              </g>
            );
          })}
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 60}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "payment-bar":
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          <IconTile
            x={node.x + 16}
            y={node.y + 15}
            color="#5a9e2f"
            glyph="pay"
            size={34}
          />
          <text
            x={node.x + 62}
            y={node.y + 30}
            fontSize="12.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <text
            x={node.x + 62}
            y={node.y + 46}
            fontSize="10"
            fill="var(--arch-muted)"
          >
            {node.sublabel}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + node.w - 60}
              y={node.y + 53}
              w={56}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );

    case "obs-strip": {
      const tools: readonly [string, string, ArchGlyphKind][] = node.tiles
        ? node.tiles.slice(0, 4).map((name, i) => {
            const def = OBS_TOOLS[i % OBS_TOOLS.length];
            return [name, def?.[1] ?? "#147eba", def?.[2] ?? "eye"];
          })
        : OBS_TOOLS;
      return (
        <>
          <text
            x={node.x + node.w / 2}
            y={node.y + 17}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y + 27}
            width={node.w}
            height={58}
            rx={8}
            fill="var(--arch-surface)"
            stroke={hot ? "var(--arch-pink)" : "var(--arch-border)"}
            strokeWidth={hot ? 2.4 : 1.4}
          />
          {tools.map(([name, clr, gl], i) => {
            const bx = node.x + 40 + i * 160;
            return (
              <g key={`${name}-${i}`}>
                <IconTile
                  x={bx}
                  y={node.y + 38}
                  color={clr}
                  glyph={gl}
                  size={34}
                />
                <line
                  x1={bx + 17}
                  y1={node.y + 85}
                  x2={bx + 17}
                  y2={node.y + 109}
                  stroke="var(--arch-line)"
                  strokeWidth={1.3}
                  markerEnd="url(#arch-arr)"
                />
                <text
                  x={bx + 17}
                  y={node.y + 127}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill="var(--arch-fg)"
                >
                  {name}
                </text>
              </g>
            );
          })}
          {node.childView && (
            <InsidePill
              x={node.x + node.w - 68}
              y={node.y + 3}
              w={64}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "driver-portal": {
      const topName = node.tiles?.[0] ?? "Driver Profile Service";
      const topSub = node.tiles?.[1] ?? "AVAILABLE → OFFERED → BOOKED";
      const botName = node.tiles?.[2] ?? "Driver Mobile Device";
      const botSub = node.tiles?.[3] ?? 'Driver taps "Accept Ride"';
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={hot ? 2.4 : 1.6}
          />
          <text
            x={node.x + node.w / 2}
            y={node.y + 26}
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <rect
            x={node.x + 23}
            y={node.y + 44}
            width={220}
            height={58}
            rx={6}
            fill="var(--arch-surface-alt)"
            stroke="var(--arch-border)"
          />
          <IconTile
            x={node.x + 35}
            y={node.y + 57}
            color="#00a88f"
            glyph="phone"
            size={32}
          />
          <text
            x={node.x + 78}
            y={node.y + 70}
            fontSize="10.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {topName}
          </text>
          <text
            x={node.x + 78}
            y={node.y + 85}
            fontSize="8.8"
            fill="var(--arch-muted)"
          >
            {topSub.slice(0, 30)}
          </text>
          <rect
            x={node.x + 23}
            y={node.y + 118}
            width={220}
            height={58}
            rx={6}
            fill="var(--arch-surface-alt)"
            stroke="var(--arch-border)"
          />
          <IconTile
            x={node.x + 35}
            y={node.y + 131}
            color="#147eba"
            glyph="check"
            size={32}
          />
          <text
            x={node.x + 78}
            y={node.y + 144}
            fontSize="10.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {botName}
          </text>
          <text
            x={node.x + 78}
            y={node.y + 159}
            fontSize="9"
            fill="var(--arch-muted)"
          >
            {botSub}
          </text>
          {node.childView && (
            <InsidePill
              x={node.x + node.w / 2 - 30}
              y={node.y + 190}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }

    case "ride-confirmed": {
      const confTitle = node.tiles?.[0] ?? "RIDE CONFIRMED";
      const confSub = node.tiles?.[1] ?? "Cab arriving in 3 mins";
      return (
        <>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={hot ? 2.4 : 1.6}
          />
          <text
            x={node.x + node.w / 2}
            y={node.y + 27}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="var(--arch-fg)"
          >
            {node.label}
          </text>
          <rect
            x={node.x + 23}
            y={node.y + 45}
            width={220}
            height={96}
            rx={8}
            fill="var(--arch-surface-alt)"
            stroke="#5a9e2f"
            strokeWidth={1.4}
          />
          <IconTile
            x={node.x + 36}
            y={node.y + 75}
            color="#5a9e2f"
            glyph="check"
            size={36}
          />
          <text
            x={node.x + 84}
            y={node.y + 79}
            fontSize="11.5"
            fontWeight="800"
            fill="#5a9e2f"
          >
            {confTitle.slice(0, 18)}
          </text>
          <text
            x={node.x + 84}
            y={node.y + 97}
            fontSize="9.8"
            fontWeight="600"
            fill="var(--arch-fg)"
          >
            {confSub.slice(0, 26)}
          </text>
          <text
            x={node.x + 84}
            y={node.y + 113}
            fontSize="9.2"
            fill="var(--arch-muted)"
          >
            Live WebSocket + Push Sync
          </text>
        </>
      );
    }

    case "detail-card": {
      const clipId = `detail-clip-${node.id}`;
      const hasSpecs = node.h >= 115 && (node.specs?.length ?? 0) > 0;
      const specLimit = node.h >= 150 ? 3 : 2;
      const specsToShow = hasSpecs
        ? (node.specs ?? []).slice(0, specLimit)
        : [];
      const iconY = hasSpecs ? node.y + 14 : node.y + node.h / 2 - 18;
      const titleY = hasSpecs ? node.y + 27 : node.y + node.h / 2 - 4;
      const subY = hasSpecs ? node.y + 43 : node.y + node.h / 2 + 14;
      const clipBottomPad = node.childView ? 26 : 10;

      return (
        <>
          <defs>
            <clipPath id={clipId}>
              <rect
                x={node.x + 12}
                y={node.y + 6}
                width={node.w - 22}
                height={Math.max(30, node.h - 6 - clipBottomPad)}
                rx={4}
              />
            </clipPath>
          </defs>
          <rect
            className="arch-comp-outline"
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={8}
            fill="var(--arch-surface)"
            stroke={strokeColor}
            strokeWidth={hot ? 2.6 : 1.5}
          />
          <IconTile
            x={node.x + 12}
            y={iconY}
            color={node.color}
            glyph={node.glyph}
            size={36}
          />
          <g clipPath={`url(#${clipId})`}>
            <text
              x={node.x + 56}
              y={titleY}
              fontSize="11.5"
              fontWeight="800"
              fill="var(--arch-fg)"
            >
              {node.label}
            </text>
            <text
              x={node.x + 56}
              y={subY}
              fontSize="9.8"
              fill="var(--arch-muted)"
            >
              {node.sublabel}
            </text>
            {hasSpecs && (
              <>
                <line
                  x1={node.x + 14}
                  y1={node.y + 56}
                  x2={node.x + node.w - 14}
                  y2={node.y + 56}
                  stroke="var(--arch-border)"
                  strokeOpacity={0.55}
                />
                {specsToShow.map((sp, idx) => (
                  <text
                    key={sp}
                    x={node.x + 16}
                    y={node.y + 73 + idx * 17}
                    fontSize="9.3"
                    fontWeight="600"
                    fill="var(--arch-fg)"
                    fillOpacity={0.85}
                  >
                    {`• ${sp}`}
                  </text>
                ))}
              </>
            )}
          </g>
          {node.childView && (
            <InsidePill
              x={node.x + node.w - 68}
              y={node.y + node.h - 23}
              w={60}
              onClick={() => onDive(node)}
            />
          )}
        </>
      );
    }
  }
}

interface StickyState {
  node: ArchNode;
  x: number;
  y: number;
  flowNote?: string;
}

interface HoverState {
  node: ArchNode;
  x: number;
  y: number;
}

export default function UberArchitectureCanvas({
  onBackToGraph,
  initialView = "root",
  controlledViewKey,
  onViewChange,
  controlledWalkthroughOpen,
  onWalkthroughChange,
  scenarioId,
  scenarioLabel = "Portal Flow",
  onSwitchScenario,
  onOpenScenarioHub,
  viewsOverride,
  flowsOverride,
  walkthroughOverride,
  onEditBuilder,
  visibilityControl,
}: UberArchitectureCanvasProps) {
  const activeViews: Record<ArchViewKey, ArchView> =
    viewsOverride ?? UBER_ARCH_VIEWS;
  const activeFlows: Record<
    string,
    { label: string; steps: { nodeId: string; note: string }[] }
  > = flowsOverride ?? UBER_FLOWS;
  const activeWalkthrough = useMemo(
    () => walkthroughOverride ?? getWalkthroughForScenario(scenarioLabel),
    [scenarioLabel, walkthroughOverride],
  );

  const [stack, setStack] = useState<ArchViewKey[]>([
    controlledViewKey ?? initialView,
  ]);
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [flowId, setFlowId] = useState<string>("none");
  const [flowStepIdx, setFlowStepIdx] = useState<number>(-1);
  const [sticky, setSticky] = useState<StickyState | null>(null);
  const [hoverTip, setHoverTip] = useState<HoverState | null>(null);
  const [localWalkthroughOpen, setLocalWalkthroughOpen] = useState(false);
  const walkthroughOpen =
    controlledWalkthroughOpen !== undefined
      ? controlledWalkthroughOpen
      : localWalkthroughOpen;

  const setWalkthroughState = useCallback(
    (open: boolean) => {
      if (onWalkthroughChange) onWalkthroughChange(open);
      else setLocalWalkthroughOpen(open);
    },
    [onWalkthroughChange],
  );

  // Synchronize view stack when URL search params change (e.g. Browser Back/Forward)
  useEffect(() => {
    if (!controlledViewKey) return;
    setStack((prev) => {
      const top = prev[prev.length - 1];
      if (top === controlledViewKey) return prev;
      if (controlledViewKey === "root") return ["root"];
      const existingIdx = prev.indexOf(controlledViewKey);
      if (existingIdx >= 0) return prev.slice(0, existingIdx + 1);
      if (!activeViews[controlledViewKey]) return prev;
      return ["root", controlledViewKey];
    });
    setZoomPct(100);
    setPan({ x: 0, y: 0 });
    setSticky(null);
    setHoverTip(null);
  }, [activeViews, controlledViewKey]);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const pinchDistRef = useRef<number | null>(null);

  const currentKey = stack[stack.length - 1] ?? "root";
  const currentView = activeViews[currentKey] ?? activeViews.root;
  const currentFlowSteps = activeFlows[flowId]?.steps ?? [];
  const activeFlowStep =
    flowStepIdx >= 0 && flowStepIdx < currentFlowSteps.length
      ? currentFlowSteps[flowStepIdx]
      : undefined;

  const clampStickyCoords = useCallback((rawX: number, rawY: number) => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const maxW = Math.min(320, vw - 24);
    const x = Math.min(vw - maxW - 12, Math.max(12, rawX));
    const y = Math.min(vh - 240, Math.max(82, rawY));
    return { x, y };
  }, []);

  const openStickyForNode = useCallback(
    (node: ArchNode, clientX: number, clientY: number, flowNote?: string) => {
      const pos = clampStickyCoords(clientX + 14, clientY - 20);
      setSticky({ node, x: pos.x, y: pos.y, flowNote });
    },
    [clampStickyCoords],
  );

  const drillIntoNode = useCallback(
    (node: ArchNode) => {
      if (!node.childView || !activeViews[node.childView]) return;
      soundEffects.playWhoosh();
      const targetView = node.childView;
      setStack((prev) => [...prev, targetView]);
      onViewChange?.(targetView);
      setZoomPct(100);
      setPan({ x: 0, y: 0 });
      setSticky(null);
      setHoverTip(null);
    },
    [activeViews, onViewChange],
  );

  const goToStackIndex = useCallback(
    (index: number) => {
      soundEffects.playPop();
      const targetKey = stack[index] ?? "root";
      setStack((prev) => prev.slice(0, index + 1));
      onViewChange?.(targetKey);
      setZoomPct(100);
      setPan({ x: 0, y: 0 });
      setSticky(null);
      setHoverTip(null);
    },
    [onViewChange, stack],
  );

  const adjustZoom = useCallback((delta: number) => {
    setZoomPct((prev) => Math.max(50, Math.min(240, prev + delta)));
  }, []);

  const resetViewport = useCallback(() => {
    soundEffects.playPop();
    setZoomPct(100);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      adjustZoom(e.deltaY < 0 ? 12 : -12);
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [adjustZoom]);

  const handleFlowChange = useCallback(
    (nextFlow: string) => {
      setFlowId(nextFlow);
      setHoverTip(null);
      if (nextFlow === "none") {
        setFlowStepIdx(-1);
        setSticky(null);
        return;
      }
      soundEffects.playPop();
      setStack(["root"]);
      setZoomPct(100);
      setPan({ x: 0, y: 0 });
      setFlowStepIdx(0);
      const firstStep = activeFlows[nextFlow]?.steps[0];
      if (!firstStep) return;
      const targetNode = activeViews.root.nodes.find(
        (n) => n.id === firstStep.nodeId,
      );
      if (targetNode) {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
        const vh = typeof window !== "undefined" ? window.innerHeight : 800;
        openStickyForNode(targetNode, vw / 2 - 140, vh - 260, firstStep.note);
      }
    },
    [activeFlows, activeViews, openStickyForNode],
  );

  const handleNextFlowStep = useCallback(() => {
    if (currentFlowSteps.length === 0) return;
    const nextIdx = (flowStepIdx + 1) % currentFlowSteps.length;
    setFlowStepIdx(nextIdx);
    const step = currentFlowSteps[nextIdx];
    if (!step) return;
    if (
      step.nodeId === "ride-confirmed" ||
      nextIdx === currentFlowSteps.length - 1
    ) {
      soundEffects.playSuccess();
    } else {
      soundEffects.playPop();
    }
    const targetNode = activeViews.root.nodes.find((n) => n.id === step.nodeId);
    if (targetNode) {
      const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight : 800;
      openStickyForNode(
        targetNode,
        Math.min(vw - 340, targetNode.x * 0.8 + 40),
        Math.min(vh - 250, Math.max(120, targetNode.y * 0.7)),
        step.note,
      );
    }
  }, [activeViews, currentFlowSteps, flowStepIdx, openStickyForNode]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-arch-interactive='true']")) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX - pan.x,
      startY: e.clientY - pan.y,
      originX: pan.x,
      originY: pan.y,
    };
    setIsPanning(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (
      Math.abs(dx - dragStateRef.current.originX) > 3 ||
      Math.abs(dy - dragStateRef.current.originY) > 3
    ) {
      dragStateRef.current.moved = true;
    }
    setPan({ x: dx, y: dy });
  };

  const handleMouseUp = () => {
    dragStateRef.current.active = false;
    setIsPanning(false);
  };

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.moved) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-arch-interactive='true']")) return;
    setSticky(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-arch-interactive='true']")) return;
    if (e.touches.length === 1) {
      const t = e.touches[0];
      if (!t) return;
      pinchDistRef.current = null;
      dragStateRef.current = {
        active: true,
        moved: false,
        startX: t.clientX - pan.x,
        startY: t.clientY - pan.y,
        originX: pan.x,
        originY: pan.y,
      };
    } else if (e.touches.length === 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      if (!t0 || !t1) return;
      dragStateRef.current.active = false;
      pinchDistRef.current = Math.hypot(
        t1.clientX - t0.clientX,
        t1.clientY - t0.clientY,
      );
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && dragStateRef.current.active) {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - dragStateRef.current.startX;
      const dy = t.clientY - dragStateRef.current.startY;
      dragStateRef.current.moved = true;
      setPan({ x: dx, y: dy });
    } else if (e.touches.length === 2 && pinchDistRef.current !== null) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      if (!t0 || !t1) return;
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const diff = dist - pinchDistRef.current;
      if (Math.abs(diff) > 6) {
        adjustZoom(diff > 0 ? 6 : -6);
        pinchDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    dragStateRef.current.active = false;
    pinchDistRef.current = null;
  };

  const hotNodeId = useMemo(
    () => sticky?.node.id ?? activeFlowStep?.nodeId ?? null,
    [sticky, activeFlowStep],
  );

  return (
    <div
      ref={boardRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleBoardClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`uber-arch-board relative w-full h-full overflow-hidden select-none ${
        isPanning ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <style>{`
        .uber-arch-board {
          --arch-bg: #ffffff;
          --arch-dot: #e2e8f0;
          --arch-fg: #16191f;
          --arch-muted: #545b64;
          --arch-line: #232f3e;
          --arch-border: #94a3b8;
          --arch-surface: #ffffff;
          --arch-surface-alt: #f8fafc;
          --arch-blue: #147eba;
          --arch-pink: #d91b5c;
          --arch-sticky-bg: #fffdf0;
          --arch-sticky-border: #d97706;
          --arch-sticky-fg: #451a03;
          --arch-hud-bg: rgba(255, 255, 255, 0.94);
          background-color: var(--arch-bg);
          background-image: radial-gradient(circle, var(--arch-dot) 1.2px, transparent 1.2px);
          background-size: 24px 24px;
          color: var(--arch-fg);
          touch-action: none;
        }
        .dark .uber-arch-board {
          --arch-bg: #0b0f17;
          --arch-dot: #1e293b;
          --arch-fg: #e6edf3;
          --arch-muted: #9aa5b1;
          --arch-line: #94a3b8;
          --arch-border: #334155;
          --arch-surface: #0f172a;
          --arch-surface-alt: #162033;
          --arch-sticky-bg: #1f1b0c;
          --arch-sticky-border: #b45309;
          --arch-sticky-fg: #fef3c7;
          --arch-hud-bg: rgba(15, 23, 42, 0.94);
        }
        .arch-comp-hit {
          cursor: pointer;
          pointer-events: all;
        }
        .arch-comp-hit:hover .arch-comp-outline {
          stroke: var(--arch-blue);
          stroke-width: 2.2;
          filter: drop-shadow(0 4px 12px rgba(20, 126, 186, 0.18));
        }
        .arch-dive-badge {
          cursor: pointer;
          pointer-events: all;
        }
        .arch-dive-badge:hover rect {
          fill: var(--arch-blue);
        }
        .arch-dive-badge:hover text {
          fill: #ffffff;
        }
        .arch-flow-dash {
          stroke-dasharray: 6 4;
          animation: archFlowMove 0.8s linear infinite;
        }
        @keyframes archFlowMove {
          to { stroke-dashoffset: -20; }
        }
      `}</style>

      {/* Top-Left Back to Graph + Breadcrumbs */}
      <div
        data-arch-interactive="true"
        className="absolute top-3 left-3 z-20 flex items-center gap-1.5 flex-nowrap overflow-x-auto md:overflow-visible md:flex-wrap max-w-[calc(100vw-24px)] rounded-xl border px-2.5 py-1.5 shadow-md backdrop-blur-md"
        style={{
          background: "var(--arch-hud-bg)",
          borderColor: "var(--arch-border)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            soundEffects.playPop();
            onBackToGraph();
          }}
          className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-bold cursor-pointer transition-colors hover:border-sky-500"
          style={{
            background: "var(--arch-surface)",
            borderColor: "var(--arch-border)",
            color: "var(--arch-fg)",
          }}
        >
          ← Graph
        </button>

        {stack.length > 1 && (
          <button
            type="button"
            onClick={() => goToStackIndex(stack.length - 2)}
            className="inline-flex items-center gap-1 rounded-md border border-sky-500/60 bg-sky-500/15 px-2 py-1 text-[11px] font-extrabold text-sky-700 dark:text-sky-300 cursor-pointer"
          >
            ↑ Up Level
          </button>
        )}

        {onSwitchScenario && (
          <div className="hidden lg:inline-flex items-center rounded-md border border-border bg-card/80 p-0.5 gap-0.5">
            {(
              [
                ["uber", "🚕 Uber"],
                ["netflix", "🎬 Netflix"],
                ["spotify", "🎵 Spotify"],
              ] as const
            ).map(([sid, lbl]) => {
              const active = scenarioId === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => {
                    if (!active) onSwitchScenario(sid);
                  }}
                  className={`rounded px-2 py-0.5 text-[10.5px] font-bold cursor-pointer transition-colors ${
                    active
                      ? "bg-teal-600 text-white"
                      : "hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
            {onOpenScenarioHub && (
              <button
                type="button"
                onClick={onOpenScenarioHub}
                className="rounded px-2 py-0.5 text-[10.5px] font-bold hover:bg-muted cursor-pointer text-muted-foreground"
              >
                🌐 All
              </button>
            )}
          </div>
        )}

        {!onSwitchScenario && onOpenScenarioHub && (
          <button
            type="button"
            onClick={onOpenScenarioHub}
            className="hidden sm:inline-flex rounded-md border border-border bg-card px-2 py-1 text-[11px] font-bold cursor-pointer"
          >
            🌐 Scenarios
          </button>
        )}

        <span className="text-xs font-extrabold hidden xl:inline">
          {scenarioLabel}
        </span>
        <button
          type="button"
          onClick={() => {
            soundEffects.playWhoosh();
            setWalkthroughState(true);
          }}
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer shadow-sm transition-transform hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, #2563eb, #7c3aed)",
          }}
        >
          📖 More Details
        </button>
        {onEditBuilder && (
          <button
            type="button"
            onClick={onEditBuilder}
            className="rounded-md px-2 py-1 text-[11px] font-extrabold text-white cursor-pointer"
            style={{ background: "linear-gradient(135deg, #0f766e, #147eba)" }}
          >
            ✏️ Edit Decisions
          </button>
        )}
        <span
          className="hidden sm:inline text-xs"
          style={{ color: "var(--arch-muted)" }}
        >
          |
        </span>
        <div className="flex items-center gap-1 flex-wrap">
          {stack.map((key, idx) => {
            const view = activeViews[key];
            if (!view) return null;
            const isCurrent = idx === stack.length - 1;
            return (
              <div key={key} className="flex items-center gap-1">
                {idx > 0 && (
                  <span
                    className="text-xs"
                    style={{ color: "var(--arch-muted)" }}
                  >
                    ›
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => goToStackIndex(idx)}
                  className="rounded-md border px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer"
                  style={
                    isCurrent
                      ? {
                          background: "#232f3e",
                          color: "#ffffff",
                          borderColor: "#232f3e",
                        }
                      : {
                          background: "var(--arch-surface)",
                          color: "var(--arch-fg)",
                          borderColor: "var(--arch-border)",
                        }
                  }
                >
                  {view.shortLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top-Right Flow Trace & Visibility Toggle */}
      <div
        data-arch-interactive="true"
        className="hidden md:flex absolute top-3 right-3 z-20 items-center gap-2 rounded-xl border px-2.5 py-1.5 shadow-md backdrop-blur-md"
        style={{
          background: "var(--arch-hud-bg)",
          borderColor: "var(--arch-border)",
        }}
      >
        {visibilityControl && (
          <button
            type="button"
            disabled={!visibilityControl.isOwner || visibilityControl.saving}
            onClick={visibilityControl.onToggle}
            title={
              visibilityControl.isOwner
                ? "Toggle between Public (visible to everyone) and Private (visible only to you)"
                : "Created by another user"
            }
            className="rounded-md border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer disabled:opacity-70"
            style={{
              background: visibilityControl.isPublic ? "#0f766e" : "#475569",
              color: "#ffffff",
              borderColor: "transparent",
            }}
          >
            {visibilityControl.saving
              ? "Saving..."
              : visibilityControl.isPublic
                ? "🌐 Public (Open for All)"
                : "🔒 Private (Only Me)"}
          </button>
        )}
        <select
          aria-label="Trace architecture flow"
          value={flowId}
          onChange={(e) => handleFlowChange(e.target.value)}
          className="rounded-md border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
          style={{
            background: "var(--arch-surface)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
          }}
        >
          {Object.keys(activeFlows).map((id) => (
            <option key={id} value={id}>
              {activeFlows[id]?.label ?? id}
            </option>
          ))}
        </select>

        {flowId !== "none" && (
          <button
            type="button"
            onClick={handleNextFlowStep}
            className="rounded-md border px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
            style={{
              background: "#232f3e",
              color: "#ffffff",
              borderColor: "#232f3e",
            }}
          >
            Next Step →
          </button>
        )}

        <span
          className="font-mono text-[11px] font-bold px-1.5"
          style={{ color: "var(--arch-blue)" }}
        >
          Level {stack.length - 1}
        </span>
      </div>

      {/* Mobile Compact Flow Row */}
      <div
        data-arch-interactive="true"
        className="flex md:hidden absolute top-14 left-3 z-20 items-center gap-1.5 max-w-[calc(100vw-24px)] rounded-xl border px-2 py-1 shadow-md backdrop-blur-md"
        style={{
          background: "var(--arch-hud-bg)",
          borderColor: "var(--arch-border)",
        }}
      >
        {visibilityControl && (
          <button
            type="button"
            disabled={!visibilityControl.isOwner || visibilityControl.saving}
            onClick={visibilityControl.onToggle}
            className="rounded-md px-2 py-1 text-[10.5px] font-extrabold text-white shrink-0"
            style={{
              background: visibilityControl.isPublic ? "#0f766e" : "#475569",
            }}
          >
            {visibilityControl.isPublic ? "🌐 Public" : "🔒 Private"}
          </button>
        )}
        <select
          aria-label="Trace architecture flow mobile"
          value={flowId}
          onChange={(e) => handleFlowChange(e.target.value)}
          className="rounded-md border px-2 py-1 text-[11px] font-bold max-w-[160px] truncate"
          style={{
            background: "var(--arch-surface)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
          }}
        >
          {Object.keys(activeFlows).map((id) => (
            <option key={id} value={id}>
              {activeFlows[id]?.label ?? id}
            </option>
          ))}
        </select>
        {flowId !== "none" && (
          <button
            type="button"
            onClick={handleNextFlowStep}
            className="rounded-md border px-2 py-1 text-[11px] font-bold shrink-0"
            style={{
              background: "#232f3e",
              color: "#ffffff",
              borderColor: "#232f3e",
            }}
          >
            Next →
          </button>
        )}
        <span
          className="font-mono text-[10px] font-bold px-1 shrink-0"
          style={{ color: "var(--arch-blue)" }}
        >
          L{stack.length - 1}
        </span>
      </div>

      {/* Transform World containing exact Hand-Drawn Level 0 SVG + Deep Sub-Architectures */}
      <div
        className="absolute inset-0 flex items-center justify-center origin-center transition-transform duration-150 ease-out"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomPct / 100})`,
        }}
      >
        <svg
          viewBox={currentView.viewBox ?? "0 0 1440 820"}
          aria-label={currentView.title}
          className="w-full h-full max-w-full max-h-full block overflow-visible"
        >
          <defs>
            <marker
              id="arch-arr"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--arch-line)" />
            </marker>
          </defs>

          <ArchFrameBox frame={currentView.frame} />

          {currentView.tiers?.map((tier) => (
            <TierZoneBox key={tier.title} tier={tier} />
          ))}

          {currentView.extraLines?.map((line) => (
            <line
              key={`${line.x1}-${line.y1}-${line.x2}-${line.y2}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="var(--arch-line)"
              strokeWidth={1.4}
            />
          ))}

          {currentView.connectors.map((connector) => {
            const first = connector.points[0];
            const last = connector.points[connector.points.length - 1];
            const key = `${first?.[0] ?? 0},${first?.[1] ?? 0}-${last?.[0] ?? 0},${last?.[1] ?? 0}`;
            const isFlowHot =
              activeFlowStep !== undefined &&
              currentView.nodes.some(
                (n) =>
                  n.id === activeFlowStep.nodeId &&
                  connector.points.some(
                    ([px, py]) =>
                      px >= n.x - 10 &&
                      px <= n.x + n.w + 10 &&
                      py >= n.y - 10 &&
                      py <= n.y + n.h + 10,
                  ),
              );
            return (
              <OrthoConnector key={key} connector={connector} hot={isFlowHot} />
            );
          })}

          {currentView.nodes.map((node) => {
            const isHot = node.id === hotNodeId;
            return (
              <g
                key={node.id}
                data-arch-interactive="true"
                className="arch-comp-hit"
                onMouseEnter={(e) =>
                  setHoverTip({ node, x: e.clientX, y: e.clientY })
                }
                onMouseMove={(e) =>
                  setHoverTip({ node, x: e.clientX, y: e.clientY })
                }
                onMouseLeave={() => setHoverTip(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoverTip(null);
                  soundEffects.playPop();
                  openStickyForNode(node, e.clientX, e.clientY);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  drillIntoNode(node);
                }}
              >
                <ArchNodeSvg node={node} hot={isHot} onDive={drillIntoNode} />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Zoom Controls */}
      <div
        data-arch-interactive="true"
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 flex-wrap justify-center max-w-[calc(100vw-24px)] rounded-xl border px-2.5 py-1.5 shadow-md backdrop-blur-md"
        style={{
          background: "var(--arch-hud-bg)",
          borderColor: "var(--arch-border)",
        }}
      >
        <button
          type="button"
          onClick={() => adjustZoom(-20)}
          className="rounded-md border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--arch-surface)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
          }}
        >
          Zoom −
        </button>
        <span className="font-mono text-xs font-bold min-w-[44px] text-center">
          {zoomPct}%
        </span>
        <button
          type="button"
          onClick={() => adjustZoom(20)}
          className="rounded-md border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--arch-surface)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
          }}
        >
          Zoom +
        </button>
        <button
          type="button"
          onClick={resetViewport}
          className="rounded-md border px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:border-sky-500"
          style={{
            background: "var(--arch-surface)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
          }}
        >
          Reset
        </button>
        <span
          className="hidden lg:inline text-[11px] pl-1"
          style={{ color: "var(--arch-muted)" }}
        >
          Zoom stays on same level · Click block for sticky note · Click "Inside
          ↗" or double-click to open inside
        </span>
      </div>

      {/* Hover Tooltip */}
      {hoverTip && !sticky && (
        <div
          className="pointer-events-none fixed z-40 max-w-[260px] rounded-lg border px-2.5 py-2 shadow-xl text-[11.5px]"
          style={{
            background: "var(--arch-hud-bg)",
            color: "var(--arch-fg)",
            borderColor: "var(--arch-border)",
            borderLeft: "3px solid var(--arch-blue)",
            left: Math.min(
              (typeof window !== "undefined" ? window.innerWidth : 1280) - 275,
              hoverTip.x + 14,
            ),
            top: Math.min(
              (typeof window !== "undefined" ? window.innerHeight : 800) - 95,
              hoverTip.y + 14,
            ),
          }}
        >
          <strong className="block text-xs mb-0.5">
            {hoverTip.node.label}
          </strong>
          <span style={{ color: "var(--arch-muted)" }}>
            {hoverTip.node.info}
          </span>
        </div>
      )}

      {/* Floating Sticky Note */}
      {sticky && (
        <div
          data-arch-interactive="true"
          role="dialog"
          aria-label={`${sticky.node.label} sticky note`}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-[320px] max-w-[calc(100vw-24px)] rounded-xl border-[1.5px] p-3.5 shadow-2xl"
          style={{
            background: "var(--arch-sticky-bg)",
            color: "var(--arch-sticky-fg)",
            borderColor: "var(--arch-sticky-border)",
            left: sticky.x,
            top: sticky.y,
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase opacity-75">
                Level {stack.length - 1} ·{" "}
                {sticky.flowNote ? "Flow Trace" : "Sticky Note"}
              </div>
              <h4 className="text-[14.5px] font-extrabold leading-tight mt-0.5">
                {sticky.node.label}
              </h4>
            </div>
            <button
              type="button"
              aria-label="Close sticky note"
              onClick={() => setSticky(null)}
              className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-extrabold cursor-pointer"
              style={{ background: "rgba(0, 0, 0, 0.08)" }}
            >
              ×
            </button>
          </div>

          <p className="text-xs leading-relaxed mb-2">
            {sticky.flowNote ?? sticky.node.info}
          </p>

          {sticky.node.specs.length > 0 && (
            <ul className="list-disc pl-4 text-[11.5px] space-y-0.5 mb-2.5">
              {sticky.node.specs.map((spec) => (
                <li key={spec}>{spec}</li>
              ))}
            </ul>
          )}

          {(() => {
            const rel = getRelatedHierarchyInsights(
              [sticky.node.label, sticky.node.sublabel, ...sticky.node.specs],
              4,
            );
            if (rel.length === 0) return null;
            return (
              <div className="mb-2.5 pt-2 border-t border-amber-700/20">
                <div className="font-mono text-[9.5px] font-bold uppercase opacity-75 mb-1">
                  Related From 3,674-Node Hierarchy:
                </div>
                <div className="flex flex-wrap gap-1">
                  {rel.map((hn) => (
                    <span
                      key={hn.id}
                      title={`${hn.path.join(" › ")}\n${hn.desc}`}
                      className="rounded-full border border-amber-700/35 bg-white/50 dark:bg-black/25 px-2 py-0.5 text-[10px] font-bold cursor-help"
                    >
                      {hn.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {sticky.node.childView && activeViews[sticky.node.childView] && (
            <button
              type="button"
              onClick={() => drillIntoNode(sticky.node)}
              className="w-full rounded-lg border px-3 py-1.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                background: "#232f3e",
                color: "#ffffff",
                borderColor: "#232f3e",
              }}
            >
              Open Inside Architecture →
            </button>
          )}
        </div>
      )}

      {walkthroughOpen && (
        <ArchitectureDeepWalkthrough
          spec={activeWalkthrough}
          onClose={() => setWalkthroughState(false)}
          onBackToGraph={() => {
            setWalkthroughState(false);
            onBackToGraph();
          }}
        />
      )}
    </div>
  );
}
