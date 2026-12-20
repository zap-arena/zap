import type { ArchitectureDecisionConfig } from "@/lib/architectureSynthesizer";

export type NodeCategory =
  | "client"
  | "edge"
  | "service"
  | "data"
  | "stream"
  | "external"
  | "ml"
  | "ops";

export type EdgeKind = "sync" | "async" | "push" | "data";

export type SymbolIconId =
  | "phone"
  | "car"
  | "globe"
  | "cloud"
  | "split"
  | "antenna"
  | "key"
  | "gate"
  | "bell"
  | "bank"
  | "trend"
  | "flag"
  | "link"
  | "pin"
  | "card"
  | "db"
  | "map"
  | "hex"
  | "bolt"
  | "log"
  | "book"
  | "ringdb"
  | "waves"
  | "layers"
  | "eye"
  | "brain";

export interface WalkthroughNodeDef {
  id: string;
  x: number;
  y: number;
  label: string;
  sublabel: string;
  category: NodeCategory;
  icon: SymbolIconId;
  desc: string;
}

export interface WalkthroughZoneDef {
  x: number;
  w: number;
  title: string;
}

export interface WalkthroughStepDef {
  kicker: string;
  title: string;
  shortTitle: string;
  paragraphs: string[];
  bullets?: { label?: string; text: string; nodeIds?: string[] }[];
  orderedBullets?: { title?: string; text: string; nodeIds?: string[] }[];
  requirements?: { functional: string[]; nonFunctional: string[] };
  calc?: { label: string; text: string; highlight: string };
  callout?: { label: string; text: string };
  widget?: "h3-hex" | "state-machine";
  stateMachineStates?: string[];
  tradeoffs?: { concern: string; choice: string; why: string }[];
  stageNodes: string[];
  stageFlows: string[];
  stageFocus?: string[];
  allMode?: "future" | "past" | "active";
  regionOverlay?: boolean;
}

export interface DeepWalkthroughSpec {
  id: string;
  eyebrow: string;
  heroTitle: string;
  heroAccent: string;
  heroLead: string;
  stats: { value: string; label: string }[];
  footerNote: string;
  nodes: Record<string, WalkthroughNodeDef>;
  edges: [string, string, EdgeKind][];
  zones: WalkthroughZoneDef[];
  steps: WalkthroughStepDef[];
}

export const WALKTHROUGH_CATEGORY_LABELS: Record<NodeCategory, string> = {
  client: "Client app",
  edge: "Edge & gateway",
  service: "Domain service",
  data: "Data store",
  stream: "Streaming",
  external: "External third party",
  ml: "Machine learning",
  ops: "Operations",
};

const UBER_EDGES: [string, string, EdgeKind][] = [
  ["rider", "dns", "sync"],
  ["rider", "cdn", "sync"],
  ["rider", "lb", "sync"],
  ["driver", "lb", "sync"],
  ["rider", "wsgw", "push"],
  ["driver", "wsgw", "push"],
  ["lb", "apigw", "sync"],
  ["apigw", "auth", "sync"],
  ["apigw", "trip", "sync"],
  ["wsgw", "location", "sync"],
  ["location", "geo", "data"],
  ["location", "redis", "data"],
  ["location", "kafka", "async"],
  ["trip", "pricing", "sync"],
  ["pricing", "maps", "sync"],
  ["pricing", "redis", "data"],
  ["trip", "dispatch", "sync"],
  ["dispatch", "geo", "data"],
  ["dispatch", "maps", "sync"],
  ["dispatch", "wsgw", "push"],
  ["trip", "tripdb", "data"],
  ["trip", "kafka", "async"],
  ["kafka", "flink", "async"],
  ["flink", "redis", "data"],
  ["flink", "cassandra", "data"],
  ["kafka", "payment", "async"],
  ["payment", "psp", "sync"],
  ["payment", "ledger", "data"],
  ["payment", "notify", "async"],
  ["notify", "wsgw", "push"],
  ["kafka", "lake", "async"],
  ["lake", "ml", "data"],
  ["ml", "maps", "sync"],
];

const UBER_ALL_FLOWS = UBER_EDGES.map((e) => `${e[0]}>${e[1]}`).concat([
  "wsgw>rider",
  "wsgw>driver",
  "redis>pricing",
]);

