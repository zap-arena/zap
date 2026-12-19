export type ArchViewKey =
  | "root"
  | "clients-deep"
  | "lb-deep"
  | "apigw-deep"
  | "mfe-deep"
  | "backend-deep"
  | "async-deep"
  | "queue-deep"
  | "cache-deep"
  | "db-deep"
  | "payment-deep"
  | "obs-deep"
  | "driver-deep"
  | (string & {});

export type ArchGlyphKind =
  | "phone"
  | "lb"
  | "gw"
  | "ui"
  | "hex"
  | "pipe"
  | "db"
  | "pay"
  | "eye"
  | "check";

export type ArchNodeVariant =
  | "user-app"
  | "vbar"
  | "mfe-grid"
  | "backend-grid"
  | "queue-grid"
  | "cache-dual"
  | "db-bar"
  | "payment-bar"
  | "obs-strip"
  | "driver-portal"
  | "ride-confirmed"
  | "detail-card";

export interface ArchTierZone {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  color: string;
}

export interface ArchNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  variant: ArchNodeVariant;
  label: string;
  sublabel: string;
  color: string;
  glyph: ArchGlyphKind;
  childView?: ArchViewKey;
  tiles?: string[];
  info: string;
  specs: string[];
}

export interface ArchConnector {
  points: [number, number][];
  dashed?: boolean;
  color?: string;
}

export interface ArchFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  stroke: string;
  dashed?: boolean;
  title?: string;
  titleX?: number;
  titleY?: number;
  pillTitle?: boolean;
}

export interface ArchView {
  key: ArchViewKey;
  shortLabel: string;
  title: string;
  viewBox?: string;
  frame: ArchFrame;
  tiers?: ArchTierZone[];
  extraLines?: { x1: number; y1: number; x2: number; y2: number }[];
  connectors: ArchConnector[];
  nodes: ArchNode[];
}

export type UberFlowId = "none" | "book" | "gps" | "obs";

export const UBER_FLOWS: Record<
  UberFlowId,
  { label: string; steps: { nodeId: string; note: string }[] }
> = {
  none: { label: "Explore Mode", steps: [] },
  book: {
    label: "Flow: User Books Cab -> Driver -> Confirmed",
    steps: [
      {
        nodeId: "user-app",
        note: "1. Single user opens Uber App (User Profile) and requests an UberX.",
      },
      {
        nodeId: "lb",
        note: "2. Load Balancer (L4 ECMP + L7 TLS 1.3) routes request via Least Connections.",
      },
      {
        nodeId: "apigw",
        note: "3. API Gateway verifies JWT, enforces Redis Lua rate limit, opens trace.",
      },
      {
        nodeId: "react-mfe",
        note: "4. React Micro Frontend (Booking & Map shells) dispatches ride payload.",
      },
      {
        nodeId: "backend",
        note: "5. Backend Microservices query H3 kRing(1) and pick nearest driver.",
      },
      {
        nodeId: "kafka-rmq",
        note: "6. Event flows into Kafka / RabbitMQ for async dispatch & telemetry.",
      },
      {
        nodeId: "queue-strat",
        note: "7. Queue Strategy routes driver offer, caches state, and triggers billing.",
      },
      {
        nodeId: "cache",
        note: "8. Cache (Redis H3 + Postgres SQL) updates driver status -> OFFERED.",
      },
      {
        nodeId: "database",
        note: "9. Database commits canonical Trip row via PgBouncer + WAL.",
      },
      {
        nodeId: "payment-gw",
        note: "10. Payment Gateway pre-authorizes fare with atomic Idempotency-Key.",
      },
      {
        nodeId: "driver-portal",
        note: "11. Cab booking arrives at Driver Profile & App -> Driver taps Accept.",
      },
      {
        nodeId: "ride-confirmed",
        note: "12. Confirmation pushes to Rider Device: RIDE CONFIRMED + Live ETA.",
      },
    ],
  },
  gps: {
    label: "Flow: 4s Driver GPS Stream (250K/s)",
    steps: [
      {
        nodeId: "driver-portal",
        note: "1. Active drivers emit 150B GPS pings every 4 seconds over WSS/QUIC.",
      },
      {
        nodeId: "lb",
        note: "2. Load Balancer spreads 250K/s connections across Location pods.",
      },
      {
        nodeId: "backend",
        note: "3. Location Service snaps noisy GPS to roads (HMM) & encodes H3 Res-9.",
      },
      {
        nodeId: "cache",
        note: "4. Redis H3 Geo Cache updates live driver cell with 30s TTL.",
      },
      {
        nodeId: "kafka-rmq",
        note: "5. Kafka driver.gps stream feeds Surge Pricing & ScyllaDB archive.",
      },
      {
        nodeId: "database",
        note: "6. ScyllaDB LSM-Tree appends historical breadcrumbs sequentially.",
      },
    ],
  },
  obs: {
    label: "Flow: Full-Stack Observability",
    steps: [
      {
        nodeId: "apigw",
        note: "1. API Gateway injects OTel traceparent header on ingress.",
      },
      {
        nodeId: "backend",
        note: "2. Microservices emit latency histograms, structured JSON logs & spans.",
      },
      {
        nodeId: "kafka-rmq",
        note: "3. Trace context propagates across Kafka & RabbitMQ message headers.",
      },
      {
        nodeId: "observability",
        note: "4. Dynatrace, Prometheus, Grafana & Jaeger correlate SLO burn rates.",
      },
    ],
  },
};