export const UBER_DEEP_WALKTHROUGH: DeepWalkthroughSpec = {
  id: "uber",
  eyebrow: "System Design · Scroll-driven walkthrough",
  heroTitle: "How a ride-hailing app works,",
  heroAccent: "Uber-style architecture",
  heroLead:
    "Follow one ride from tap to receipt. As you scroll or step forward, the architecture builds itself, requests flow along the wires, and each component zooms into focus.",
  stats: [
    { value: "26", label: "components" },
    { value: "15", label: "guided steps" },
    { value: "4", label: "flow types" },
    { value: "~250K/s", label: "GPS writes (est.)" },
  ],
  footerNote:
    "Educational interactive walkthrough showing Uber's multi-region ride-hailing architecture end to end.",
  zones: [
    { x: 22, w: 116, title: "CLIENTS" },
    { x: 168, w: 315, title: "EDGE & GATEWAYS" },
    { x: 500, w: 160, title: "DOMAIN SERVICES" },
    { x: 678, w: 184, title: "REAL-TIME DATA" },
    { x: 878, w: 312, title: "STORAGE · ANALYTICS · ML" },
  ],
  nodes: {
    rider: {
      id: "rider",
      x: 80,
      y: 230,
      label: "Rider App",
      sublabel: "iOS · Android · Web",
      category: "client",
      icon: "phone",
      desc: "Rider client: request rides, see upfront prices and the car moving live.",
    },
    driver: {
      id: "driver",
      x: 80,
      y: 500,
      label: "Driver App",
      sublabel: "GPS every ~4 s",
      category: "client",
      icon: "car",
      desc: "Driver client: streams GPS like a sensor and receives trip offers.",
    },
    dns: {
      id: "dns",
      x: 245,
      y: 90,
      label: "DNS / GeoDNS",
      sublabel: "nearest region",
      category: "edge",
      icon: "globe",
      desc: "Resolves the API host to the nearest healthy region (latency / geo routing).",
    },
    cdn: {
      id: "cdn",
      x: 245,
      y: 205,
      label: "CDN",
      sublabel: "tiles · assets",
      category: "edge",
      icon: "cloud",
      desc: "Caches map tiles, images and static assets at edge locations.",
    },
    lb: {
      id: "lb",
      x: 245,
      y: 330,
      label: "Load Balancer",
      sublabel: "L4 / L7",
      category: "edge",
      icon: "split",
      desc: "Spreads traffic across gateway instances; TLS termination and health checks.",
    },
    wsgw: {
      id: "wsgw",
      x: 245,
      y: 500,
      label: "Real-time Gateway",
      sublabel: "WebSocket · push",
      category: "edge",
      icon: "antenna",
      desc: "Holds millions of persistent connections; pushes offers and live updates.",
    },
    auth: {
      id: "auth",
      x: 405,
      y: 190,
      label: "Auth Service",
      sublabel: "OAuth 2.0 · JWT",
      category: "edge",
      icon: "key",
      desc: "Issues and validates tokens; sessions and device identity.",
    },
    apigw: {
      id: "apigw",
      x: 405,
      y: 330,
      label: "API Gateway",
      sublabel: "auth · limit · route",
      category: "edge",
      icon: "gate",
      desc: "Single entry point: authentication, rate limiting, routing, protocol translation.",
    },
    notify: {
      id: "notify",
      x: 405,
      y: 570,
      label: "Notifications",
      sublabel: "APNs · FCM · SMS",
      category: "edge",
      icon: "bell",
      desc: "Sends push, SMS and email, including when the app is in the background.",
    },
    psp: {
      id: "psp",
      x: 405,
      y: 690,
      label: "Payment Provider",
      sublabel: "external PSP",
      category: "external",
      icon: "bank",
      desc: "Third-party payment processor: authorize, capture, refund.",
    },
    pricing: {
      id: "pricing",
      x: 580,
      y: 110,
      label: "Pricing & Surge",
      sublabel: "fare × multiplier",
      category: "service",
      icon: "trend",
      desc: "Upfront fare = route cost × surge multiplier; signed quotes with a TTL.",
    },
    trip: {
      id: "trip",
      x: 580,
      y: 225,
      label: "Trip Service",
      sublabel: "trip state machine",
      category: "service",
      icon: "flag",
      desc: "Owns the trip lifecycle state machine and emits trip events.",
    },
    dispatch: {
      id: "dispatch",
      x: 580,
      y: 345,
      label: "Dispatch / Matching",
      sublabel: "supply ↔ demand",
      category: "service",
      icon: "link",
      desc: "Finds and ranks nearby drivers by ETA, sends offers, prevents double-booking.",
    },
    location: {
      id: "location",
      x: 580,
      y: 465,
      label: "Location Service",
      sublabel: "ingest driver GPS",
      category: "service",
      icon: "pin",
      desc: "Ingests high-volume GPS updates into the hot store, geo index and Kafka.",
    },
    payment: {
      id: "payment",
      x: 580,
      y: 590,
      label: "Payment Service",
      sublabel: "idempotent charges",
      category: "service",
      icon: "card",
      desc: "Idempotent charging, retries and refunds; orchestrates calls to the PSP.",
    },
    tripdb: {
      id: "tripdb",
      x: 770,
      y: 95,
      label: "Trip Store",
      sublabel: "Schemaless · MySQL",
      category: "data",
      icon: "db",
      desc: "Durable trip records in a sharded, append-only MySQL-based store.",
    },
    maps: {
      id: "maps",
      x: 770,
      y: 215,
      label: "Maps & ETA",
      sublabel: "routing · traffic",
      category: "service",
      icon: "map",
      desc: "Road-graph routing, traffic-aware ETAs, map matching.",
    },
    geo: {
      id: "geo",
      x: 770,
      y: 335,
      label: "Geo Index",
      sublabel: "H3 hexagon cells",
      category: "data",
      icon: "hex",
      desc: "Driver positions grouped into H3 hexagon cells for fast nearby search.",
    },
    redis: {
      id: "redis",
      x: 770,
      y: 455,
      label: "Redis",
      sublabel: "hot state · surge",
      category: "data",
      icon: "bolt",
      desc: "In-memory hot state: latest driver location, surge multipliers, sessions.",
    },
    kafka: {
      id: "kafka",
      x: 770,
      y: 575,
      label: "Kafka",
      sublabel: "event backbone",
      category: "stream",
      icon: "log",
      desc: "Durable, partitioned event log connecting producers and consumers.",
    },
    ledger: {
      id: "ledger",
      x: 770,
      y: 695,
      label: "Ledger",
      sublabel: "double-entry",
      category: "data",
      icon: "book",
      desc: "Double-entry accounting records; the source of truth for money movement.",
    },
    cassandra: {
      id: "cassandra",
      x: 955,
      y: 130,
      label: "Cassandra",
      sublabel: "location history",
      category: "data",
      icon: "ringdb",
      desc: "Wide-column store with very high write throughput, used for location history.",
    },
    flink: {
      id: "flink",
      x: 955,
      y: 330,
      label: "Stream Processing",
      sublabel: "Flink · windows",
      category: "stream",
      icon: "waves",
      desc: "Windowed real-time aggregation: supply/demand per cell, ML features.",
    },
    lake: {
      id: "lake",
      x: 955,
      y: 560,
      label: "Data Lake",
      sublabel: "HDFS · Hive · Spark",
      category: "data",
      icon: "layers",
      desc: "Historical data for analytics and model training (incl. Apache Hudi).",
    },
    obs: {
      id: "obs",
      x: 1120,
      y: 95,
      label: "Observability",
      sublabel: "M3 · Jaeger · logs",
      category: "ops",
      icon: "eye",
      desc: "Metrics, logs and distributed traces across thousands of services.",
    },
    ml: {
      id: "ml",
      x: 1120,
      y: 215,
      label: "ML Platform",
      sublabel: "ETA · surge · fraud",
      category: "ml",
      icon: "brain",
      desc: "Trains and serves ETA, surge, fraud and matching models.",
    },
  },
  edges: UBER_EDGES,
  steps: [
    {
      kicker: "00 · The brief",
      title: "Design a ride-hailing platform",
      shortTitle: "Overview",
      paragraphs: [
        "A rider taps a button and a car arrives in minutes. Behind that tap is a real-time marketplace matching millions of moving drivers with riders, pricing every trip and settling money globally 24×7.",
      ],
      requirements: {
        functional: [
          "Request a ride with an upfront price",
          "See nearby cars and live driver location",
          "Match rider and driver in seconds",
          "Pay automatically and get a receipt",
        ],
        nonFunctional: [
          "Low latency: a match in seconds",
          "High availability, multi-region, 24×7",
          "Very write-heavy location stream",
          "Strong consistency for trips & money",
        ],
      },
      calc: {
        label: "Back-of-the-envelope (illustrative)",
        text: "1M online drivers × 1 GPS update every 4 s ≈ ",
        highlight: "250,000 writes/s",
      },
      stageNodes: [],
      stageFlows: [],
      allMode: "future",
    },
    {
      kicker: "01 · Clients",
      title: "Two apps, one marketplace",
      shortTitle: "Clients",
      paragraphs: [
        "The Rider App and Driver App are thin clients. The server owns pricing, matching and trip state; the apps display it cleanly.",
      ],
      bullets: [
        {
          nodeIds: ["driver"],
          text: "Driver app acts as a sensor: streams compact Protobuf GPS every ~4 s with jittered retries and idempotency keys.",
        },
        {
          nodeIds: ["rider"],
          text: "Rider app handles bursty reads, map panning, and upfront quote booking.",
        },
        {
          text: "Server-driven UI & feature flags let backend teams adjust trip flows without app store waits.",
        },
      ],
      callout: {
        label: "Interview tip",
        text: "Separate the two clients early because their traffic profiles differ: riders issue bursty reads, drivers emit constant writes.",
      },
      stageNodes: ["rider", "driver"],
      stageFlows: [],
      stageFocus: ["rider", "driver", "dns", "wsgw"],
    },
    {
      kicker: "02 · Edge",
      title: "Reaching the nearest region",
      shortTitle: "Edge: DNS, CDN, LB",
      paragraphs: [
        "DNS / GeoDNS resolves requests to the nearest healthy region. The CDN absorbs static map tiles and assets before traffic hits Load Balancers.",
      ],
      bullets: [
        {
          nodeIds: ["dns"],
          text: "Latency/geo routing + health checks automate multi-region failover.",
        },
        {
          nodeIds: ["cdn"],
          text: "Edge cache keys and signed URLs keep map assets fast without waking core microservices.",
        },
        {
          nodeIds: ["lb"],
          text: "L4/L7 Load Balancers terminate TLS, maintain HTTP/2 keep-alive, and drain rolling pods cleanly.",
        },
      ],
      stageNodes: ["dns", "cdn", "lb"],
      stageFlows: ["rider>dns", "rider>cdn", "rider>lb", "driver>lb"],
      stageFocus: ["rider", "driver", "dns", "cdn", "lb"],
    },
    {
      kicker: "03 · Gateway",
      title: "One front door for every API call",
      shortTitle: "API Gateway & Auth",
      paragraphs: [
        "Traffic flows through API Gateway, which validates tokens via Auth Service (OAuth 2.0 / stateless JWT), enforces token-bucket limits, and routes calls downstream.",
      ],
      bullets: [
        {
          nodeIds: ["auth"],
          text: "JWT verification with zero central DB hops per request.",
        },
        {
          nodeIds: ["apigw"],
          text: "Injects traceparent headers and translates external JSON/HTTP into internal gRPC/Thrift.",
        },
      ],
      callout: {
        label: "Design decision",
        text: "Keep domain business logic out of the API Gateway — it routes and guards requests cleanly.",
      },
      stageNodes: ["apigw", "auth"],
      stageFlows: ["rider>lb", "driver>lb", "lb>apigw", "apigw>auth"],
      stageFocus: ["rider", "lb", "apigw", "auth", "driver"],
    },
    {
      kicker: "04 · Real-time",
      title: "Always-on connections",
      shortTitle: "Real-time Gateway",
      paragraphs: [
        "Instead of draining batteries with constant polling, Real-time Gateway maintains long-lived bi-directional WebSocket/HTTP2 streams (like Uber RAMEN) to push dispatch offers and ETAs instantly.",
      ],
      bullets: [
        {
          nodeIds: ["wsgw", "redis"],
          text: "Stores active socket mapping `user_id → gateway_node` in Redis with heartbeats & sequence ACKs.",
        },
        {
          text: "Falls back gracefully to APNs / FCM when an app goes to background.",
        },
      ],
      stageNodes: ["wsgw"],
      stageFlows: ["driver>wsgw", "wsgw>driver", "wsgw>rider", "rider>wsgw"],
      stageFocus: ["rider", "driver", "wsgw", "lb"],
    },
    {
      kicker: "05 · Ingestion",
      title: "The location firehose",
      shortTitle: "Location ingestion",
      paragraphs: [
        "Driver GPS hits Location Service at ~250,000 writes/s. To stay fast, it performs three cheap operations and returns:",
      ],
      orderedBullets: [
        {
          nodeIds: ["redis"],
          text: "Overwrites latest driver coords in Redis with short TTL so offline drivers expire automatically.",
        },
        {
          nodeIds: ["geo"],
          text: "Updates the driver's bucket inside Geo Index.",
        },
        {
          nodeIds: ["kafka"],
          text: "Publishes the immutable event to Kafka partitioned by `driver_id`.",
        },
      ],
      callout: {
        label: "Write-heavy rule",
        text: "Keep only latest state in memory; stream full history asynchronously through Kafka.",
      },
      stageNodes: ["location", "redis", "kafka", "geo"],
      stageFlows: [
        "driver>wsgw",
        "wsgw>location",
        "location>redis",
        "location>geo",
        "location>kafka",
      ],
      stageFocus: ["driver", "wsgw", "location", "redis", "kafka", "geo"],
    },
    {
      kicker: "06 · Geospatial",
      title: "Hexagons, not latitude scans",
      shortTitle: "Geo index with H3",
      paragraphs: [
        "Geo Index partitions Earth into H3 hexagonal cells. Every hexagon neighbor sits at equal center-to-center distance — ideal for circular pickup searches.",
      ],
      widget: "h3-hex",
      bullets: [
        {
          nodeIds: ["geo"],
          text: "Reads pickup H3 cell + 1-ring around it (`kRing(1)`) instead of slow SQL lat/lon range scans.",
        },
        {
          text: "Sharded across Ringpop / consistent-hashed cells by metro region.",
        },
      ],
      stageNodes: ["geo"],
      stageFlows: ["location>geo"],
      stageFocus: ["location", "geo", "dispatch", "redis"],
    },
    {
      kicker: "07 · Request",
      title: "Tap: request a ride",
      shortTitle: "Ride request & price",
      paragraphs: [
        "Trip Service registers a `REQUESTED` trip atomically with an idempotency key. Pricing & Surge fetches road distance from Maps & ETA and live multiplier from Redis.",
      ],
      bullets: [
        {
          nodeIds: ["pricing", "maps"],
          text: "Returns a cryptographically signed upfront price quote valid for several minutes.",
        },
      ],
      stageNodes: ["trip", "pricing", "maps"],
      stageFlows: [
        "rider>lb",
        "lb>apigw",
        "apigw>trip",
        "trip>pricing",
        "pricing>maps",
        "redis>pricing",
      ],
      stageFocus: ["rider", "lb", "apigw", "trip", "pricing", "maps", "redis"],
    },
    {
      kicker: "08 · Surge",
      title: "Prices that react within seconds",
      shortTitle: "Surge pricing",
      paragraphs: [
        "Flink Stream Processing joins driver supply and ride demand from Kafka across sliding event-time windows per H3 hexagon, updating Redis multipliers live.",
      ],
      bullets: [
        {
          nodeIds: ["flink", "kafka", "redis"],
          text: "Smoothing across adjacent hexagons prevents jagged cliff-edge price jumps.",
        },
      ],
      stageNodes: ["flink", "kafka", "redis", "pricing"],
      stageFlows: [
        "location>kafka",
        "trip>kafka",
        "kafka>flink",
        "flink>redis",
        "redis>pricing",
      ],
      stageFocus: ["pricing", "trip", "location", "kafka", "flink", "redis"],
    },
    {
      kicker: "09 · Dispatch",
      title: "Matching rider and driver",
      shortTitle: "Dispatch & matching",
      paragraphs: [
        "Dispatch / Matching orchestrates candidate pickup, ETA ranking, and atomic offer push:",
      ],
      orderedBullets: [
        {
          title: "Candidates",
          nodeIds: ["geo"],
          text: "Query Geo Index H3 rings around pickup.",
        },
        { title: "Filter", text: "Vehicle tier, rating, constraints." },
        {
          title: "Rank",
          nodeIds: ["maps"],
          text: "Sort by true road ETA rather than straight-line radius.",
        },
        {
          title: "Offer",
          nodeIds: ["wsgw"],
          text: "Push offer with ~15s wheel countdown and CAS `AVAILABLE -> OFFERED -> BOOKED` lock.",
        },
      ],
      stageNodes: ["dispatch"],
      stageFlows: [
        "trip>dispatch",
        "dispatch>geo",
        "dispatch>maps",
        "dispatch>wsgw",
        "wsgw>driver",
      ],
      stageFocus: ["driver", "wsgw", "trip", "dispatch", "geo", "maps"],
    },
    {
      kicker: "10 · On trip",
      title: "A state machine on wheels",
      shortTitle: "Trip in progress",
      paragraphs: [
        "Trip Service advances the canonical trip state machine, persisting each transition to Trip Store (Schemaless / sharded Postgres) and emitting Kafka events while pushing driver telemetry straight to the Rider App.",
      ],
      widget: "state-machine",
      stateMachineStates: [
        "REQUESTED",
        "MATCHED",
        "ARRIVING",
        "ON_TRIP",
        "COMPLETED",
        "PAID",
      ],
      stageNodes: ["trip", "tripdb"],
      stageFlows: [
        "trip>tripdb",
        "trip>kafka",
        "driver>wsgw",
        "wsgw>location",
        "location>wsgw",
        "wsgw>rider",
      ],
      stageFocus: [
        "rider",
        "driver",
        "wsgw",
        "location",
        "trip",
        "tripdb",
        "kafka",
      ],
    },
    {
      kicker: "11 · Payment",
      title: "Moving money safely",
      shortTitle: "Payment & receipt",
      paragraphs: [
        "`TRIP_COMPLETED` triggers asynchronous Payment Service execution backed by durable workflows (Cadence), Idempotency-Key locks, external PSP calls, and double-entry Ledger persistence.",
      ],
      callout: {
        label: "Exactly-once in practice",
        text: "At-least-once Kafka delivery paired with idempotent consumer keys guarantees zero double charges.",
      },
      stageNodes: ["payment", "psp", "ledger", "notify"],
      stageFlows: [
        "trip>kafka",
        "kafka>payment",
        "payment>psp",
        "payment>ledger",
        "payment>notify",
        "notify>wsgw",
        "wsgw>rider",
      ],
      stageFocus: [
        "rider",
        "wsgw",
        "notify",
        "psp",
        "payment",
        "ledger",
        "kafka",
        "trip",
      ],
    },
    {
      kicker: "12 · Data & ML",
      title: "Learning from every trip",
      shortTitle: "Data platform & ML",
      paragraphs: [
        "Kafka feeds Flink into Cassandra for dense time-series history and lands incremental Apache Hudi datasets in the Data Lake so the ML Platform trains sharper ETA, surge, and fraud models.",
      ],
      stageNodes: ["cassandra", "lake", "ml", "flink"],
      stageFlows: [
        "kafka>flink",
        "flink>cassandra",
        "kafka>lake",
        "lake>ml",
        "ml>maps",
      ],
      stageFocus: ["maps", "kafka", "flink", "cassandra", "lake", "ml"],
    },
    {
      kicker: "13 · Reliability",
      title: "Built to fail gracefully",
      shortTitle: "Reliability & ops",
      paragraphs: [
        "Active-active multi-region clusters, DNS regional failover, circuit breakers, load shedding, and M3/Jaeger observability let the platform survive entire datacenter outages cleanly.",
      ],
      stageNodes: ["obs"],
      stageFlows: [],
      allMode: "past",
      regionOverlay: true,
    },
    {
      kicker: "14 · Recap",
      title: "The whole ride, end to end",
      shortTitle: "The whole system",
      paragraphs: [
        "Every layer isolates a distinct trade-off between consistency, latency, and throughput:",
      ],
      tradeoffs: [
        {
          concern: "Trip & payment",
          choice: "Strong consistency, idempotency",
          why: "Assignments & money cannot diverge",
        },
        {
          concern: "Driver location",
          choice: "Latest state in Redis, eventual",
          why: "250K writes/s; 4s staleness is fine",
        },
        {
          concern: "Surge pricing",
          choice: "Flink window + Redis cache",
          why: "Sub-ms reads, smooth regional shifts",
        },
        {
          concern: "App ↔ server",
          choice: "Persistent WebSocket push",
          why: "Zero battery-draining REST polling",
        },
      ],
      stageNodes: [],
      stageFlows: UBER_ALL_FLOWS,
      allMode: "active",
    },
  ],
};

export const NETFLIX_DEEP_WALKTHROUGH: DeepWalkthroughSpec = {
  id: "netflix",
  eyebrow: "System Design · Scroll-driven walkthrough",
  heroTitle: "How global video streaming scales,",
  heroAccent: "Netflix OpenConnect Architecture",
  heroLead:
    "Follow both planes of Netflix: how studios turn 8K masters into pre-warmed ISP caches, and how pressing Play bypasses core servers to stream 4K HDR directly.",
  stats: [
    { value: "17", label: "components" },
    { value: "10", label: "guided steps" },
    { value: "15K+", label: "ISP OpenConnect OCAs" },
    { value: "2 Planes", label: "Control vs Data" },
  ],
  footerNote:
    "Educational walkthrough covering Netflix's AWS Control Plane and ISP-embedded OpenConnect Data Plane.",
  zones: [
    { x: 22, w: 116, title: "CLIENTS" },
    { x: 168, w: 300, title: "CONTROL EDGE" },
    { x: 486, w: 200, title: "MICROSERVICES" },
    { x: 704, w: 200, title: "DATA & TELEMETRY" },
    { x: 922, w: 268, title: "INGEST & ISP EDGE" },
  ],
  nodes: {
    tv: {
      id: "tv",
      x: 80,
      y: 250,
      label: "TV / Mobile Player",
      sublabel: "Gibbon · React · ABR",
      category: "client",
      icon: "phone",
      desc: "Adaptive bitrate video player adjusting 480p <-> 4K HDR smoothly on buffer health.",
    },
    dns: {
      id: "dns",
      x: 235,
      y: 130,
      label: "Route53 Anycast",
      sublabel: "GeoDNS · 3 AWS Regions",
      category: "edge",
      icon: "globe",
      desc: "Routes control traffic to the nearest healthy multi-AZ AWS region.",
    },
    zuul: {
      id: "zuul",
      x: 235,
      y: 280,
      label: "Zuul 2 Gateway",
      sublabel: "Netty non-blocking edge",
      category: "edge",
      icon: "gate",
      desc: "Handles subscriber auth, geo-licensing filters, adaptive concurrency & chaos injection.",
    },
    playapi: {
      id: "playapi",
      x: 395,
      y: 210,
      label: "PlayAPI",
      sublabel: "playback orchestration",
      category: "service",
      icon: "flag",
      desc: "Validates entitlement, active screens limit, and coordinates manifest assembly.",
    },
    steering: {
      id: "steering",
      x: 395,
      y: 375,
      label: "Steering Service",
      sublabel: "3 nearest OCA IPs",
      category: "service",
      icon: "split",
      desc: "Scores BGP AS-path and live OCA health to pick the 3 best ISP servers.",
    },
    drm: {
      id: "drm",
      x: 585,
      y: 155,
      label: "DRM License Server",
      sublabel: "Widevine · FairPlay",
      category: "external",
      icon: "key",
      desc: "Issues short-lived hardware decryption keys per playback session.",
    },
    reco: {
      id: "reco",
      x: 585,
      y: 315,
      label: "Personalization ML",
      sublabel: "bandits · rows · artwork",
      category: "ml",
      icon: "brain",
      desc: "Re-ranks homepage rows and artwork thumbnails in <50ms per profile.",
    },
    billing: {
      id: "billing",
      x: 585,
      y: 480,
      label: "Billing & Auth",
      sublabel: "plans · outbox ledger",
      category: "service",
      icon: "card",
      desc: "Manages recurring subscriptions, trials, and entitlement flags.",
    },
    evcache: {
      id: "evcache",
      x: 800,
      y: 155,
      label: "EVCache",
      sublabel: "sub-ms Memcached",
      category: "data",
      icon: "bolt",
      desc: "Multi-AZ replicated in-memory cache holding homepage recs and metadata.",
    },
    cassandra: {
      id: "cassandra",
      x: 800,
      y: 315,
      label: "Cassandra",
      sublabel: "viewing history · bookmarks",
      category: "data",
      icon: "ringdb",
      desc: "Stores billions of Continue Watching timestamps across global rings.",
    },
    kafka: {
      id: "kafka",
      x: 800,
      y: 480,
      label: "Kafka Chukwa",
      sublabel: "trillion daily events",
      category: "stream",
      icon: "log",
      desc: "Ingests play/pause/buffer QoE beacons into Flink & Apache Iceberg.",
    },
    studio: {
      id: "studio",
      x: 1055,
      y: 130,
      label: "Studio 8K Vault",
      sublabel: "S3 Mezzanine IMF",
      category: "data",
      icon: "layers",
      desc: "Ingests uncompressed studio masters with parallel multipart checks.",
    },
    cosmos: {
      id: "cosmos",
      x: 1055,
      y: 265,
      label: "Cosmos ABR Farm",
      sublabel: "shot-parallel AV1/HEVC",
      category: "service",
      icon: "waves",
      desc: "Slices titles into 3-sec shots to encode 100+ per-title VMAF bitrate ladders.",
    },
    oca: {
      id: "oca",
      x: 1055,
      y: 440,
      label: "OpenConnect OCA",
      sublabel: "ISP-embedded NVMe edge",
      category: "edge",
      icon: "cloud",
      desc: "Custom SSD appliances inside ISPs streaming 95%+ traffic straight to TVs.",
    },
    atlas: {
      id: "atlas",
      x: 1055,
      y: 615,
      label: "Atlas & Chaos SRE",
      sublabel: "Spinnaker · FIT · M3",
      category: "ops",
      icon: "eye",
      desc: "Tracks QoE metrics, runs automated canary rollouts & injects Chaos Monkey faults.",
    },
  },
  edges: [
    ["tv", "dns", "sync"],
    ["tv", "zuul", "sync"],
    ["zuul", "playapi", "sync"],
    ["zuul", "reco", "sync"],
    ["playapi", "steering", "sync"],
    ["playapi", "drm", "sync"],
    ["reco", "evcache", "data"],
    ["reco", "cassandra", "data"],
    ["playapi", "cassandra", "data"],
    ["billing", "kafka", "async"],
    ["tv", "kafka", "async"],
    ["studio", "cosmos", "async"],
    ["cosmos", "oca", "data"],
    ["steering", "oca", "push"],
    ["oca", "tv", "push"],
  ],
  steps: [
    {
      kicker: "00 · Dual-Plane Brief",
      title: "Separate Control Plane from Heavy Video Bytes",
      shortTitle: "Dual-Plane Brief",
      paragraphs: [
        "Sending 4K HDR video streams across AWS cloud egress would bankrupt bandwidth budgets and congest backbone links. Netflix solves this by keeping personalization and auth in AWS while moving 95%+ of video bytes into ISP-local OpenConnect appliances.",
      ],
      requirements: {
        functional: [
          "Press Play and start 4K HDR stream under 500ms",
          "Sync Continue Watching across all devices",
          "Personalize rows & artwork in real time",
        ],
        nonFunctional: [
          "Zero backend servers inside the video byte stream path",
          "Resilient to single AWS region failure",
          "40% lower bitrate via per-title shot encoding",
        ],
      },
      stageNodes: [],
      stageFlows: [],
      allMode: "future",
    },
    {
      kicker: "01 · Offline Studio Pipeline",
      title: "8K Masters -> Shot-Parallel Cosmos ABR",
      shortTitle: "Cosmos Encoding",
      paragraphs: [
        "Before any user clicks Play, raw studio IMF files hit S3 and run through the Cosmos distributed encoding farm.",
      ],
      bullets: [
        {
          nodeIds: ["studio", "cosmos"],
          text: "Splits film into 3-second shots and encodes AV1 / H.265 / Dolby profiles concurrently.",
        },
        {
          nodeIds: ["oca"],
          text: "Pre-warms top catalog files onto OpenConnect SSDs inside ISP datacenters overnight.",
        },
      ],
      stageNodes: ["studio", "cosmos", "oca"],
      stageFlows: ["studio>cosmos", "cosmos>oca"],
      stageFocus: ["studio", "cosmos", "oca"],
    },
    {
      kicker: "02 · Edge & Zuul 2",
      title: "Route53 Anycast + Non-Blocking Zuul 2",
      shortTitle: "Edge & Zuul 2",
      paragraphs: [
        "Smart TV and mobile apps connect through Route53 GeoDNS into Netty-based Zuul 2 edge gateways for auth, geo-rights, and adaptive concurrency limiting.",
      ],
      stageNodes: ["tv", "dns", "zuul"],
      stageFlows: ["tv>dns", "tv>zuul"],
      stageFocus: ["tv", "dns", "zuul"],
    },
    {
      kicker: "03 · Personalization & EVCache",
      title: "Sub-ms Row & Artwork Ranking",
      shortTitle: "Personalization ML",
      paragraphs: [
        "Personalization ML pulls pre-warmed candidates from EVCache and watch history from Cassandra to rank homepage carousels cleanly.",
      ],
      stageNodes: ["reco", "evcache", "cassandra"],
      stageFlows: ["zuul>reco", "reco>evcache", "reco>cassandra"],
      stageFocus: ["zuul", "reco", "evcache", "cassandra"],
    },
    {
      kicker: "04 · Steering & DRM",
      title: "PlayAPI + Optimal OpenConnect IP Picker",
      shortTitle: "Steering & DRM",
      paragraphs: [
        "When the viewer presses Play, PlayAPI verifies billing entitlement, obtains decryption keys from DRM License Server, and Steering returns URLs for the 3 nearest OpenConnect servers.",
      ],
      stageNodes: ["playapi", "drm", "steering", "oca"],
      stageFlows: [
        "zuul>playapi",
        "playapi>drm",
        "playapi>steering",
        "steering>oca",
      ],
      stageFocus: ["zuul", "playapi", "drm", "steering", "oca"],
    },
    {
      kicker: "05 · Zero-Backend 4K Stream",
      title: "Direct ISP OpenConnect -> TV ABR Loop",
      shortTitle: "4K Direct Stream",
      paragraphs: [
        "Control hops finish before frame 1. The player fetches encrypted MPEG-DASH segments straight from the OpenConnect appliance inside the subscriber's ISP.",
      ],
      widget: "state-machine",
      stateMachineStates: [
        "INIT_AUTH",
        "STEERING_3_OCA",
        "DRM_KEY",
        "ABR_BUFFER_480P",
        "LOCK_4K_HDR",
        "PREFETCH_NEXT",
      ],
      stageNodes: ["oca", "tv"],
      stageFlows: ["oca>tv"],
      stageFocus: ["oca", "tv", "steering"],
    },
    {
      kicker: "06 · Telemetry & Chaos SRE",
      title: "Kafka Chukwa + Chaos Monkey + Atlas",
      shortTitle: "Telemetry & Chaos",
      paragraphs: [
        "Playback QoE beacons stream through Kafka Chukwa into Cassandra/Iceberg while Chaos Monkey continuously verifies multi-region active-active resilience.",
      ],
      stageNodes: ["kafka", "atlas"],
      stageFlows: ["tv>kafka", "billing>kafka"],
      allMode: "past",
      regionOverlay: true,
    },
    {
      kicker: "07 · Recap",
      title: "Netflix End-to-End Architecture",
      shortTitle: "Full Platform",
      paragraphs: ["Full two-plane streaming trade-offs:"],
      tradeoffs: [
        {
          concern: "Video bytes",
          choice: "OpenConnect NVMe inside ISPs",
          why: "Cuts backbone transit cost & keeps 4K under 15ms RTT",
        },
        {
          concern: "Homepage recs",
          choice: "EVCache replicated in-memory",
          why: "Tolerates stale rows rather than stalling startup",
        },
        {
          concern: "Encoding",
          choice: "Shot-parallel Cosmos VMAF",
          why: "Shrinks bitrate 40% per title without visible blur",
        },
      ],
      stageNodes: [],
      stageFlows: [
        "tv>dns",
        "tv>zuul",
        "zuul>playapi",
        "playapi>steering",
        "playapi>drm",
        "studio>cosmos",
        "cosmos>oca",
        "oca>tv",
        "tv>kafka",
      ],
      allMode: "active",
    },
  ],
};