export const UBER_ARCH_VIEWS: Record<ArchViewKey, ArchView> = {
  root: {
    key: "root",
    shortLabel: "User Portal HLD",
    title:
      "User Portal · Complete Uber Architecture & Driver Confirmation Flow",
    viewBox: "0 0 1440 820",
    frame: {
      x: 24,
      y: 26,
      w: 1090,
      h: 765,
      rx: 8,
      stroke: "var(--arch-line)",
      title: "User Portal (Uber Core)",
      titleX: 565,
      titleY: 26,
      pillTitle: true,
    },
    extraLines: [{ x1: 50, y1: 615, x2: 1085, y2: 615 }],
    connectors: [
      {
        points: [
          [122, 335],
          [148, 335],
        ],
      },
      {
        points: [
          [122, 385],
          [148, 385],
        ],
      },
      {
        points: [
          [122, 435],
          [148, 435],
        ],
      },
      {
        points: [
          [190, 385],
          [220, 385],
        ],
      },
      {
        points: [
          [262, 385],
          [292, 385],
        ],
      },
      {
        points: [
          [478, 385],
          [508, 385],
        ],
      },
      {
        points: [
          [680, 385],
          [708, 385],
        ],
      },
      {
        points: [
          [762, 385],
          [792, 385],
        ],
      },
      // Queue Strategy UP -> Cache -> LEFT -> Database
      {
        points: [
          [935, 325],
          [935, 225],
        ],
      },
      {
        points: [
          [800, 180],
          [670, 180],
        ],
      },
      // Queue Strategy DOWN & LEFT -> Payment Gateway
      {
        points: [
          [1000, 445],
          [1000, 560],
          [580, 560],
        ],
      },
      {
        points: [
          [385, 455],
          [385, 525],
        ],
      },
      // Out to Driver Profile & Rider Confirmation Device
      {
        points: [
          [680, 348],
          [1148, 348],
          [1148, 220],
        ],
      },
      {
        points: [
          [1055, 385],
          [1170, 385],
          [1170, 335],
        ],
      },
      {
        points: [
          [1275, 335],
          [1275, 455],
        ],
      },
    ],
    nodes: [
      {
        id: "user-app",
        x: 42,
        y: 310,
        w: 80,
        h: 155,
        variant: "user-app",
        label: "Uber App / Web App",
        sublabel: "User Profile",
        color: "#147eba",
        glyph: "phone",
        childView: "clients-deep",
        info: "Single user opens Uber App / Web Application (User Profile) and books a cab.",
        specs: [
          "User Profile + Auth Session",
          "Sends HTTPS / WSS ride request",
          "Receives final Ride Confirmed update",
        ],
      },
      {
        id: "lb",
        x: 148,
        y: 295,
        w: 42,
        h: 185,
        variant: "vbar",
        label: "Load Balancer",
        sublabel: "L4/L7",
        color: "#ec7211",
        glyph: "lb",
        childView: "lb-deep",
        info: "Vertical Load Balancer bar distributing incoming user and driver connections cleanly.",
        specs: [
          "L4 ECMP + L7 Envoy TLS 1.3",
          "Least Connections + SIGTERM Drain",
        ],
      },
      {
        id: "apigw",
        x: 220,
        y: 295,
        w: 42,
        h: 185,
        variant: "vbar",
        label: "API Gateway",
        sublabel: "Auth & Limits",
        color: "#d91b5c",
        glyph: "gw",
        childView: "apigw-deep",
        info: "API Gateway bar enforcing JWT Auth, Redis Lua Rate Limiting, Circuit Breakers & Gateway Schedulers.",
        specs: [
          "JWT RS256 + PKCE verification",
          "Redis Lua Token Bucket + Circuit Breaker",
        ],
      },
      {
        id: "react-mfe",
        x: 292,
        y: 310,
        w: 186,
        h: 145,
        variant: "mfe-grid",
        label: "React Micro Frontend",
        sublabel: "Map · Book · Fare · Track",
        color: "#147eba",
        glyph: "ui",
        childView: "mfe-deep",
        info: "React Micro Frontend shell composing independent UI modules (Map, Booking, Fare, Tracking, Wallet).",
        specs: [
          "Module Federation micro-apps",
          "WebSocket / SSE live ride state",
        ],
      },
      {
        id: "backend",
        x: 508,
        y: 310,
        w: 172,
        h: 145,
        variant: "backend-grid",
        label: "Backend Microservices",
        sublabel: "GPS · H3 · Surge · Trip",
        color: "#00a88f",
        glyph: "hex",
        childView: "backend-deep",
        info: "Core Backend Microservices: Location Ingestion, H3 Dispatch Matcher, Surge Pricing, Trip & Payment Core.",
        specs: [
          "Location (250K/s) + H3 kRing(1)",
          "Dispatch atomic 15s driver lease",
        ],
      },
      {
        id: "kafka-rmq",
        x: 708,
        y: 295,
        w: 54,
        h: 185,
        variant: "vbar",
        label: "Kafka / RabbitMQ",
        sublabel: "Brokers",
        color: "#ec7211",
        glyph: "pipe",
        childView: "async-deep",
        info: "Kafka retained event stream (driver.gps, trip.events) + RabbitMQ task queues for offers & notifications.",
        specs: [
          "Kafka: acks=all, Partitions + ISRs",
          "RabbitMQ: Manual ACK + DLX",
        ],
      },
      {
        id: "queue-strat",
        x: 792,
        y: 325,
        w: 263,
        h: 120,
        variant: "queue-grid",
        label: "Queue Strategy",
        sublabel: "PartLog · Priority · Jitter · DLQ",
        color: "#7b42bc",
        glyph: "pipe",
        childView: "queue-deep",
        info: "Queue Strategy governs partitioning, backpressure, full-jitter retries, Gateway Schedulers, and DLQ routing.",
        specs: [
          "Partitioning by city_id / trip_id",
          "Exponential Backoff + Full Jitter + DLQ",
        ],
      },
      {
        id: "cache",
        x: 800,
        y: 122,
        w: 265,
        h: 103,
        variant: "cache-dual",
        label: "Cache (Redis & Postgres SQL)",
        sublabel: "H3 RAM + SQL Cache",
        color: "#ec7211",
        glyph: "db",
        childView: "cache-deep",
        info: "Cache Layer holding Redis (30s live H3 driver locations & Lua leases) + PostgreSQL query/LSN cache.",
        specs: ["Redis H3 Geo + Singleflight", "Postgres LSN Read-Your-Writes"],
      },
      {
        id: "database",
        x: 300,
        y: 145,
        w: 370,
        h: 68,
        variant: "db-bar",
        label: "Database",
        sublabel: "PG Trips · PG Ledger · Scylla GPS · S3",
        color: "#00a88f",
        glyph: "db",
        childView: "db-deep",
        info: "Database Tier: PgBouncer + PostgreSQL Primary/Replicas (Trips & Ledger), ScyllaDB LSM, and S3.",
        specs: [
          "PgBouncer 10K->100 pool",
          "WAL B-Tree + Consistent Hash Shards",
        ],
      },
      {
        id: "payment-gw",
        x: 310,
        y: 525,
        w: 270,
        h: 64,
        variant: "payment-bar",
        label: "Payment Gateway",
        sublabel: "Idempotent Ledger · PSP · Outbox",
        color: "#5a9e2f",
        glyph: "pay",
        childView: "payment-deep",
        info: "Payment Gateway handles idempotent rider charges, Stripe/PSP webhooks, 64-shard fee ledger, and Outbox.",
        specs: ["Idempotency-Key lock", "Integer cents + Debezium Outbox"],
      },
      {
        id: "observability",
        x: 230,
        y: 635,
        w: 670,
        h: 135,
        variant: "obs-strip",
        label: "Observability Layer",
        sublabel: "Dynatrace · Prometheus · Grafana · Jaeger",
        color: "#147eba",
        glyph: "eye",
        childView: "obs-deep",
        info: "Observability Layer spanning the bottom: Dynatrace APM, Prometheus metrics, Grafana dashboards & Jaeger traces.",
        specs: [
          "OTel trace_id across HTTP + Kafka",
          "MWMBR 14.4x SLO Burn-Rate Alerts",
        ],
      },
      {
        id: "driver-portal",
        x: 1142,
        y: 120,
        w: 266,
        h: 215,
        variant: "driver-portal",
        label: "Driver Profile & App",
        sublabel: "AVAILABLE -> OFFERED -> BOOKED",
        color: "#00a88f",
        glyph: "phone",
        childView: "driver-deep",
        info: "Driver Profile & Driver Mobile App: receives the booked cab dispatch offer and accepts within 15s.",
        specs: [
          "Driver Profile + H3 Cell State",
          "15s Offer Window -> Driver Accepts",
        ],
      },
      {
        id: "ride-confirmed",
        x: 1142,
        y: 455,
        w: 266,
        h: 170,
        variant: "ride-confirmed",
        label: "Rider Confirmation Device",
        sublabel: "RIDE CONFIRMED · Cab in 3 mins",
        color: "#5a9e2f",
        glyph: "check",
        info: "Second Device / Confirmation Push: Once Driver accepts, Notification & WebSocket push 'Ride Confirmed' + ETA.",
        specs: [
          "WebSocket + APNs/FCM push",
          "Shows Driver Name, Plate & Live ETA",
        ],
      },
    ],
  },

  // COMPLETE MULTI-TIER RIDER / CUSTOMER PROFILE ARCHITECTURE
  "clients-deep": {
    key: "clients-deep",
    shortLabel: "USER PROFILE ARCH",
    title: "Inside: Uber App / Rider Profile · 12-Node Multi-Tier Architecture",
    viewBox: "0 0 1440 820",
    frame: {
      x: 24,
      y: 26,
      w: 1392,
      h: 765,
      rx: 8,
      stroke: "#147eba",
      title:
        "Customer Profile Portal (Client MFE -> BFF -> Rider Services -> Stores)",
      titleX: 720,
      titleY: 26,
      pillTitle: true,
    },
    tiers: [
      {
        x: 46,
        y: 58,
        w: 300,
        h: 710,
        title: "CLIENT SHELL & EDGE",
        color: "#147eba",
      },
      {
        x: 374,
        y: 58,
        w: 325,
        h: 710,
        title: "BFF & REALTIME PIPELINE",
        color: "#0ea5e9",
      },
      {
        x: 726,
        y: 58,
        w: 350,
        h: 710,
        title: "RIDER DOMAIN SERVICES",
        color: "#00a88f",
      },
      {
        x: 1102,
        y: 58,
        w: 294,
        h: 710,
        title: "CACHE, DB & PUSH",
        color: "#7b42bc",
      },
    ],
    connectors: [
      {
        points: [
          [322, 165],
          [395, 165],
        ],
      },
      {
        points: [
          [322, 345],
          [395, 345],
        ],
      },
      {
        points: [
          [322, 545],
          [395, 545],
        ],
      },
      {
        points: [
          [678, 165],
          [748, 165],
        ],
      },
      {
        points: [
          [678, 345],
          [748, 345],
        ],
      },
      {
        points: [
          [678, 345],
          [748, 545],
        ],
      },
      {
        points: [
          [1054, 165],
          [1124, 165],
        ],
      },
      {
        points: [
          [1054, 345],
          [1124, 345],
        ],
      },
      {
        points: [
          [1054, 545],
          [1124, 545],
        ],
      },
      {
        points: [
          [678, 665],
          [1124, 665],
        ],
        dashed: true,
        color: "#7b42bc",
      },
    ],
    nodes: [
      {
        id: "cp1",
        x: 64,
        y: 110,
        w: 258,
        h: 110,
        variant: "detail-card",
        label: "iOS / Android & Web Shell",
        sublabel: "React MFE + Mapbox Tiles",
        color: "#147eba",
        glyph: "phone",
        info: "Unified rider client composing Map, Fare, Booking and Tracking modules.",
        specs: ["Module Federation remotes", "Optimistic booking state"],
      },
      {
        id: "cp2",
        x: 64,
        y: 290,
        w: 258,
        h: 110,
        variant: "detail-card",
        label: "GeoDNS + Vector CDN",
        sublabel: "<15ms PoP Tile Delivery",
        color: "#00a88f",
        glyph: "ui",
        info: "Resolves riders to nearest Edge PoP for instant vector street tiles.",
        specs: ["HTTP/3 QUIC transport"],
      },
      {
        id: "cp3",
        x: 64,
        y: 490,
        w: 258,
        h: 110,
        variant: "detail-card",
        label: "Offline Queue & Push",
        sublabel: "IndexedDB + APNs / FCM",
        color: "#5a9e2f",
        glyph: "check",
        info: "Replays mutations safely across subway signal drops.",
        specs: ["Idempotent retry queue"],
      },
      {
        id: "cp4",
        x: 395,
        y: 110,
        w: 283,
        h: 110,
        variant: "detail-card",
        label: "Edge WAF + JWT Guard",
        sublabel: "Bot Defense + RS256",
        color: "#d91b5c",
        glyph: "gw",
        info: "Blocks automated scrapers and validates tokens at perimeter.",
        specs: ["Play Integrity checks"],
      },
      {
        id: "cp5",
        x: 395,
        y: 290,
        w: 283,
        h: 110,
        variant: "detail-card",
        label: "Rider GraphQL BFF",
        sublabel: "Screen Payload Aggregator",
        color: "#147eba",
        glyph: "ui",
        info: "Shapes lean payloads matching mobile viewport bandwidth.",
        specs: ["Single round-trip bootstrap"],
      },
      {
        id: "cp6",
        x: 395,
        y: 490,
        w: 283,
        h: 110,
        variant: "detail-card",
        label: "WSS / SSE Multiplexer",
        sublabel: "Live 4s Cab Tracking",
        color: "#00a88f",
        glyph: "pipe",
        info: "Streams driver movement & RIDE CONFIRMED updates live.",
        specs: ["Jittered 0-45s reconnect"],
      },
      {
        id: "cp7",
        x: 395,
        y: 625,
        w: 283,
        h: 95,
        variant: "detail-card",
        label: "Client RUM Telemetry",
        sublabel: "INP · Crashes · trace_id",
        color: "#7b42bc",
        glyph: "eye",
        info: "Ties real device frames to backend Jaeger traces.",
        specs: ["End-to-end traceparent"],
      },
      {
        id: "cp8",
        x: 748,
        y: 110,
        w: 306,
        h: 110,
        variant: "detail-card",
        label: "Identity & Saved Places",
        sublabel: "Profile · Loyalty · Home/Work",
        color: "#00a88f",
        glyph: "phone",
        info: "Manages authenticated user profile and saved addresses.",
        specs: ["Sub-10ms Redis backed"],
      },
      {
        id: "cp9",
        x: 748,
        y: 290,
        w: 306,
        h: 110,
        variant: "detail-card",
        label: "Fare Quote & ETA Matrix",
        sublabel: "Upfront Price + 5m Lock",
        color: "#ec7211",
        glyph: "hex",
        info: "Locks quoted fare for 5 minutes using live surge & traffic.",
        specs: ["ML gradient-boosted ETA"],
      },
      {
        id: "cp10",
        x: 748,
        y: 490,
        w: 306,
        h: 110,
        variant: "detail-card",
        label: "Active Booking & Wallet",
        sublabel: "Dispatch -> Split Fare -> Pay",
        color: "#5a9e2f",
        glyph: "pay",
        info: "Coordinates H3 matching, split fares & card pre-auth.",
        specs: ["Tokenized PCI vault"],
      },
      {
        id: "cp11",
        x: 1124,
        y: 110,
        w: 252,
        h: 110,
        variant: "detail-card",
        label: "Redis Quote Lock",
        sublabel: "300s Atomic Price TTL",
        color: "#c9252c",
        glyph: "db",
        info: "Prevents quote drift between pickup confirm and match.",
        specs: ["Sub-ms Lua CAS check"],
      },
      {
        id: "cp12",
        x: 1124,
        y: 290,
        w: 252,
        h: 110,
        variant: "detail-card",
        label: "Rider Postgres Replicas",
        sublabel: "LSN Read-Your-Writes",
        color: "#147eba",
        glyph: "db",
        info: "Guarantees freshly saved places appear immediately.",
        specs: ["Replication LSN gating"],
      },
      {
        id: "cp13",
        x: 1124,
        y: 490,
        w: 252,
        h: 110,
        variant: "detail-card",
        label: "Notify Fanout & S3",
        sublabel: "WSS -> APNs -> PDF Receipt",
        color: "#7b42bc",
        glyph: "check",
        info: "Pushes ride confirmations and archives PDF tax invoices.",
        specs: ["RabbitMQ manual ACK"],
      },
    ],
  },

  // INSIDE VIEW: LOAD BALANCER
  "lb-deep": {
    key: "lb-deep",
    shortLabel: "LOAD BALANCER",
    title:
      "Inside: Load Balancer Bar (BGP Anycast -> L4 ECMP -> L7 Envoy -> Drain)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#ec7211",
      title: "Inside Load Balancer Bar · Multi-Tier Ingress",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 260],
          [450, 260],
        ],
      },
      {
        points: [
          [740, 260],
          [850, 260],
        ],
      },
      {
        points: [
          [1130, 260],
          [1130, 490],
        ],
      },
      {
        points: [
          [740, 560],
          [850, 560],
        ],
      },
      {
        points: [
          [450, 560],
          [340, 560],
        ],
      },
    ],
    nodes: [
      {
        id: "lb1",
        x: 80,
        y: 195,
        w: 260,
        h: 130,
        variant: "detail-card",
        label: "BGP Anycast VIP",
        sublabel: "Global Edge Multi-PoP",
        color: "#ec7211",
        glyph: "lb",
        info: "Routes packets via shortest BGP path globally.",
        specs: ["Zero DNS propagation lag"],
      },
      {
        id: "lb2",
        x: 450,
        y: 195,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "L4 ECMP + DSR",
        sublabel: "Direct Server Return",
        color: "#147eba",
        glyph: "lb",
        info: "Stateless L4 packet hash spreading; egress bypasses LB.",
        specs: ["Handles millions SYN/s"],
      },
      {
        id: "lb3",
        x: 850,
        y: 195,
        w: 300,
        h: 130,
        variant: "detail-card",
        label: "L7 Envoy TLS Proxy",
        sublabel: "TLS 1.3 + EWMA Least Conn",
        color: "#00a88f",
        glyph: "gw",
        info: "Terminates TLS and avoids slow degraded pods.",
        specs: ["HTTP/2 & gRPC framing"],
      },
      {
        id: "lb4",
        x: 850,
        y: 495,
        w: 300,
        h: 130,
        variant: "detail-card",
        label: "Active Health Probes",
        sublabel: "Outlier Ejection Loop",
        color: "#d91b5c",
        glyph: "eye",
        info: "Auto-ejects unhealthy pods before p99 spikes.",
        specs: ["Passive 5xx circuit break"],
      },
      {
        id: "lb5",
        x: 450,
        y: 495,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "SIGTERM Graceful Drain",
        sublabel: "/healthz 503 + GOAWAY",
        color: "#5a9e2f",
        glyph: "check",
        info: "Zero dropped requests across rolling upgrades.",
        specs: ["10s endpoints buffer"],
      },
      {
        id: "lb6",
        x: 80,
        y: 495,
        w: 260,
        h: 130,
        variant: "detail-card",
        label: "Maglev Consistent Hash",
        sublabel: "Sticky WebSocket Stability",
        color: "#7b42bc",
        glyph: "hex",
        info: "Minimal socket reshuffle when proxies autoscale.",
        specs: ["<1% cache churn"],
      },
    ],
  },

  // INSIDE VIEW: API GATEWAY
  "apigw-deep": {
    key: "apigw-deep",
    shortLabel: "API GATEWAY",
    title:
      "Inside: API Gateway (JWT -> Rate Limit -> Circuit Breaker -> Timing Wheel)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#d91b5c",
      title: "Inside API Gateway Bar · Zero-Trust Policy & Timing Plane",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 260],
          [430, 260],
        ],
      },
      {
        points: [
          [710, 260],
          [800, 260],
        ],
      },
      {
        points: [
          [1080, 260],
          [1160, 260],
        ],
      },
      {
        points: [
          [570, 330],
          [570, 495],
        ],
      },
      {
        points: [
          [940, 330],
          [940, 495],
        ],
      },
    ],
    nodes: [
      {
        id: "gw1",
        x: 80,
        y: 195,
        w: 260,
        h: 130,
        variant: "detail-card",
        label: "1. JWT + PKCE Auth",
        sublabel: "JWKS Local Key Cache",
        color: "#7b42bc",
        glyph: "gw",
        info: "Verifies RS256 signatures in microseconds locally.",
        specs: ["Algorithm pinned (no none)"],
      },
      {
        id: "gw2",
        x: 430,
        y: 195,
        w: 280,
        h: 130,
        variant: "detail-card",
        label: "2. Redis Lua Limiter",
        sublabel: "Token Bucket + Hash Tag",
        color: "#c9252c",
        glyph: "pipe",
        info: "Atomic token bucket + local L1 429 burst cache.",
        specs: ["<2ms check latency"],
      },
      {
        id: "gw3",
        x: 800,
        y: 195,
        w: 280,
        h: 130,
        variant: "detail-card",
        label: "3. Circuit Breaker",
        sublabel: "Closed / Open / Half-Open",
        color: "#ec7211",
        glyph: "eye",
        info: "Trips open on >50% failure rate; probes at 30s.",
        specs: ["Bulkhead isolated pools"],
      },
      {
        id: "gw4",
        x: 1160,
        y: 195,
        w: 200,
        h: 130,
        variant: "detail-card",
        label: "4. Timing Wheel",
        sublabel: "O(1) 15s Offer Timer",
        color: "#00a88f",
        glyph: "check",
        info: "Triggers 15s driver timeouts without lock contention.",
        specs: ["100ms wheel resolution"],
      },
      {
        id: "gw5",
        x: 420,
        y: 495,
        w: 300,
        h: 130,
        variant: "detail-card",
        label: "Idempotency & Schema",
        sublabel: "Deduplicates POST Bookings",
        color: "#147eba",
        glyph: "pay",
        info: "Rejects malformed payloads and double taps safely.",
        specs: ["Strict Proto/JSON validate"],
      },
      {
        id: "gw6",
        x: 790,
        y: 495,
        w: 320,
        h: 130,
        variant: "detail-card",
        label: "OTel Trace Injector",
        sublabel: "W3C traceparent Context",
        color: "#5a9e2f",
        glyph: "eye",
        info: "Generates root span ID propagated through Kafka.",
        specs: ["Tail-sampled 100% 5xx"],
      },
    ],
  },

  // INSIDE VIEW: REACT MICRO FRONTEND
  "mfe-deep": {
    key: "mfe-deep",
    shortLabel: "REACT MFE",
    title: "Inside: React Micro Frontend Architecture",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#147eba",
      title: "Inside React Micro Frontend Shell · Fiber, Remotes & State",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [350, 260],
          [450, 260],
        ],
      },
      {
        points: [
          [740, 260],
          [840, 260],
        ],
      },
      {
        points: [
          [595, 330],
          [595, 495],
        ],
      },
      {
        points: [
          [990, 330],
          [990, 495],
        ],
      },
    ],
    nodes: [
      {
        id: "mf1",
        x: 80,
        y: 195,
        w: 270,
        h: 130,
        variant: "detail-card",
        label: "Host App Shell",
        sublabel: "Module Federation Router",
        color: "#147eba",
        glyph: "ui",
        info: "Coordinates shared auth, design tokens & root routing.",
        specs: ["Zero-rebuild remote deploys"],
      },
      {
        id: "mf2",
        x: 450,
        y: 195,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Remote Micro-Apps",
        sublabel: "Map · Book · Fare · Track · Pay",
        color: "#00a88f",
        glyph: "hex",
        info: "Independently owned feature bundles inside isolated Error Boundaries.",
        specs: ["Lazy chunk prefetching"],
      },
      {
        id: "mf3",
        x: 840,
        y: 195,
        w: 320,
        h: 130,
        variant: "detail-card",
        label: "React 19 Fiber + Hooks",
        sublabel: "Concurrent Transitions & RSC",
        color: "#7b42bc",
        glyph: "ui",
        info: "Keeps map zoom and input responsive under burst updates.",
        specs: ["Suspense streaming shells"],
      },
      {
        id: "mf4",
        x: 440,
        y: 495,
        w: 310,
        h: 130,
        variant: "detail-card",
        label: "Zustand + TanStack Query",
        sublabel: "Optimistic UI + WSS Sync",
        color: "#ec7211",
        glyph: "pipe",
        info: "Synchronizes live ride state seamlessly across remotes.",
        specs: ["Request deduplication"],
      },
      {
        id: "mf5",
        x: 830,
        y: 495,
        w: 330,
        h: 130,
        variant: "detail-card",
        label: "Mapbox Vector + Workers",
        sublabel: "60fps Polyline Render",
        color: "#5a9e2f",
        glyph: "check",
        info: "Decodes cab polylines off-thread in Web Workers.",
        specs: ["Sub-16ms frame budgets"],
      },
    ],
  },

  // INSIDE VIEW: BACKEND MICROSERVICES
  "backend-deep": {
    key: "backend-deep",
    shortLabel: "BACKEND MESH",
    title:
      "Inside: Backend Microservices (H3 Dispatch, Surge, Trip FSM & Admin Ops)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#00a88f",
      title: "Inside Backend Microservices Kubernetes Mesh",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 260],
          [430, 260],
        ],
      },
      {
        points: [
          [720, 260],
          [820, 260],
        ],
      },
      {
        points: [
          [1120, 260],
          [1120, 495],
        ],
      },
      {
        points: [
          [430, 560],
          [340, 560],
        ],
      },
      {
        points: [
          [820, 560],
          [720, 560],
        ],
      },
    ],
    nodes: [
      {
        id: "bm1",
        x: 70,
        y: 195,
        w: 270,
        h: 130,
        variant: "detail-card",
        label: "Location + HMM Snap",
        sublabel: "250K/s -> Kalman + H3 Res-9",
        color: "#00a88f",
        glyph: "hex",
        info: "Snaps GPS pings to exact roads without locks.",
        specs: ["Distinguishes flyovers from surface"],
      },
      {
        id: "bm2",
        x: 430,
        y: 195,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "H3 kRing Dispatch",
        sublabel: "Atomic 15s Driver Lease",
        color: "#147eba",
        glyph: "hex",
        info: "Queries 7 neighbor hex rings and locks top driver in Lua.",
        specs: ["AVAILABLE -> OFFERED"],
      },
      {
        id: "bm3",
        x: 820,
        y: 195,
        w: 330,
        h: 130,
        variant: "detail-card",
        label: "Surge & Trip State Core",
        sublabel: "3-5m Smooth · Monotonic FSM",
        color: "#ec7211",
        glyph: "ui",
        info: "Maintains canonical REQUESTED -> CONFIRMED state.",
        specs: ["Gaussian hex smoothing"],
      },
      {
        id: "bm4",
        x: 820,
        y: 495,
        w: 330,
        h: 130,
        variant: "detail-card",
        label: "Istio Mesh + KEDA Scale",
        sublabel: "mTLS + Kafka Lag Autoscale",
        color: "#d91b5c",
        glyph: "gw",
        info: "Zero-trust SPIFFE sidecars and backlog-driven scaling.",
        specs: ["gRPC Protobuf binary RPC"],
      },
      {
        id: "bm5",
        x: 430,
        y: 495,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Notification Orchestrator",
        sublabel: "WSS -> APNs/FCM -> SMS",
        color: "#7b42bc",
        glyph: "pipe",
        info: "Multi-channel fallback confirming booked rides.",
        specs: ["Guaranteed delivery ladder"],
      },
      {
        id: "bm6",
        x: 70,
        y: 495,
        w: 270,
        h: 130,
        variant: "detail-card",
        label: "Admin Ops & Fraud Svc",
        sublabel: "Geofences · Collusion · Refunds",
        color: "#5a9e2f",
        glyph: "check",
        info: "Empowers Trust & City Ops to override policies safely.",
        specs: ["WORM signed audit log"],
      },
    ],
  },

  // INSIDE VIEW: KAFKA / RABBITMQ
  "async-deep": {
    key: "async-deep",
    shortLabel: "KAFKA / RMQ",
    title: "Inside: Kafka Event Log vs RabbitMQ Task Queues",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#ec7211",
      title: "Inside Kafka Streams & RabbitMQ Task Exchanges",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [390, 265],
          [530, 265],
        ],
      },
      {
        points: [
          [830, 265],
          [970, 265],
        ],
      },
      {
        points: [
          [390, 520],
          [530, 520],
        ],
      },
      {
        points: [
          [830, 520],
          [970, 520],
        ],
      },
    ],
    nodes: [
      {
        id: "kt",
        x: 100,
        y: 205,
        w: 290,
        h: 120,
        variant: "detail-card",
        label: "Kafka Topics P0..P31",
        sublabel: "driver.gps · trip.events",
        color: "#ec7211",
        glyph: "pipe",
        info: "Split by city_id / trip_id for strict parallel ordering.",
        specs: ["7-day retained log"],
      },
      {
        id: "ki",
        x: 530,
        y: 205,
        w: 300,
        h: 120,
        variant: "detail-card",
        label: "Brokers & ISRs",
        sublabel: "acks=all · min.insync=2",
        color: "#147eba",
        glyph: "db",
        info: "Guarantees zero silent data loss on broker failover.",
        specs: ["Unclean election OFF"],
      },
      {
        id: "kc",
        x: 970,
        y: 205,
        w: 310,
        h: 120,
        variant: "detail-card",
        label: "Consumer Groups",
        sublabel: "Surge · Scylla · Fraud · Flink",
        color: "#00a88f",
        glyph: "hex",
        info: "Each group tracks offsets independently cleanly.",
        specs: ["CooperativeStickyAssignor"],
      },
      {
        id: "rx",
        x: 100,
        y: 460,
        w: 290,
        h: 120,
        variant: "detail-card",
        label: "RabbitMQ Exchange",
        sublabel: "offer.send · receipt.pdf",
        color: "#d91b5c",
        glyph: "gw",
        info: "Routes ephemeral push, webhook & receipt jobs.",
        specs: ["Manual ACK + Prefetch=20"],
      },
      {
        id: "rq",
        x: 530,
        y: 460,
        w: 300,
        h: 120,
        variant: "detail-card",
        label: "Worker Queues",
        sublabel: "Backpressure Prefetch=20",
        color: "#7b42bc",
        glyph: "ui",
        info: "Competing idempotent workers drain queued jobs safely.",
        specs: ["Bounded memory protection"],
      },
      {
        id: "rd",
        x: 970,
        y: 460,
        w: 310,
        h: 120,
        variant: "detail-card",
        label: "DLX & Retry Delays",
        sublabel: "Full Jitter + Quarantine",
        color: "#c9252c",
        glyph: "check",
        info: "Quarantines poison pills after 5 jittered retries.",
        specs: ["Zero partition stalls"],
      },
    ],
  },

  // INSIDE VIEW: QUEUE STRATEGY
  "queue-deep": {
    key: "queue-deep",
    shortLabel: "QUEUE STRATEGY",
    title: "Inside: Queue Strategy (Partitioning, Backpressure, Jitter & DLQ)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#7b42bc",
      title: "Inside Queue Strategy · Partitioning, Shedding & Resilience",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 270],
          [450, 270],
        ],
      },
      {
        points: [
          [740, 270],
          [850, 270],
        ],
      },
      {
        points: [
          [990, 340],
          [990, 480],
        ],
      },
      {
        points: [
          [850, 550],
          [740, 550],
        ],
      },
    ],
    nodes: [
      {
        id: "qs1",
        x: 80,
        y: 205,
        w: 260,
        h: 130,
        variant: "detail-card",
        label: "Partition & Salting",
        sublabel: "City / Trip Key Routing",
        color: "#7b42bc",
        glyph: "pipe",
        info: "Routes events by hash(key) with hot-key salting.",
        specs: ["Stops mega-city skew"],
      },
      {
        id: "qs2",
        x: 450,
        y: 205,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Priority Backpressure",
        sublabel: "CRITICAL > SHEDDABLE",
        color: "#147eba",
        glyph: "gw",
        info: "Sheds analytics before ride bookings under load.",
        specs: ["Credit-based flow control"],
      },
      {
        id: "qs3",
        x: 850,
        y: 205,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Full-Jitter Retries",
        sublabel: "Smears Thundering Herds",
        color: "#ec7211",
        glyph: "eye",
        info: "Exponential backoff + random Full Jitter.",
        specs: ["rand(0, min(cap, 2^k))"],
      },
      {
        id: "qs4",
        x: 850,
        y: 485,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "DLQ Quarantine",
        sublabel: "Zero Poison Loops",
        color: "#c9252c",
        glyph: "db",
        info: "Quarantines bad messages and alerts owners.",
        specs: ["Safe replay workflow"],
      },
      {
        id: "qs5",
        x: 450,
        y: 485,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Transactional Outbox",
        sublabel: "Debezium CDC Commit",
        color: "#5a9e2f",
        glyph: "check",
        info: "Eliminates dual-write anomalies between DB and Kafka.",
        specs: ["Atomically coupled writes"],
      },
    ],
  },

  // INSIDE VIEW: CACHE
  "cache-deep": {
    key: "cache-deep",
    shortLabel: "CACHE",
    title: "Inside: Cache Layer (Redis RAM + Postgres SQL Cache)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#ec7211",
      title: "Inside Cache Layer (Redis H3 RAM + Singleflight + Postgres SQL)",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [370, 270],
          [490, 270],
        ],
      },
      {
        points: [
          [800, 270],
          [920, 270],
        ],
      },
      {
        points: [
          [645, 340],
          [645, 495],
        ],
      },
    ],
    nodes: [
      {
        id: "r1",
        x: 90,
        y: 205,
        w: 280,
        h: 130,
        variant: "detail-card",
        label: "Redis H3 & Leases",
        sublabel: "30s TTL · Lua Atomic",
        color: "#c9252c",
        glyph: "db",
        info: "Expires offline drivers cleanly after 30s TTL.",
        specs: ["Sub-ms Lua CAS locks"],
      },
      {
        id: "r2",
        x: 490,
        y: 205,
        w: 310,
        h: 130,
        variant: "detail-card",
        label: "Stampede & Bloom Gate",
        sublabel: "Singleflight + Null Sentinel",
        color: "#ec7211",
        glyph: "eye",
        info: "Coalesces 10K concurrent misses into 1 DB query.",
        specs: ["Jittered expiry TTLs"],
      },
      {
        id: "r3",
        x: 920,
        y: 205,
        w: 310,
        h: 130,
        variant: "detail-card",
        label: "Postgres SQL Cache",
        sublabel: "LSN Causal Consistency",
        color: "#147eba",
        glyph: "db",
        info: "Ensures confirmed rides never appear stale on replicas.",
        specs: ["Update DB -> Delete Cache"],
      },
      {
        id: "r4",
        x: 460,
        y: 495,
        w: 370,
        h: 130,
        variant: "detail-card",
        label: "L1 Local Caffeine Heap Cache",
        sublabel: "Hot Configs & JWKS Zero-Network Hop",
        color: "#7b42bc",
        glyph: "ui",
        info: "Eliminates Redis round-trips for hot keys.",
        specs: ["TinyLFU eviction policy"],
      },
    ],
  },

  // INSIDE VIEW: DATABASE
  "db-deep": {
    key: "db-deep",
    shortLabel: "DATABASE",
    title:
      "Inside: Database Tier (PgBouncer, Postgres WAL/B-Tree, Scylla LSM & S3)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#00a88f",
      title:
        "Inside Database Connectivity · PgBouncer, Postgres, ScyllaDB & S3",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [380, 265],
          [520, 265],
        ],
      },
      {
        points: [
          [830, 265],
          [970, 265],
        ],
      },
      {
        points: [
          [380, 505],
          [520, 505],
        ],
      },
      {
        points: [
          [830, 505],
          [970, 505],
        ],
      },
    ],
    nodes: [
      {
        id: "pgb",
        x: 100,
        y: 205,
        w: 280,
        h: 120,
        variant: "detail-card",
        label: "PgBouncer Pool",
        sublabel: "10K Conns -> 100 Procs",
        color: "#147eba",
        glyph: "gw",
        info: "Transaction pooling prevents PG memory exhaustion.",
        specs: ["SET LOCAL transactions only"],
      },
      {
        id: "wal",
        x: 520,
        y: 205,
        w: 310,
        h: 120,
        variant: "detail-card",
        label: "Postgres WAL + B-Tree",
        sublabel: "ACID + MVCC Snapshots",
        color: "#00a88f",
        glyph: "db",
        info: "Flushes sequential WAL before updating 8 KB B-Tree pages.",
        specs: ["Expand-and-Contract DDL"],
      },
      {
        id: "rep",
        x: 970,
        y: 205,
        w: 300,
        h: 120,
        variant: "detail-card",
        label: "Primary + Replicas",
        sublabel: "LSN Read-Your-Writes",
        color: "#5a9e2f",
        glyph: "db",
        info: "Streams WAL replicas; LSN prevents stale reads.",
        specs: ["Sharded by city_id"],
      },
      {
        id: "ring",
        x: 100,
        y: 445,
        w: 280,
        h: 120,
        variant: "detail-card",
        label: "Scylla Hash Ring",
        sublabel: "100 Vnodes + Quorums",
        color: "#7b42bc",
        glyph: "hex",
        info: "Linear GPS storage scaling across hosts.",
        specs: ["W+R>N tunable quorums"],
      },
      {
        id: "lsm",
        x: 520,
        y: 445,
        w: 310,
        h: 120,
        variant: "detail-card",
        label: "LSM MemTable -> SST",
        sublabel: "Sequential Write Engine",
        color: "#ec7211",
        glyph: "pipe",
        info: "Buffers 250K/s GPS writes in RAM then flushes SSTables.",
        specs: ["Bloom filters + TWCS"],
      },
      {
        id: "s3",
        x: 970,
        y: 445,
        w: 300,
        h: 120,
        variant: "detail-card",
        label: "S3 Data Lake",
        sublabel: "VPC Endpoint ($0/GB)",
        color: "#5a9e2f",
        glyph: "db",
        info: "Stores Parquet trip logs & ML ETA datasets cheaply.",
        specs: ["11 nines durability"],
      },
    ],
  },

  // INSIDE VIEW: PAYMENT GATEWAY
  "payment-deep": {
    key: "payment-deep",
    shortLabel: "PAYMENT GW",
    title: "Inside: Payment Gateway (Idempotency -> 64-Shard Ledger -> Outbox)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#5a9e2f",
      title: "Inside Payment Gateway · Zero Double-Charge ACID Accounting",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [390, 265],
          [520, 265],
        ],
      },
      {
        points: [
          [840, 265],
          [970, 265],
        ],
      },
      {
        points: [
          [680, 330],
          [680, 480],
        ],
      },
    ],
    nodes: [
      {
        id: "pid",
        x: 100,
        y: 200,
        w: 290,
        h: 130,
        variant: "detail-card",
        label: "Idempotency Lock",
        sublabel: "Zero Double-Charge",
        color: "#147eba",
        glyph: "pay",
        info: "Guarantees mobile network retries never charge twice.",
        specs: ["IN_PROGRESS -> 409 / Replay"],
      },
      {
        id: "plg",
        x: 520,
        y: 200,
        w: 320,
        h: 130,
        variant: "detail-card",
        label: "64-Shard Ledger",
        sublabel: "19,200 TPS ACID Cents",
        color: "#5a9e2f",
        glyph: "db",
        info: "Shards platform_fee 64 ways to eliminate lock waits.",
        specs: ["Sorted FOR UPDATE locks"],
      },
      {
        id: "pob",
        x: 970,
        y: 200,
        w: 300,
        h: 130,
        variant: "detail-card",
        label: "PSP Stripe / Adyen",
        sublabel: "3DS + Webhook Verify",
        color: "#ec7211",
        glyph: "pay",
        info: "Multi-provider card/UPI processor with HMAC verification.",
        specs: ["Smart failover routing"],
      },
      {
        id: "pcdc",
        x: 410,
        y: 480,
        w: 540,
        h: 135,
        variant: "detail-card",
        label: "Outbox + Debezium CDC + Nightly Recon",
        sublabel: "PG Commit -> Kafka trip.paid · Bank Audit",
        color: "#7b42bc",
        glyph: "pipe",
        info: "Eliminates dual-write anomalies and reconciles daily.",
        specs: ["Zero phantom receipts"],
      },
    ],
  },

  // INSIDE VIEW: OBSERVABILITY LAYER
  "obs-deep": {
    key: "obs-deep",
    shortLabel: "OBSERVABILITY",
    title:
      "Inside: Observability Layer (Dynatrace, Prometheus, Grafana & Jaeger)",
    viewBox: "0 0 1440 820",
    frame: {
      x: 40,
      y: 60,
      w: 1360,
      h: 700,
      rx: 8,
      stroke: "#7b42bc",
      dashed: true,
      title: "Inside Observability Layer · Telemetry & Burn-Rate Rollbacks",
      titleX: 720,
      titleY: 60,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [370, 275],
          [500, 275],
        ],
      },
      {
        points: [
          [800, 275],
          [930, 275],
        ],
      },
      {
        points: [
          [650, 345],
          [650, 470],
        ],
      },
    ],
    nodes: [
      {
        id: "od",
        x: 100,
        y: 210,
        w: 270,
        h: 130,
        variant: "detail-card",
        label: "Dynatrace APM",
        sublabel: "Smartscape + Davis AI",
        color: "#147eba",
        glyph: "eye",
        info: "Auto-maps topology and detects GC freezes / slow SQL.",
        specs: ["Automated root cause"],
      },
      {
        id: "op",
        x: 500,
        y: 210,
        w: 300,
        h: 130,
        variant: "detail-card",
        label: "Prometheus + Grafana",
        sublabel: "4 Golden Signals & SLOs",
        color: "#ec7211",
        glyph: "ui",
        info: "Visualizes city SLOs, p99 latency & Kafka lag.",
        specs: ["Native histogram metrics"],
      },
      {
        id: "oj",
        x: 930,
        y: 210,
        w: 310,
        h: 130,
        variant: "detail-card",
        label: "Jaeger Tracing",
        sublabel: "End-to-End Flamegraphs",
        color: "#00a88f",
        glyph: "gw",
        info: "Traces bookings across Gateway -> Dispatch -> Kafka -> DB.",
        specs: ["Tail-sampled 100% 5xx"],
      },
      {
        id: "oa",
        x: 350,
        y: 470,
        w: 600,
        h: 120,
        variant: "detail-card",
        label: "MWMBR Burn-Rate Alerting & Canary Rollback",
        sublabel: "14.4x SLO Burn (1h + 5m) -> ArgoCD Rollback",
        color: "#c9252c",
        glyph: "check",
        info: "Pages strictly on user error-budget burn (zero CPU noise).",
        specs: ["99.9% SLO = 43.2 min/mo budget"],
      },
    ],
  },

  // COMPLETE MULTI-TIER DRIVER PROFILE & MOBILE ARCHITECTURE
  "driver-deep": {
    key: "driver-deep",
    shortLabel: "DRIVER PROFILE",
    title:
      "Inside: Driver Profile & Mobile App · 12-Node Multi-Tier Architecture",
    viewBox: "0 0 1440 820",
    frame: {
      x: 24,
      y: 26,
      w: 1392,
      h: 765,
      rx: 8,
      stroke: "#00a88f",
      title:
        "Driver Profile & Mobile Platform (GPS Daemon -> H3 Pipeline -> Offers -> Cashout)",
      titleX: 720,
      titleY: 26,
      pillTitle: true,
    },
    tiers: [
      {
        x: 46,
        y: 58,
        w: 280,
        h: 710,
        title: "DRIVER DEVICE & EDGE",
        color: "#00a88f",
      },
      {
        x: 354,
        y: 58,
        w: 540,
        h: 350,
        title: "REALTIME GPS & OFFER PIPELINE",
        color: "#147eba",
      },
      {
        x: 354,
        y: 430,
        w: 540,
        h: 338,
        title: "COMPLIANCE, EARNINGS & ANTI-SPOOF",
        color: "#7b42bc",
      },
      {
        x: 922,
        y: 58,
        w: 472,
        h: 710,
        title: "STATE STORES, KAFKA & DISPATCH",
        color: "#16a34a",
      },
    ],
    connectors: [
      {
        points: [
          [306, 155],
          [374, 155],
        ],
      },
      {
        points: [
          [306, 330],
          [374, 330],
        ],
      },
      {
        points: [
          [306, 520],
          [374, 520],
        ],
      },
      {
        points: [
          [614, 155],
          [648, 155],
        ],
      },
      {
        points: [
          [876, 155],
          [944, 155],
        ],
      },
      {
        points: [
          [876, 330],
          [944, 330],
        ],
      },
      {
        points: [
          [876, 520],
          [944, 520],
        ],
      },
      {
        points: [
          [876, 680],
          [944, 680],
        ],
      },
    ],
    nodes: [
      {
        id: "dp1",
        x: 64,
        y: 105,
        w: 242,
        h: 100,
        variant: "detail-card",
        label: "Driver Mobile + Nav",
        sublabel: "1-Tap 15s Accept UI",
        color: "#00a88f",
        glyph: "phone",
        info: "High-contrast driver console with turn-by-turn nav.",
        specs: ["Offline tap recovery"],
      },
      {
        id: "dp2",
        x: 64,
        y: 275,
        w: 242,
        h: 110,
        variant: "detail-card",
        label: "Battery GPS Daemon",
        sublabel: "4s Active / 30s Idle",
        color: "#0d9488",
        glyph: "hex",
        info: "Adaptively batches coordinates saving 35% battery.",
        specs: ["Local ring buffer"],
      },
      {
        id: "dp3",
        x: 64,
        y: 465,
        w: 242,
        h: 110,
        variant: "detail-card",
        label: "MQTT / QUIC Edge",
        sublabel: "Zero-Handshake Roaming",
        color: "#ec7211",
        glyph: "pipe",
        info: "Survives 4G-to-5G cell switches cleanly.",
        specs: ["Twilio VoIP call mask"],
      },
      {
        id: "dp4",
        x: 374,
        y: 105,
        w: 240,
        h: 100,
        variant: "detail-card",
        label: "Location Ingest (250K/s)",
        sublabel: "Kalman + HMM Snap",
        color: "#147eba",
        glyph: "hex",
        info: "Snaps GPS pings onto exact city road links.",
        specs: ["Detects flyovers cleanly"],
      },
      {
        id: "dp5",
        x: 648,
        y: 105,
        w: 228,
        h: 100,
        variant: "detail-card",
        label: "H3 Res-9 Encoder",
        sublabel: "Bitwise uint64 Index",
        color: "#0284c7",
        glyph: "hex",
        info: "Maps lat/lng into uniform hexagonal buckets.",
        specs: ["Microsecond neighbors"],
      },
      {
        id: "dp6",
        x: 374,
        y: 275,
        w: 240,
        h: 110,
        variant: "detail-card",
        label: "Driver State FSM",
        sublabel: "AVAILABLE -> BOOKED",
        color: "#00a88f",
        glyph: "check",
        info: "Strict single-ride mutual exclusion state.",
        specs: ["Prevents double bookings"],
      },
      {
        id: "dp7",
        x: 648,
        y: 275,
        w: 228,
        h: 110,
        variant: "detail-card",
        label: "15s Offer Wheel",
        sublabel: "Auto-Reassign Timer",
        color: "#d91b5c",
        glyph: "gw",
        info: "Reassigns offer automatically on 15s expiry.",
        specs: ["O(1) 100ms wheel"],
      },
      {
        id: "dp8",
        x: 374,
        y: 465,
        w: 240,
        h: 110,
        variant: "detail-card",
        label: "KYC & Vehicle Docs",
        sublabel: "OCR + Compliance Gate",
        color: "#7b42bc",
        glyph: "gw",
        info: "Verifies active driver license & insurance.",
        specs: ["Automatic expiry gate"],
      },
      {
        id: "dp9",
        x: 648,
        y: 465,
        w: 228,
        h: 110,
        variant: "detail-card",
        label: "Quest & Instant Cash",
        sublabel: "Streaks + Stripe Payout",
        color: "#5a9e2f",
        glyph: "pay",
        info: "Real-time bonus quests + instant bank payout.",
        specs: ["Double-entry cashout"],
      },
      {
        id: "dp10",
        x: 374,
        y: 625,
        w: 502,
        h: 105,
        variant: "detail-card",
        label: "GPS-Spoof & Fraud Shield",
        sublabel: "Velocity Check + Mock-GPS Ban",
        color: "#c9252c",
        glyph: "eye",
        info: "Flags impossible jumps & rooted mock-GPS emulators.",
        specs: ["Protects surge fairness"],
      },
      {
        id: "dp11",
        x: 944,
        y: 105,
        w: 428,
        h: 110,
        variant: "detail-card",
        label: "Redis H3 + Lua Lock",
        sublabel: "Sub-ms Atomic Driver Lease",
        color: "#c9252c",
        glyph: "db",
        info: "Guarantees only one rider locks a cab at once.",
        specs: ["30s coordinate TTL"],
      },
      {
        id: "dp12",
        x: 944,
        y: 275,
        w: 428,
        h: 110,
        variant: "detail-card",
        label: "Kafka driver.gps Stream",
        sublabel: "Feeds Surge & Rider WSS",
        color: "#ec7211",
        glyph: "pipe",
        info: "Streams live GPS positions city-wide cleanly.",
        specs: ["Partitioned by city_id"],
      },
      {
        id: "dp13",
        x: 944,
        y: 465,
        w: 428,
        h: 110,
        variant: "detail-card",
        label: "ScyllaDB LSM Telemetry",
        sublabel: "TWCS Breadcrumb Archive",
        color: "#16a34a",
        glyph: "db",
        info: "Appends billions of driver trails sequentially.",
        specs: ["Zero compaction storms"],
      },
      {
        id: "dp14",
        x: 944,
        y: 625,
        w: 428,
        h: 105,
        variant: "detail-card",
        label: "Driver PG + OTel Alerts",
        sublabel: "Canonical Profile + City SLIs",
        color: "#7b42bc",
        glyph: "eye",
        info: "Canonical payout ledger + city dispatch probes.",
        specs: ["W3C trace correlation"],
      },
    ],
  },
};