export const SPOTIFY_DEEP_WALKTHROUGH: DeepWalkthroughSpec = {
  id: "spotify",
  eyebrow: "System Design · Scroll-driven walkthrough",
  heroTitle: "How low-latency audio & Connect work,",
  heroAccent: "Spotify Audio Mesh",
  heroLead:
    "Explore how local disk chunk caches, binary Access Points, FAISS Vector RecSys, CRDT playlists, 30s Kafka royalty streams, and Spotify Connect fit together.",
  stats: [
    { value: "15", label: "components" },
    { value: "8", label: "guided steps" },
    { value: "30s Rule", label: "Royalty Stream Trigger" },
    { value: "<200ms", label: "TTFAB Target" },
  ],
  footerNote:
    "Educational walkthrough of Spotify's audio delivery, CRDT collaboration, Vector RecSys, and royalty settlement pipeline.",
  zones: [
    { x: 22, w: 120, title: "CLIENT & CONNECT" },
    { x: 170, w: 280, title: "AP & ENVOY EDGE" },
    { x: 472, w: 230, title: "AUDIO · CRDT · RECSYS" },
    { x: 724, w: 210, title: "STATE · KAFKA · OLAP" },
    { x: 956, w: 232, title: "INGEST & AUDIO CDN" },
  ],
  nodes: {
    app: {
      id: "app",
      x: 80,
      y: 230,
      label: "Spotify Client",
      sublabel: "Disk Cache + Player",
      category: "client",
      icon: "phone",
      desc: "Desktop/Mobile app maintaining encrypted local LRU chunk cache + gapless prebuffer.",
    },
    speaker: {
      id: "speaker",
      x: 80,
      y: 495,
      label: "Speaker / CarPlay",
      sublabel: "Spotify Connect FLAC",
      category: "client",
      icon: "car",
      desc: "Target hardware pulling lossless FLAC chunks directly from CDN while mobile controls remotely.",
    },
    ap: {
      id: "ap",
      x: 245,
      y: 225,
      label: "Access Point (AP)",
      sublabel: "persistent binary TCP",
      category: "edge",
      icon: "antenna",
      desc: "Multiplexes low-latency player state, key lookups & Connect triggers over binary socket.",
    },
    envoy: {
      id: "envoy",
      x: 245,
      y: 385,
      label: "Envoy Gateway",
      sublabel: "OAuth · Geo-rights",
      category: "edge",
      icon: "gate",
      desc: "Enforces territory catalog licenses and graceful load shedding.",
    },
    connect: {
      id: "connect",
      x: 245,
      y: 545,
      label: "Connect Dealer",
      sublabel: "WebSocket device lock",
      category: "service",
      icon: "link",
      desc: "Elects single active speaker using fencing tokens and syncs playback queue state.",
    },
    audiokey: {
      id: "audiokey",
      x: 585,
      y: 135,
      label: "AudioKey DRM",
      sublabel: "per-track AES-128",
      category: "service",
      icon: "key",
      desc: "Issues track decryption keys wrapped away from public CDN files.",
    },
    crdt: {
      id: "crdt",
      x: 585,
      y: 280,
      label: "Playlist CRDT & Search",
      sublabel: "Logoot merge · Elastic",
      category: "service",
      icon: "split",
      desc: "Conflict-free collaborative Jam queues + <25ms Elasticsearch typeahead.",
    },
    recsys: {
      id: "recsys",
      x: 585,
      y: 440,
      label: "FAISS Vector RecSys",
      sublabel: "Two-Tower · Discover",
      category: "ml",
      icon: "brain",
      desc: "Searches 100M+ 128-d track vectors blending audio spectrogram & playlist taste.",
    },
    adstitch: {
      id: "adstitch",
      x: 585,
      y: 590,
      label: "SSAI Ad Stitcher",
      sublabel: "-14 LUFS audio breaks",
      category: "service",
      icon: "trend",
      desc: "Splices loudness-matched audio ads seamlessly for free listeners.",
    },
    cassandra: {
      id: "cassandra",
      x: 825,
      y: 155,
      label: "Cassandra + Redis",
      sublabel: "4B+ playlists · cursor",
      category: "data",
      icon: "ringdb",
      desc: "Sharded playlist tables backed by Singleflight-guarded Redis/Memcached hot caches.",
    },
    kafka: {
      id: "kafka",
      x: 825,
      y: 345,
      label: "Kafka track.played",
      sublabel: "30s billable event",
      category: "stream",
      icon: "log",
      desc: "Deduplicates and partitions every qualified 30-second play event cleanly.",
    },
    pinot: {
      id: "pinot",
      x: 825,
      y: 545,
      label: "Pinot + Royalty Ledger",
      sublabel: "live OLAP · DDEX splits",
      category: "data",
      icon: "book",
      desc: "Real-time artist counters paired with ACID double-entry royalty settlement.",
    },
    ingest: {
      id: "ingest",
      x: 1070,
      y: 155,
      label: "AcoustID & Transcode",
      sublabel: "Ogg 320k · FLAC · -14 LUFS",
      category: "service",
      icon: "waves",
      desc: "Verifies copyright fingerprint, normalizes loudness, and slices encrypted 2s segments.",
    },
    cdn: {
      id: "cdn",
      x: 1070,
      y: 355,
      label: "Global Audio CDN",
      sublabel: "Fastly byte-range store",
      category: "edge",
      icon: "cloud",
      desc: "99.2% edge cache hit serving 2s audio chunks under 25ms TTFB.",
    },
    qoe: {
      id: "qoe",
      x: 1070,
      y: 560,
      label: "Audio QoE & Audit",
      sublabel: "TTFAB · Jaeger · parity",
      category: "ops",
      icon: "eye",
      desc: "Monitors cellular rebuffer % and verifies Kafka-to-Ledger royalty checksums nightly.",
    },
  },
  edges: [
    ["app", "ap", "push"],
    ["app", "envoy", "sync"],
    ["ap", "connect", "push"],
    ["connect", "speaker", "push"],
    ["envoy", "audiokey", "sync"],
    ["envoy", "crdt", "sync"],
    ["envoy", "recsys", "sync"],
    ["crdt", "cassandra", "data"],
    ["recsys", "cassandra", "data"],
    ["ingest", "cdn", "data"],
    ["cdn", "app", "push"],
    ["cdn", "speaker", "push"],
    ["app", "kafka", "async"],
    ["kafka", "pinot", "async"],
    ["adstitch", "cdn", "sync"],
  ],
  steps: [
    {
      kicker: "00 · Brief",
      title: "Instant Start (<200ms) & Zero Royalty Drift",
      shortTitle: "Spotify Brief",
      paragraphs: [
        "Every song must start in <200ms even on spotty cellular networks while accurately tracking every 30-second play for artist royalty settlements and live Spotify Connect speaker handoff.",
      ],
      stageNodes: [],
      stageFlows: [],
      allMode: "future",
    },
    {
      kicker: "01 · Creator Ingest",
      title: "AcoustID Fingerprint -> Multi-Codec Transcode",
      shortTitle: "Audio Ingest",
      paragraphs: [
        "Uploaded 24-bit masters undergo LSH spectral fingerprinting, -14 LUFS loudness leveling, and AES-128 encrypted 2-second slicing before Fastly CDN pre-warm.",
      ],
      stageNodes: ["ingest", "cdn"],
      stageFlows: ["ingest>cdn"],
      stageFocus: ["ingest", "cdn"],
    },
    {
      kicker: "02 · Instant Play",
      title: "Local Disk Cache + Binary AP + AudioKey",
      shortTitle: "Instant Audio Play",
      paragraphs: [
        "Client checks encrypted local LRU cache first; on miss, persistent binary Access Point & Envoy fetch the AES key while Fastly streams 2s range segments.",
      ],
      stageNodes: ["app", "ap", "envoy", "audiokey", "cdn"],
      stageFlows: ["app>ap", "app>envoy", "envoy>audiokey", "cdn>app"],
      stageFocus: ["app", "ap", "envoy", "audiokey", "cdn"],
    },
    {
      kicker: "03 · Collab & Vector RecSys",
      title: "CRDT Playlists & FAISS Vector Retrieval",
      shortTitle: "CRDT & RecSys",
      paragraphs: [
        "Shared Jam playlists converge conflict-free via Logoot CRDTs while FAISS HNSW narrows 100M tracks into your personalized Discover Weekly queue.",
      ],
      stageNodes: ["crdt", "recsys", "cassandra"],
      stageFlows: [
        "envoy>crdt",
        "envoy>recsys",
        "crdt>cassandra",
        "recsys>cassandra",
      ],
      stageFocus: ["envoy", "crdt", "recsys", "cassandra"],
    },
    {
      kicker: "04 · Spotify Connect",
      title: "Phone -> Smart Speaker Lossless Handoff",
      shortTitle: "Spotify Connect",
      paragraphs: [
        "Connect Dealer issues a fencing token electing the living room speaker as the sole active player, which streams 24-bit FLAC straight from Fastly CDN.",
      ],
      widget: "state-machine",
      stateMachineStates: [
        "PHONE_ACTIVE",
        "HANDOFF_FENCE_LOCK",
        "QUEUE_TRANSFERRED",
        "SPEAKER_FLAC_CDN",
        "REMOTE_CONTROL",
      ],
      stageNodes: ["app", "connect", "speaker", "cdn"],
      stageFlows: ["app>ap", "ap>connect", "connect>speaker", "cdn>speaker"],
      stageFocus: ["app", "ap", "connect", "speaker", "cdn"],
    },
    {
      kicker: "05 · 30s Royalty Pipeline",
      title: "Kafka `track.played` -> Pinot & Ledger",
      shortTitle: "30s Royalty Stream",
      paragraphs: [
        "Hitting 30s of playback emits an idempotent event into Kafka, updating live Apache Pinot artist dashboards and monthly double-entry Royalty payouts.",
      ],
      stageNodes: ["kafka", "pinot", "qoe"],
      stageFlows: ["app>kafka", "kafka>pinot"],
      stageFocus: ["app", "kafka", "pinot", "qoe"],
    },
    {
      kicker: "06 · QoE & Failover",
      title: "TTFAB Observability & Region Failover",
      shortTitle: "QoE & Failover",
      paragraphs: [
        "Every client stall beacon correlates with Fastly POP health while nightly reconciliation audits Kafka offsets against Postgres royalty balances.",
      ],
      stageNodes: ["qoe"],
      stageFlows: [],
      allMode: "past",
      regionOverlay: true,
    },
    {
      kicker: "07 · Recap",
      title: "Spotify End-to-End Architecture",
      shortTitle: "Full Platform",
      paragraphs: ["Core Spotify architecture trade-offs:"],
      tradeoffs: [
        {
          concern: "Repeat listens",
          choice: "Encrypted LRU local disk cache",
          why: "Cuts CDN egress >35% and allows instant offline playback",
        },
        {
          concern: "Shared Jam queues",
          choice: "Logoot/RGA CRDT merge",
          why: "Concurrent edits never overwrite each other",
        },
        {
          concern: "30s plays -> money",
          choice: "Idempotent Kafka + ACIDS Ledger",
          why: "Zero double-credits on cellular retries",
        },
      ],
      stageNodes: [],
      stageFlows: [
        "app>ap",
        "ap>connect",
        "connect>speaker",
        "envoy>audiokey",
        "ingest>cdn",
        "cdn>app",
        "cdn>speaker",
        "app>kafka",
        "kafka>pinot",
      ],
      allMode: "active",
    },
  ],
};

/**
 * Compiles a full interactive multi-step Deep Walkthrough directly from ANY
 * Custom ArchitectureBuilderConfig so every custom build gets animations, camera zoom & legend!
 */
export function buildDeepWalkthroughFromConfig(
  cfg: ArchitectureDecisionConfig,
): DeepWalkthroughSpec {
  const hasBroker = cfg.brokerMode !== "None";
  const hasCache = cfg.cacheMode !== "None";
  const shortName = cfg.systemName.split(" ")[0] || cfg.systemName;

  const nodes: Record<string, WalkthroughNodeDef> = {
    primary: {
      id: "primary",
      x: 80,
      y: 255,
      label: cfg.primaryPortal,
      sublabel: cfg.frontendStack,
      category: "client",
      icon: "phone",
      desc: `Primary portal powered by ${cfg.frontendStack} hosting ${cfg.mfeTiles.slice(0, 4).join(", ")}.`,
    },
    responder: {
      id: "responder",
      x: 80,
      y: 495,
      label: cfg.secondaryPortal,
      sublabel: cfg.confirmTitle,
      category: "client",
      icon: "car",
      desc: `${cfg.secondaryPortal} advances through ${cfg.secondaryState} -> ${cfg.confirmTitle}.`,
    },
    cdn: {
      id: "cdn",
      x: 255,
      y: 165,
      label: cfg.cdnEnabled ? "Edge CDN + GeoDNS" : "Regional Ingress",
      sublabel: cfg.cdnEnabled ? "WAF · static assets" : "direct routing",
      category: "edge",
      icon: "cloud",
      desc: cfg.cdnEnabled
        ? "GeoDNS & global edge caching serving static bundles safely."
        : "Direct regional DNS routing to L4/L7 ingress.",
    },
    lb: {
      id: "lb",
      x: 255,
      y: 335,
      label: cfg.lbChoice,
      sublabel: "TLS · health checks",
      category: "edge",
      icon: "split",
      desc: `${cfg.lbChoice} distributes traffic across active gateways with zero-drop drain.`,
    },
    apigw: {
      id: "apigw",
      x: 410,
      y: 335,
      label: "API Gateway",
      sublabel: cfg.gwPolicies.slice(0, 3).join(" · "),
      category: "edge",
      icon: "gate",
      desc: `Single policy checkpoint enforcing ${cfg.gwPolicies.join(", ")}.`,
    },
    backend: {
      id: "backend",
      x: 590,
      y: 270,
      label: cfg.backendStack,
      sublabel: cfg.backendSvcs.slice(0, 4).join(" · "),
      category: "service",
      icon: "flag",
      desc: `Core domain services in ${cfg.backendStack}: ${cfg.backendSvcs.join(", ")}.`,
    },
    database: {
      id: "database",
      x: 790,
      y: 190,
      label: cfg.dbItems.slice(0, 2).join(" + ") || "Primary DB",
      sublabel: cfg.dbItems.slice(2).join(" · ") || "polyglot persistence",
      category: "data",
      icon: "db",
      desc: `Persistent stores combining ${cfg.dbItems.join(", ")}.`,
    },
    obs: {
      id: "obs",
      x: 1055,
      y: 240,
      label: "Observability",
      sublabel: cfg.obsTools.join(" · ") || "Metrics & Traces",
      category: "ops",
      icon: "eye",
      desc: `End-to-end distributed tracing & SLO monitoring via ${cfg.obsTools.join(", ")}.`,
    },
  };

  const edges: [string, string, EdgeKind][] = [
    ["primary", "cdn", "sync"],
    ["primary", "lb", "sync"],
    ["responder", "lb", "push"],
    ["lb", "apigw", "sync"],
    ["apigw", "backend", "sync"],
    ["backend", "database", "data"],
    ["backend", "responder", "push"],
    ["backend", "obs", "async"],
  ];

  if (hasCache) {
    nodes.cache = {
      id: "cache",
      x: 790,
      y: 350,
      label: cfg.cacheMode,
      sublabel: "sub-ms hot reads",
      category: "data",
      icon: "bolt",
      desc: `Hot cache layer (${cfg.cacheMode}) cutting DB read pressure cleanly.`,
    };
    edges.push(["backend", "cache", "data"], ["cache", "database", "data"]);
  }

  if (hasBroker) {
    nodes.broker = {
      id: "broker",
      x: 790,
      y: 525,
      label: cfg.brokerMode,
      sublabel: cfg.queueRules.slice(0, 3).join(" · "),
      category: "stream",
      icon: "log",
      desc: `${cfg.brokerMode} enforces ${cfg.queueRules.join(", ")} for resilient async workers.`,
    };
    edges.push(["backend", "broker", "async"], ["broker", "responder", "push"]);
  }

  if (cfg.paymentsOn) {
    nodes.payment = {
      id: "payment",
      x: 590,
      y: 525,
      label: "Payment & Ledger",
      sublabel: cfg.paymentLabel,
      category: "external",
      icon: "card",
      desc: `${cfg.paymentLabel} protected by Idempotency-Key locks.`,
    };
    edges.push(["backend", "payment", "sync"]);
    if (hasBroker) edges.push(["broker", "payment", "async"]);
  }

  const allFlows = edges.map((e) => `${e[0]}>${e[1]}`);
  const parsedStates = cfg.secondaryState
    .split(/->|→/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    id: cfg.systemName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    eyebrow: `Custom Architecture · ${cfg.scaleTier.toUpperCase()} Scale Walkthrough`,
    heroTitle: `${cfg.systemName}:`,
    heroAccent: `${cfg.frontendStack} + ${cfg.backendStack}`,
    heroLead: cfg.summary,
    stats: [
      { value: String(Object.keys(nodes).length), label: "core tiers" },
      { value: cfg.scaleTier.toUpperCase(), label: "target scale" },
      { value: hasBroker ? cfg.brokerMode : "Sync", label: "event spine" },
      {
        value: String(cfg.hierarchyNodes?.length ?? cfg.backendSvcs.length),
        label: "patterns wired",
      },
    ],
    footerNote: `Generated custom interactive walkthrough for ${cfg.systemName}.`,
    zones: [
      { x: 22, w: 120, title: "PORTALS" },
      { x: 175, w: 300, title: "EDGE & GATEWAY" },
      { x: 500, w: 185, title: "SERVICES & LEDGER" },
      { x: 705, w: 185, title: "CACHE · DB · STREAM" },
      { x: 920, w: 268, title: "OBSERVABILITY & OPS" },
    ],
    nodes,
    edges,
    steps: [
      {
        kicker: "00 · System Brief",
        title: `Inside ${cfg.systemName}`,
        shortTitle: `${shortName} Brief`,
        paragraphs: [
          `${cfg.summary}${
            cfg.hierarchyNodes && cfg.hierarchyNodes.length > 0
              ? ` Architectural patterns applied from the 3,674-node hierarchy: ${cfg.hierarchyNodes.join(", ")}.`
              : ""
          }`,
        ],
        requirements: {
          functional: [
            `Primary portal: ${cfg.primaryPortal} (${cfg.frontendStack})`,
            `Responder flow: ${cfg.secondaryPortal} (${cfg.secondaryState})`,
            `Confirmation state: ${cfg.confirmTitle}`,
          ],
          nonFunctional: [
            `Scale tier: ${cfg.scaleTier.toUpperCase()}`,
            `Policies: ${cfg.gwPolicies.join(", ")}`,
            `Storage: ${cfg.dbItems.join(", ")}`,
          ],
        },
        stageNodes: [],
        stageFlows: [],
        allMode: "future",
      },
      {
        kicker: "01 · Portals & Edge",
        title: `${cfg.primaryPortal} -> ${cfg.lbChoice} -> API Gateway`,
        shortTitle: "Portals & Gateway",
        paragraphs: [
          `Requests from ${cfg.primaryPortal} (${cfg.mfeTiles.slice(0, 4).join(", ")}) hit ${cfg.cdnEnabled ? "Edge CDN + " : ""}${cfg.lbChoice}, then pass strict policy checks at the API Gateway.`,
        ],
        stageNodes: ["primary", "cdn", "lb", "apigw"],
        stageFlows: ["primary>cdn", "primary>lb", "lb>apigw"],
        stageFocus: ["primary", "cdn", "lb", "apigw"],
      },
      {
        kicker: "02 · Core Services",
        title: `${cfg.backendStack} Domain Orchestration`,
        shortTitle: cfg.backendStack,
        paragraphs: [
          `${cfg.backendStack} drives core services (${cfg.backendSvcs.join(", ")}) and synchronizes ${cfg.secondaryPortal} lifecycle states cleanly.`,
        ],
        widget: parsedStates.length >= 2 ? "state-machine" : undefined,
        stateMachineStates: parsedStates.length >= 2 ? parsedStates : undefined,
        stageNodes: ["backend", "responder"],
        stageFlows: ["apigw>backend", "backend>responder"],
        stageFocus: ["apigw", "backend", "responder"],
      },
      {
        kicker: "03 · Data & Async Plane",
        title: `${hasCache ? `${cfg.cacheMode} + ` : ""}${cfg.dbItems.slice(0, 2).join(" & ")}${hasBroker ? ` + ${cfg.brokerMode}` : ""}`,
        shortTitle: "Data & Brokers",
        paragraphs: [
          `${hasCache ? `Hot cache (${cfg.cacheMode}) accelerates frequent lookups while ` : ""}${cfg.dbItems.join(", ")} persists canonical records.${
            hasBroker
              ? ` ${cfg.brokerMode} decouples asynchronous side effects enforcing ${cfg.queueRules.join(", ")}.`
              : ""
          }`,
        ],
        stageNodes: [
          "database",
          ...(hasCache ? ["cache"] : []),
          ...(hasBroker ? ["broker"] : []),
          ...(cfg.paymentsOn ? ["payment"] : []),
        ],
        stageFlows: [
          "backend>database",
          ...(hasCache ? ["backend>cache", "cache>database"] : []),
          ...(hasBroker ? ["backend>broker", "broker>responder"] : []),
          ...(cfg.paymentsOn ? ["backend>payment"] : []),
        ],
        stageFocus: [
          "backend",
          "database",
          ...(hasCache ? ["cache"] : []),
          ...(hasBroker ? ["broker"] : []),
        ],
      },
      {
        kicker: "04 · Telemetry & Failover",
        title: "Observability & Multi-Region Resilience",
        shortTitle: "Telemetry & Ops",
        paragraphs: [
          `Distributed W3C traces and RED metrics stream into ${cfg.obsTools.join(", ")} across active-active failover zones.`,
        ],
        stageNodes: ["obs"],
        stageFlows: ["backend>obs"],
        allMode: "past",
        regionOverlay: true,
      },
      {
        kicker: "05 · End-to-End Recap",
        title: `${cfg.systemName} Full System Summary`,
        shortTitle: "Full System",
        paragraphs: [
          "Key architectural choices baked into your custom layout:",
        ],
        tradeoffs: [
          {
            concern: "Frontend Stack",
            choice: cfg.frontendStack,
            why: `Modular shells (${cfg.mfeTiles.slice(0, 3).join(", ")})`,
          },
          {
            concern: "Backend Services",
            choice: cfg.backendStack,
            why: `Isolated domain ownership (${cfg.backendSvcs.slice(0, 3).join(", ")})`,
          },
          {
            concern: "Async & Data",
            choice: `${cfg.brokerMode} · ${cfg.cacheMode}`,
            why: `${cfg.scaleTier.toUpperCase()} throughput & fast hot reads`,
          },
        ],
        stageNodes: [],
        stageFlows: allFlows,
        allMode: "active",
      },
    ],
  };
}

export function getWalkthroughForScenario(
  scenarioLabel?: string,
  customConfig?: ArchitectureDecisionConfig,
): DeepWalkthroughSpec {
  if (customConfig) {
    return buildDeepWalkthroughFromConfig(customConfig);
  }
  const low = (scenarioLabel ?? "").toLowerCase();
  if (low.includes("netflix")) return NETFLIX_DEEP_WALKTHROUGH;
  if (low.includes("spotify")) return SPOTIFY_DEEP_WALKTHROUGH;
  return UBER_DEEP_WALKTHROUGH;
}
