import { matchHierarchyNodesFromPrompt } from "@/data/designSystemGraphData";
import {
  NETFLIX_ARCH_VIEWS,
  NETFLIX_FLOWS,
} from "@/data/netflixArchitectureData";
import {
  SPOTIFY_ARCH_VIEWS,
  SPOTIFY_FLOWS,
} from "@/data/spotifyArchitectureData";
import {
  type ArchConnector,
  type ArchNode,
  type ArchView,
  type ArchViewKey,
  UBER_ARCH_VIEWS,
  UBER_FLOWS,
} from "@/data/uberArchitectureData";

export type ScaleTier = "startup" | "growth" | "global";

export interface ArchitectureDecisionConfig {
  systemName: string;
  summary: string;
  isPublic: boolean;
  scaleTier: ScaleTier;
  primaryPortal: string;
  secondaryPortal: string;
  secondaryState: string;
  confirmTitle: string;
  confirmSub: string;
  frontendStack: string;
  mfeTiles: string[];
  cdnEnabled: boolean;
  lbChoice: string;
  gwPolicies: string[];
  backendStack: string;
  backendSvcs: string[];
  brokerMode: string;
  queueRules: string[];
  cacheMode: string;
  dbItems: string[];
  paymentsOn: boolean;
  paymentLabel: string;
  obsTools: string[];
  hierarchyNodes?: string[];
}

export interface PipelineStepMeta {
  id: string;
  title: string;
  analogy: string;
  whereUsed: string;
  suggestion: string;
  optionsGuide: string[];
}

export interface CompiledScenarioBundle {
  views: Record<ArchViewKey, ArchView>;
  flows: Record<
    string,
    { label: string; steps: { nodeId: string; note: string }[] }
  >;
}

export interface BuiltinScenarioItem {
  id: "uber" | "netflix" | "spotify";
  icon: string;
  title: string;
  tagline: string;
  chips: string[];
  config?: ArchitectureDecisionConfig;
  getBundle: () => CompiledScenarioBundle;
}

export const PIPELINE_STEPS: PipelineStepMeta[] = [
  {
    id: "persona",
    title: "1. Personas & Scale",
    analogy:
      "Deciding WHO walks through the front door and HOW MANY people show up at peak rush hour.",
    whereUsed:
      "Every system starts by naming the main user (Rider, Viewer, Buyer) and responder/provider (Driver, CDN Edge, Seller), plus peak traffic so infrastructure stays fast without over-paying.",
    suggestion:
      "Expecting >50K live users? Pick Global (100K+ RPS) so we auto-enable PgBouncer connection pooling and read replicas.",
    optionsGuide: [
      "Startup (<1K RPS): Single region, simpler setup, lowest cloud bill.",
      "Growth (10K RPS): Needs Redis cache + async worker queues.",
      "Global (100K+ RPS): Needs L4 ECMP, PgBouncer, geo/sharding & Kafka.",
    ],
  },
  {
    id: "frontend",
    title: "2. Client & Frontend",
    analogy:
      "The storefront window and checkout counter your users touch directly — whether React, Angular, Vue, Next.js, or mobile native.",
    whereUsed:
      "Large portals split UIs into Micro-Frontends (Search, Player, Checkout, Profile) via React Module Federation, Angular Nx, or Next.js SSR so teams deploy independently.",
    suggestion:
      "Pick Angular for strict enterprise typing & built-in DI, React for flexible MFE shells, Next.js for SEO storefronts, or Vue for lightweight speed.",
    optionsGuide: [
      "React Micro Frontend: Best for flexible Module Federation shells.",
      "Angular MFE (Nx): Strong TypeScript DI & enterprise monorepos.",
      "Next.js SSR + MFE: Best SEO & fast initial server rendering.",
      "Vue 3 / Nuxt: Fast learning curve & reactive lightweight UI.",
      "Flutter / Native App: Best when GPS/offline device SDKs matter.",
    ],
  },
  {
    id: "lb",
    title: "3. Edge & Load Balancer",
    analogy:
      "A smart highway traffic officer directing cars into open toll lanes so zero lanes jam while others sit empty.",
    whereUsed:
      "Sits in front of all API gateways to terminate HTTPS encryption, cache edge content/blocks via CDN/WAF, and drain pods safely on deploy without 502 errors.",
    suggestion:
      "Choose L4 ECMP + Envoy for WebSockets/gRPC at scale, or Cloudflare + NGINX for standard REST web apps.",
    optionsGuide: [
      "L4 ECMP + Envoy: Best for gRPC, WebSockets & least-connections.",
      "Cloudflare + NGINX: Great all-round CDN + reverse proxy setup.",
      "AWS ALB + NGINX: Managed cloud health checks & simple SSL.",
    ],
  },
  {
    id: "gw",
    title: "4. API Gateway & Rate Limit",
    analogy:
      "Airport security checkpoint: checks your boarding pass (JWT), prevents gate crowding (Rate Limit), and isolates failed gates (Circuit Breaker).",
    whereUsed:
      "Stops abusive bots, expired sessions, DDoS floods, and accidental double-click charges using atomic Idempotency keys.",
    suggestion:
      "Keep JWT RS256 Auth + Lua Rate Limit enabled; add Circuit Breaker & Idempotency whenever payments or external APIs exist.",
    optionsGuide: [
      "JWT RS256 Auth: Verifies identity locally at edge with 0 DB hops.",
      "Lua RateLimit: Caps burst abuse in <2ms via atomic Redis Lua.",
      "Circuit Breaker: Halts cascading failures if downstream slows.",
      "Idempotency: Ensures 2 mobile retries never book or charge twice.",
    ],
  },
  {
    id: "backend",
    title: "5. Backend & Microservices",
    analogy:
      "The kitchen line: separate stations (Order chef, Payment chef, Dispatch chef) written in Spring Boot, FastAPI, Django, Flask, Go, or Node.",
    whereUsed:
      "Java Spring Boot powers banking & enterprise services; FastAPI excels at async/AI APIs; Django gives rapid ORM + Admin; Flask is ultra-lightweight; Go delivers microsecond concurrency.",
    suggestion:
      "Pick Java Spring Boot for heavy transactional domains, Python FastAPI for async/AI APIs, Django/Flask for MVP speed, or Go for ultra-low latency.",
    optionsGuide: [
      "Java Spring Boot: Battle-tested JVM concurrency & enterprise libraries.",
      "Python FastAPI: Blazing async I/O, OpenAPI docs & ML integration.",
      "Python Django: Batteries-included ORM, auth & admin console.",
      "Python Flask: Minimalist microservices with zero boilerplate.",
      "Go / gRPC Microservices: Microsecond goroutines & tiny images.",
      "Node.js / NestJS: Shared TypeScript contracts with React/Angular.",
    ],
  },
  {
    id: "queue",
    title: "6. Brokers & Queue Strategy",
    analogy:
      "Instead of forcing customers to wait at the counter while receipts print and analytics run, drop jobs onto conveyor belts (Kafka / RabbitMQ).",
    whereUsed:
      "Decouples slow background tasks (emails, push notifications, telemetry, video transcode) from fast API responses, isolating broken messages in a Dead-Letter Queue (DLQ).",
    suggestion:
      "Use Kafka when multiple analytics/fraud consumers replay streams, RabbitMQ for job routing/ACKs, or Both together.",
    optionsGuide: [
      "Kafka / RabbitMQ: Event streams + targeted worker queues together.",
      "Apache Kafka: High-throughput partitioned log with replay.",
      "RabbitMQ: Smart task routing, manual ACKs & priority queues.",
      "None: Simplest for low-traffic synchronous CRUD apps (<500 RPS).",
    ],
  },
  {
    id: "data",
    title: "7. Cache & Databases",
    analogy:
      "Cache (Redis) is the sticky note on your desk for instant lookup; Databases (Postgres/Scylla/Mongo) are the fireproof filing cabinets.",
    whereUsed:
      "Redis slashes DB load by 90%+; PostgreSQL guards money & orders (ACID); ScyllaDB/Cassandra absorbs massive sensor/play logs; S3 stores videos, images & backups.",
    suggestion:
      "Start with Redis + PostgreSQL as your dependable core; add ScyllaDB/Cassandra for massive telemetry or Elastic/Mongo for search catalogs.",
    optionsGuide: [
      "PostgreSQL: Strict ACID correctness for Users, Orders & Ledgers.",
      "Redis: Sub-ms RAM cache preventing database bottlenecks.",
      "Scylla / Cassandra / Mongo: Extreme write scale or flexible docs.",
      "S3 / GCS Object Lake: Durable media, video chunks & analytics.",
    ],
  },
  {
    id: "pay",
    title: "8. Payment Gateway & Ledger",
    analogy:
      "Never erase money balances — keep an immutable double-entry bank passbook and wait for signed webhook confirmation.",
    whereUsed:
      "Essential for SaaS billing, ride-hailing, e-commerce, and wallets using Stripe, Razorpay, or Adyen with Idempotency locks & Debezium Outbox.",
    suggestion:
      "If your product charges money, keep Payments enabled so we enforce Idempotency + Outbox guarantees. Choose None cleanly for free tools.",
    optionsGuide: [
      "Stripe / Razorpay / Adyen: Keeps sensitive card data off servers.",
      "Double-Entry Ledger: Records debit/credit rows summing to 0.",
      "Transactional Outbox: Eliminates phantom receipts cleanly.",
    ],
  },
  {
    id: "obs",
    title: "9. Observability & SRE",
    analogy:
      "Car dashboard gauges and black-box flight recorder so engineers spot slow APIs in 30 seconds instead of guessing at 3 AM.",
    whereUsed:
      "Dynatrace/OpenTelemetry/Jaeger trace a single user request end-to-end; Prometheus & Grafana track p99 speed, error rates & Kafka lag live.",
    suggestion:
      "Combine Prometheus + Grafana for live metrics/alerts and Jaeger/OpenTelemetry for distributed request tracing.",
    optionsGuide: [
      "Dynatrace: Automated full-stack APM & AI root cause.",
      "Prometheus + Grafana: Open-source RED metrics & dashboards.",
      "Jaeger / OpenTel: Flamegraphs pinning slow microservices.",
      "Loki Logs: Structured JSON logs correlated by trace_id.",
    ],
  },
];

export const BUILDER_STARTERS: Record<
  "food" | "saas" | "ecom" | "uber" | "whatsapp" | "gdocs" | "ticketmaster",
  ArchitectureDecisionConfig
> = {
  food: {
    systemName: "FoodRush Delivery Core",
    summary:
      "Angular MFE + Java Spring Boot microservices, Redis Geo, Postgres + Scylla, Kafka & Stripe.",
    isPublic: true,
    scaleTier: "global",
    primaryPortal: "Customer App / Web",
    secondaryPortal: "Restaurant & Courier App",
    secondaryState: "COOKING -> PICKED -> DELIVERED",
    confirmTitle: "ORDER DELIVERED",
    confirmSub: "Meal arriving in 14 mins",
    frontendStack: "Angular MFE (Nx)",
    mfeTiles: [
      "Menu",
      "Search",
      "Cart",
      "Track",
      "Pay",
      "Chat",
      "Promo",
      "Orders",
    ],
    cdnEnabled: true,
    lbChoice: "L4 ECMP + Envoy",
    gwPolicies: ["JWT RS256", "Lua RateLimit", "Circuit Break", "Idempotency"],
    backendStack: "Java Spring Boot",
    backendSvcs: ["Geo", "Menu", "Order", "Courier", "Pay", "Notif"],
    brokerMode: "Kafka / RabbitMQ",
    queueRules: ["CityPart", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Postgres SQL",
    dbItems: ["PG Orders", "PG Ledger", "Scylla GPS", "S3 Media"],
    paymentsOn: true,
    paymentLabel: "Stripe / Razorpay + Outbox",
    obsTools: ["Dynatrace", "Prometheus", "Grafana", "Jaeger"],
  },
  saas: {
    systemName: "PromptOps AI Studio",
    summary:
      "React MFE + Python FastAPI async services, Vector search, Redis semantic cache & metered billing.",
    isPublic: true,
    scaleTier: "growth",
    primaryPortal: "Creator Web App",
    secondaryPortal: "GPU Inference Workers",
    secondaryState: "QUEUED -> INFER -> STREAMED",
    confirmTitle: "TOKENS READY",
    confirmSub: "Live SSE stream active",
    frontendStack: "React Micro Frontend",
    mfeTiles: [
      "Editor",
      "Prompts",
      "Files",
      "Stream",
      "Billing",
      "Logs",
      "APIKeys",
      "Team",
    ],
    cdnEnabled: true,
    lbChoice: "Cloudflare + NGINX",
    gwPolicies: ["JWT RS256", "Lua RateLimit", "Circuit Break", "Schema Guard"],
    backendStack: "Python FastAPI",
    backendSvcs: ["Auth", "Prompt", "Vector", "Infer", "Usage", "Notif"],
    brokerMode: "Apache Kafka",
    queueRules: ["TenantPart", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Vector Cache",
    dbItems: ["PG Users", "Qdrant Vec", "Redis Tok", "S3 Lake"],
    paymentsOn: true,
    paymentLabel: "Stripe Metered Usage Billing",
    obsTools: ["OpenTel", "Prometheus", "Grafana", "Jaeger"],
  },
  ecom: {
    systemName: "ShopVerse Marketplace",
    summary:
      "Next.js SSR storefront + Python Django services, Elastic catalog, Redis + Memcached & Adyen.",
    isPublic: true,
    scaleTier: "growth",
    primaryPortal: "Shopper Web / App",
    secondaryPortal: "Seller & Warehouse Hub",
    secondaryState: "PAID -> PACKED -> SHIPPED",
    confirmTitle: "ORDER CONFIRMED",
    confirmSub: "Tracking link synced live",
    frontendStack: "Next.js SSR + MFE",
    mfeTiles: [
      "Catalog",
      "Search",
      "Product",
      "Cart",
      "Pay",
      "Track",
      "Reviews",
      "Wish",
    ],
    cdnEnabled: true,
    lbChoice: "AWS ALB + NGINX",
    gwPolicies: ["OAuth2 PKCE", "Lua RateLimit", "Idempotency", "Schema Guard"],
    backendStack: "Python Django",
    backendSvcs: ["Catalog", "Search", "Cart", "Order", "Inv", "Notif"],
    brokerMode: "Kafka / RabbitMQ",
    queueRules: ["OrderPart", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Memcached",
    dbItems: ["PG Orders", "Elastic", "Mongo Cart", "S3 Media"],
    paymentsOn: true,
    paymentLabel: "Adyen + Double-Entry Ledger",
    obsTools: ["OpenTel", "Prometheus", "Grafana", "Loki Logs"],
  },
  uber: {
    systemName: "User Portal (Uber Core)",
    summary: "Reference Uber multi-level system architecture.",
    isPublic: true,
    scaleTier: "global",
    primaryPortal: "Uber App / Web App",
    secondaryPortal: "Driver Profile & App",
    secondaryState: "AVAILABLE -> OFFERED -> BOOKED",
    confirmTitle: "RIDE CONFIRMED",
    confirmSub: "Cab arriving in 3 mins",
    frontendStack: "React Micro Frontend",
    mfeTiles: ["Map", "Book", "Fare", "Track", "Pay", "Chat", "SOS", "Trip"],
    cdnEnabled: true,
    lbChoice: "Load Balancer",
    gwPolicies: ["JWT RS256", "Lua RateLimit", "Circuit Break", "15s Wheel"],
    backendStack: "Go / gRPC Microservices",
    backendSvcs: ["GPS", "H3", "Surge", "Trip", "Pay", "Notif"],
    brokerMode: "Kafka / RabbitMQ",
    queueRules: ["PartLog", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Postgres SQL",
    dbItems: ["PG Trips", "PG Ledger", "Scylla GPS", "S3 Lake"],
    paymentsOn: true,
    paymentLabel: "Idempotent Ledger · PSP · Outbox",
    obsTools: ["Dynatrace", "Prometheus", "Grafana", "Jaeger"],
  },
  whatsapp: {
    systemName: "WhatsApp Global Messaging",
    summary:
      "WebSocket Chat Gateways + Go/Erlang Presence + Cassandra Message Partitions + Snowflake IDs + E2EE Signal.",
    isPublic: true,
    scaleTier: "global",
    primaryPortal: "Sender Phone / Desktop",
    secondaryPortal: "Recipient WebSocket Edge",
    secondaryState: "SENT -> DELIVERED -> READ",
    confirmTitle: "DOUBLE BLUE CHECK",
    confirmSub: "E2EE frame synced (<40ms)",
    frontendStack: "Flutter / Native App",
    mfeTiles: [
      "Chats",
      "Groups",
      "Status",
      "Calls",
      "Media",
      "Search",
      "Backup",
      "Keys",
    ],
    cdnEnabled: true,
    lbChoice: "L4 ECMP + Envoy",
    gwPolicies: [
      "Signal E2EE",
      "Lua RateLimit",
      "Circuit Break",
      "Idempotency",
    ],
    backendStack: "Go / gRPC Microservices",
    backendSvcs: ["Presence", "ChatGW", "GroupFan", "MediaS3", "Push", "IDGen"],
    brokerMode: "Apache Kafka",
    queueRules: ["OfflineQ", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Ephemeral Presence",
    dbItems: ["Cassandra", "PG Users", "Mnesia", "S3 Media"],
    paymentsOn: false,
    paymentLabel: "None",
    obsTools: ["Prometheus", "Grafana", "OpenTel", "Jaeger"],
    hierarchyNodes: [
      "WebSockets",
      "Snowflake",
      "Heartbeat / Presence",
      "Consistent hashing",
      "LSM Tree",
    ],
  },
  gdocs: {
    systemName: "Google Docs CRDT Workspace",
    summary:
      "React MFE + WebSocket Collab Server + Operational Transform / CRDT Engine + Redis Cursor State + Snapshots.",
    isPublic: true,
    scaleTier: "global",
    primaryPortal: "Author Browser Editor",
    secondaryPortal: "Co-Editors Live Cursors",
    secondaryState: "EDITING -> MERGED -> SAVED",
    confirmTitle: "ZERO-CONFLICT SYNC",
    confirmSub: "CRDT vector state converged",
    frontendStack: "React Micro Frontend",
    mfeTiles: [
      "Canvas",
      "Cursors",
      "Comment",
      "History",
      "Suggest",
      "Share",
      "Export",
      "AI",
    ],
    cdnEnabled: true,
    lbChoice: "Cloudflare + NGINX",
    gwPolicies: ["OAuth2 PKCE", "ACL RBAC", "Circuit Break", "Idempotency"],
    backendStack: "Go / gRPC Microservices",
    backendSvcs: ["Collab", "CRDT", "Presence", "Snapshot", "ACL", "Export"],
    brokerMode: "Kafka / RabbitMQ",
    queueRules: ["OpLog", "Priority", "Outbox", "DLQ"],
    cacheMode: "Redis + Memcached",
    dbItems: ["PG Docs", "Cassandra", "Elastic", "S3 Snapshots"],
    paymentsOn: false,
    paymentLabel: "None",
    obsTools: ["OpenTel", "Prometheus", "Grafana", "Jaeger"],
    hierarchyNodes: [
      "CRDTs (Conflict-free Replicated Data Types)",
      "Operational Transformation",
      "WebSockets",
      "Optimistic locking (version column, compare-and-swap)",
      "S3 Snapshots",
    ],
  },
  ticketmaster: {
    systemName: "Ticketmaster Arena Booking",
    summary:
      "CDN Virtual Waiting Room + Redis Seat Lease + Postgres SELECT FOR UPDATE SKIP LOCKED + Stripe Outbox.",
    isPublic: true,
    scaleTier: "global",
    primaryPortal: "Fan Ticket Buyer",
    secondaryPortal: "Venue Inventory & Turnstile",
    secondaryState: "HELD 10m -> PAID -> QR ISSUED",
    confirmTitle: "SEATS LOCKED & TICKETED",
    confirmSub: "Zero overselling guarantee",
    frontendStack: "Next.js SSR + MFE",
    mfeTiles: [
      "Events",
      "WaitRoom",
      "SeatMap",
      "CartHold",
      "Checkout",
      "QRPass",
      "Resale",
      "Orders",
    ],
    cdnEnabled: true,
    lbChoice: "L4 ECMP + Envoy",
    gwPolicies: ["JWT RS256", "Lua RateLimit", "Circuit Break", "Idempotency"],
    backendStack: "Java Spring Boot",
    backendSvcs: ["WaitRoom", "SeatMap", "HoldTTL", "Order", "Pay", "Ticket"],
    brokerMode: "Apache Kafka",
    queueRules: ["EventPart", "Priority", "Jitter", "DLQ"],
    cacheMode: "Redis + Postgres SQL",
    dbItems: ["PG Seats", "PG Ledger", "Elastic", "S3 QR"],
    paymentsOn: true,
    paymentLabel: "Stripe / Razorpay + Outbox",
    obsTools: ["Dynatrace", "Prometheus", "Grafana", "Jaeger"],
    hierarchyNodes: [
      "SKIP LOCKED / NOWAIT",
      "Distributed Locks",
      "Token bucket",
      "Outbox pattern",
      "Waiting Room Virtual Queue",
    ],
  },
};

export const NETFLIX_CONFIG: ArchitectureDecisionConfig = {
  systemName: "Netflix Streaming Core",
  summary:
    "Anycast OpenConnect + Zuul API GW + React TV/Web MFE + Java Spring Boot microservices + Kafka + EVCache & Cassandra.",
  isPublic: true,
  scaleTier: "global",
  primaryPortal: "Netflix TV / Web App",
  secondaryPortal: "OpenConnect Edge CDN",
  secondaryState: "TRANSCODE -> PUSH -> WARM",
  confirmTitle: "4K HDR STREAMING",
  confirmSub: "Adaptive bitrate locked (<15ms)",
  frontendStack: "React / TV MFE",
  mfeTiles: [
    "Home",
    "Browse",
    "Search",
    "Trailer",
    "Player",
    "Profile",
    "MyList",
    "Kids",
  ],
  cdnEnabled: true,
  lbChoice: "Anycast + Envoy",
  gwPolicies: ["JWT RS256", "Zuul Filter", "Circuit Break", "AB Split"],
  backendStack: "Java Spring Boot",
  backendSvcs: ["Auth", "Catalog", "Reco", "Play", "DRM", "Sub"],
  brokerMode: "Apache Kafka",
  queueRules: ["PlayPart", "Priority", "Jitter", "DLQ"],
  cacheMode: "EVCache + Redis",
  dbItems: ["PG Billing", "Cassandra", "Elastic", "S3 Video"],
  paymentsOn: true,
  paymentLabel: "Subscription Ledger + PSP + Outbox",
  obsTools: ["Dynatrace", "Prometheus", "Grafana", "OpenTel"],
};

export const SPOTIFY_CONFIG: ArchitectureDecisionConfig = {
  systemName: "Spotify Audio Mesh",
  summary:
    "GeoDNS + Envoy LB + Electron/React MFE + Python/Go microservices + Kafka audio events + Redis & Cassandra + Royalty ledger.",
  isPublic: true,
  scaleTier: "global",
  primaryPortal: "Spotify Player App",
  secondaryPortal: "Artist & Audio Transcode",
  secondaryState: "UPLOAD -> OGG -> DISTRIBUTED",
  confirmTitle: "LOSSLESS PLAYING",
  confirmSub: "Gapless audio buffer synced",
  frontendStack: "React / Electron MFE",
  mfeTiles: [
    "Discover",
    "Search",
    "Playlist",
    "Lyrics",
    "Queue",
    "Radio",
    "Social",
    "Podcast",
  ],
  cdnEnabled: true,
  lbChoice: "GeoDNS + Envoy",
  gwPolicies: ["OAuth2 PKCE", "Lua RateLimit", "Circuit Break", "AB Split"],
  backendStack: "Go / gRPC + Python",
  backendSvcs: ["Audio", "Search", "RecSys", "Playlist", "Royalty", "Notif"],
  brokerMode: "Kafka / RabbitMQ",
  queueRules: ["PlayPart", "Priority", "Jitter", "DLQ"],
  cacheMode: "Redis + CDN Chunks",
  dbItems: ["PG Users", "Cassandra", "Pinot OLAP", "S3 Audio"],
  paymentsOn: true,
  paymentLabel: "Ad-Exchange + Creator Royalty Ledger",
  obsTools: ["Dynatrace", "Prometheus", "Grafana", "Jaeger"],
};

export function inferGraphDecisions(cfg: ArchitectureDecisionConfig): string[] {
  const rules: string[] = [];
  if (cfg.paymentsOn) {
    rules.push(
      "Auto-wired Idempotency-Key Lock + Debezium Transactional Outbox because Payments is enabled.",
    );
  }
  if (cfg.scaleTier === "global") {
    rules.push(
      "Auto-enabled PgBouncer Transaction Pooling + LSN Read-Your-Writes for Global 100K+ RPS.",
    );
  }
  if (cfg.brokerMode !== "None") {
    rules.push(
      "Auto-enforced Partitioned Ordering + Dead-Letter Queue (DLQ) quarantine inside Queue Strategy.",
    );
  }
  if (cfg.obsTools.length > 0) {
    rules.push(
      `Propagating W3C traceparent headers end-to-end into ${cfg.obsTools.join(", ")}.`,
    );
  }
  if (cfg.hierarchyNodes && cfg.hierarchyNodes.length > 0) {
    rules.push(
      `Hierarchy Knowledge Applied (${cfg.hierarchyNodes.length}): ${cfg.hierarchyNodes.slice(0, 5).join(" · ")}.`,
    );
  }
  return rules;
}

export function parsePromptToConfig(
  prompt: string,
  base: ArchitectureDecisionConfig,
): ArchitectureDecisionConfig {
  const t = prompt.toLowerCase();
  let next: ArchitectureDecisionConfig = structuredClone(base);

  if (t.includes("netflix") || t.includes("video") || t.includes("stream")) {
    next = structuredClone(NETFLIX_CONFIG);
  } else if (
    t.includes("spotify") ||
    t.includes("music") ||
    t.includes("audio")
  ) {
    next = structuredClone(SPOTIFY_CONFIG);
  } else if (
    t.includes("whatsapp") ||
    t.includes("chat") ||
    t.includes("messenger") ||
    t.includes("slack")
  ) {
    next = structuredClone(BUILDER_STARTERS.whatsapp);
  } else if (
    t.includes("docs") ||
    t.includes("collab") ||
    t.includes("crdt") ||
    t.includes("editor")
  ) {
    next = structuredClone(BUILDER_STARTERS.gdocs);
  } else if (
    t.includes("ticket") ||
    t.includes("seat") ||
    t.includes("bookmyshow")
  ) {
    next = structuredClone(BUILDER_STARTERS.ticketmaster);
  } else if (
    t.includes("food") ||
    t.includes("delivery") ||
    t.includes("zomato")
  ) {
    next = structuredClone(BUILDER_STARTERS.food);
  } else if (t.includes("ai") || t.includes("saas") || t.includes("llm")) {
    next = structuredClone(BUILDER_STARTERS.saas);
  } else if (
    t.includes("shop") ||
    t.includes("ecommerce") ||
    t.includes("commerce")
  ) {
    next = structuredClone(BUILDER_STARTERS.ecom);
  } else if (t.includes("uber") || t.includes("taxi") || t.includes("cab")) {
    next = structuredClone(BUILDER_STARTERS.uber);
  }

  // Match keywords across all 3,674 System-Design-Hierarchy nodes!
  const hierarchyMatch = matchHierarchyNodesFromPrompt(prompt, 10);
  if (hierarchyMatch.nodes.length > 0) {
    const existing = new Set(next.hierarchyNodes ?? []);
    for (const node of hierarchyMatch.nodes) {
      existing.add(node.label);
    }
    next.hierarchyNodes = Array.from(existing).slice(0, 12);
  }

  if (t.includes("angular")) next.frontendStack = "Angular MFE (Nx)";
  else if (t.includes("next")) next.frontendStack = "Next.js SSR + MFE";
  else if (t.includes("vue")) next.frontendStack = "Vue 3 / Nuxt";
  else if (t.includes("flutter")) next.frontendStack = "Flutter / Native App";
  else if (t.includes("react")) next.frontendStack = "React Micro Frontend";

  if (t.includes("spring") || t.includes("java"))
    next.backendStack = "Java Spring Boot";
  else if (t.includes("fastapi")) next.backendStack = "Python FastAPI";
  else if (t.includes("django")) next.backendStack = "Python Django";
  else if (t.includes("flask")) next.backendStack = "Python Flask";
  else if (t.includes("golang") || /\bgo\b/.test(t))
    next.backendStack = "Go / gRPC Microservices";
  else if (t.includes("node") || t.includes("nest"))
    next.backendStack = "Node.js / NestJS";

  if (t.includes("no payment") || t.includes("without payment")) {
    next.paymentsOn = false;
  } else if (
    t.includes("stripe") ||
    t.includes("razorpay") ||
    t.includes("payment")
  ) {
    next.paymentsOn = true;
  }

  if (t.includes("no cache") || t.includes("without cache")) {
    next.cacheMode = "None";
  }
  if (t.includes("no queue") || t.includes("sync only")) {
    next.brokerMode = "None";
  } else if (t.includes("rabbitmq") && !t.includes("kafka")) {
    next.brokerMode = "RabbitMQ";
  } else if (t.includes("kafka")) {
    next.brokerMode = t.includes("rabbit")
      ? "Kafka / RabbitMQ"
      : "Apache Kafka";
  }

  if (t.includes("mongo") && !next.dbItems.includes("MongoDB")) {
    next.dbItems = [...next.dbItems.slice(0, 3), "MongoDB"];
  }
  if (t.includes("scylla") && !next.dbItems.includes("Scylla GPS")) {
    next.dbItems = [...next.dbItems.slice(0, 3), "Scylla GPS"];
  }
  if (t.includes("private")) {
    next.isPublic = false;
  }

  return next;
}

type TopologyArchetype = "media" | "ai" | "portal";

function detectTopologyArchetype(
  cfg: ArchitectureDecisionConfig,
): TopologyArchetype {
  const signature = `${cfg.systemName} ${cfg.summary} ${cfg.backendSvcs.join(" ")} ${cfg.confirmTitle}`;
  if (
    /\b(netflix|spotify|video|audio|music|stream|streaming|podcast|hls|dash|codec)\b/i.test(
      signature,
    )
  ) {
    return "media";
  }
  if (
    /\b(ai|llm|rag|agent|copilot|vector|inference|embedding|chatbot|prompt|pgvector)\b/i.test(
      signature,
    )
  ) {
    return "ai";
  }
  return "portal";
}

function buildCustomMediaDeepViews(
  cfg: ArchitectureDecisionConfig,
  inferences: string[],
): Record<ArchViewKey, ArchView> {
  const views: Record<ArchViewKey, ArchView> = structuredClone(UBER_ARCH_VIEWS);
  const ingestTitle = `${cfg.systemName} · Parallel Transcoding & Packaging Pipeline`;

  views["clients-deep"] = {
    key: "clients-deep",
    shortLabel: "Player & Cache",
    title: `Inside ${cfg.primaryPortal} · Adaptive Client Buffer & Edge Failover`,
    viewBox: "0 0 1120 560",
    frame: {
      x: 30,
      y: 30,
      w: 1060,
      h: 500,
      rx: 10,
      stroke: "#d91b5c",
      title: `${cfg.primaryPortal} (${cfg.frontendStack}) · ABR Playback Loop`,
      titleX: 560,
      titleY: 30,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 220],
          [410, 220],
        ],
        color: "#d91b5c",
      },
      {
        points: [
          [720, 220],
          [780, 220],
        ],
        color: "#00a88f",
      },
    ],
    nodes: [
      {
        id: "cm-buf",
        x: 60,
        y: 130,
        w: 280,
        h: 180,
        variant: "detail-card",
        label: "ABR Quality Controller",
        sublabel: "Throughput + Buffer Health Loop",
        color: "#d91b5c",
        glyph: "ui",
        info: "Dynamically steps quality bitrate up/down cleanly based on rolling download throughput and buffer depth.",
        specs: [
          "Zero-stall cellular downgrade",
          "Pre-fetches next 15s manifest",
        ],
      },
      {
        id: "cm-key",
        x: 410,
        y: 130,
        w: 310,
        h: 180,
        variant: "detail-card",
        label: "DRM & Signed URL Fetcher",
        sublabel: "Token + Territory Entitlement",
        color: "#147eba",
        glyph: "gw",
        info: "Obtains short-lived decryption keys and nearest edge POP URIs from control gateway.",
        specs: [
          "Time-boxed CDN token signatures",
          "Instant CDN POP fallback on 5xx",
        ],
      },
      {
        id: "cm-cache",
        x: 780,
        y: 130,
        w: 260,
        h: 180,
        variant: "detail-card",
        label: "Local Chunk & Resume Sync",
        sublabel: cfg.mfeTiles.slice(0, 3).join(" · "),
        color: "#00a88f",
        glyph: "db",
        info: "Caches hot encrypted media segments locally and checkpoints watch/listen timestamp cleanly.",
        specs: ["Offline resume within 1s", "Optimistic queue updates"],
      },
    ],
  };

  views["ingest-deep"] = {
    key: "ingest-deep",
    shortLabel: "Media Pipeline",
    title: ingestTitle,
    viewBox: "0 0 1120 560",
    frame: {
      x: 30,
      y: 30,
      w: 1060,
      h: 500,
      rx: 10,
      stroke: "#ec7211",
      title: ingestTitle,
      titleX: 560,
      titleY: 30,
      pillTitle: true,
    },
    connectors: [
      {
        points: [
          [340, 220],
          [410, 220],
        ],
        color: "#ec7211",
      },
      {
        points: [
          [720, 220],
          [780, 220],
        ],
        color: "#00a88f",
      },
    ],
    nodes: [
      {
        id: "mi-raw",
        x: 60,
        y: 130,
        w: 280,
        h: 180,
        variant: "detail-card",
        label: "Master Upload Vault",
        sublabel: "Multipart S3 + Hash Verify",
        color: "#ec7211",
        glyph: "db",
        info: "Ingests lossless studio masters concurrently via S3 transfer acceleration and verifies checksums.",
        specs: ["Resumable chunked ingest", "Compliance & fingerprint scan"],
      },
      {
        id: "mi-enc",
        x: 410,
        y: 130,
        w: 310,
        h: 180,
        variant: "detail-card",
        label: "Parallel Segment Transcoder",
        sublabel: "Multi-Bitrate Chunk Worker Fleet",
        color: "#d91b5c",
        glyph: "hex",
        info: "Splits media into tiny independent segments and transcodes multiple adaptive quality ladders in parallel.",
        specs: ["Cuts publish latency by 10x", "Generates AES/DRM manifests"],
      },
      {
        id: "mi-cdn",
        x: 780,
        y: 130,
        w: 260,
        h: 180,
        variant: "detail-card",
        label: "Origin & Edge Pre-Warm",
        sublabel: cfg.cdnEnabled ? "Global Edge POP Fanout" : "Regional Origin",
        color: "#00a88f",
        glyph: "check",
        info: "Pushes popular catalog segments to edge POP caches ahead of traffic spikes.",
        specs: [
          "Shields origin from thundering herd",
          "Sub-30ms first-byte edge hit",
        ],
      },
    ],
  };

  views["backend-deep"].frame.title =
    `Inside ${cfg.backendStack} · ${cfg.backendSvcs.join(", ")}`;
  views["db-deep"].frame.title =
    `Inside Data Tier · ${cfg.dbItems.join(" · ")}`;
  views["obs-deep"].frame.title =
    `Inside QoE & Telemetry · ${cfg.obsTools.join(" · ")}`;
  views["apigw-deep"].frame.title =
    `Inside Gateway · ${cfg.gwPolicies.join(" · ")}`;
  if (inferences.length > 0) {
    views["obs-deep"].nodes[0]?.specs.push(inferences[0]);
  }
  return views;
}

function compileMediaDualPlaneArchitecture(
  cfg: ArchitectureDecisionConfig,
  inferences: string[],
): CompiledScenarioBundle {
  const hasBroker = cfg.brokerMode !== "None";
  const hasCache = cfg.cacheMode !== "None";
  const views = buildCustomMediaDeepViews(cfg, inferences);

  const rootConnectors: ArchConnector[] = [
    // Plane 1 Ingestion
    {
      points: [
        [280, 150],
        [350, 150],
      ],
      color: "#ec7211",
    },
    {
      points: [
        [660, 150],
        [730, 150],
      ],
      color: "#00a88f",
    },
    {
      points: [
        [1050, 150],
        [1122, 150],
      ],
      color: "#d91b5c",
    },
    // Plane 2 Request Spine
    {
      points: [
        [245, 390],
        [278, 390],
      ],
      color: "#147eba",
    },
    {
      points: [
        [322, 390],
        [352, 390],
      ],
      color: "#147eba",
    },
    {
      points: [
        [402, 390],
        [435, 390],
      ],
      color: "#00a88f",
    },
    {
      points: [
        [705, 390],
        [742, 390],
      ],
      color: "#7b42bc",
    },
    ...(hasBroker
      ? [
          {
            points: [
              [900, 390],
              [938, 390],
            ] as [number, number][],
            color: "#f97316",
          },
        ]
      : []),
    // Vertical Cache + DB links
    ...(hasCache
      ? [
          {
            points: [
              [570, 475],
              [570, 520],
            ] as [number, number][],
            color: "#e11d48",
          },
        ]
      : []),
    {
      points: [
        [820, 475],
        [820, 520],
      ],
      color: "#00a88f",
    },
    // Direct Edge Stream -> Output
    {
      points: [
        [1250, 290],
        [1250, 405],
      ],
      color: "#16a34a",
    },
    {
      points: [
        [705, 330],
        [1122, 220],
      ],
      color: "#d91b5c",
      dashed: true,
    },
    {
      points: [
        [720, 610],
        [720, 668],
      ],
      color: "#7b42bc",
      dashed: true,
    },
  ];

  const nodes: ArchNode[] = [
    {
      id: "ingest-vault",
      x: 56,
      y: 92,
      w: 224,
      h: 118,
      variant: "detail-card",
      label: "Media Master Upload",
      sublabel: "Studio / Creator Source Vault",
      color: "#ec7211",
      glyph: "db",
      info: `Ingests raw masters for ${cfg.systemName} with parallel multipart uploads and hash validation.`,
      specs: ["Parallel multipart upload", "Virus + metadata verification"],
    },
    {
      id: "transcode-farm",
      x: 350,
      y: 92,
      w: 310,
      h: 118,
      variant: "detail-card",
      label: "Parallel Transcode & DRM",
      sublabel: "ABR Bitrate Ladder + Key Wrap",
      color: "#d91b5c",
      glyph: "hex",
      childView: "ingest-deep",
      info: "Transcodes raw streams into adaptive multi-bitrate chunks encrypted with DRM/AES keys.",
      specs: [
        "Shot/chunk parallel worker pool",
        "Per-title adaptive compression",
      ],
    },
    {
      id: "origin-cdn",
      x: 730,
      y: 92,
      w: 320,
      h: 118,
      variant: "detail-card",
      label: cfg.cdnEnabled
        ? "Global Edge CDN Origin"
        : "Regional Media Origin",
      sublabel: "Packaged Chunks + Pre-Warm Push",
      color: "#00a88f",
      glyph: "db",
      info: "Origin package store pushing viral top-catalog segments onto global edge POP caches.",
      specs: [
        "Zero origin spike on release day",
        "Byte-range cached manifests",
      ],
    },
    {
      id: "user-app",
      x: 56,
      y: 305,
      w: 189,
      h: 170,
      variant: "detail-card",
      label: cfg.primaryPortal,
      sublabel: `${cfg.frontendStack} · ABR Client`,
      color: "#147eba",
      glyph: "ui",
      childView: "clients-deep",
      info: `${cfg.primaryPortal} built on ${cfg.frontendStack}, executing adaptive bitrate selection & local cache hits.`,
      specs: cfg.mfeTiles.slice(0, 3),
    },
    {
      id: "lb",
      x: 278,
      y: 298,
      w: 44,
      h: 185,
      variant: "vbar",
      label: cfg.lbChoice,
      sublabel: "Edge LB",
      color: "#ec7211",
      glyph: "lb",
      info: `${cfg.lbChoice} distributes regional control traffic cleanly with zero-drop drain.`,
      specs: ["GeoDNS + Anycast edge routing", "TLS 1.3 zero-RTT"],
    },
    {
      id: "apigw",
      x: 352,
      y: 298,
      w: 50,
      h: 185,
      variant: "vbar",
      label: "API Gateway",
      sublabel: "Auth + Geo",
      color: "#d91b5c",
      glyph: "gw",
      childView: "apigw-deep",
      info: `Gateway enforcing ${cfg.gwPolicies.join(", ")} and regional content licensing.`,
      specs: cfg.gwPolicies.slice(0, 3),
    },
    {
      id: "backend",
      x: 435,
      y: 305,
      w: 270,
      h: 170,
      variant: "backend-grid",
      label: cfg.backendStack,
      sublabel: cfg.backendSvcs.join(" · "),
      tiles: cfg.backendSvcs.slice(0, 6),
      color: "#00a88f",
      glyph: "hex",
      childView: "backend-deep",
      info: `${cfg.backendStack} domain microservices handling catalog, playback keys, personalization & billing.`,
      specs: [`Runtime: ${cfg.backendStack}`, ...inferences.slice(0, 1)],
    },
    {
      id: "steering",
      x: 742,
      y: 305,
      w: 158,
      h: 170,
      variant: "detail-card",
      label: "Steering & Reco",
      sublabel: "Edge POP + Taste Ranker",
      color: "#7b42bc",
      glyph: "check",
      info: "Selects optimal edge delivery nodes by live ISP latency and computes real-time recommendations.",
      specs: ["Latency-scored POP picker", "Real-time skip/watch feedback"],
    },
    ...(hasBroker
      ? [
          {
            id: "kafka-rmq",
            x: 938,
            y: 298,
            w: 54,
            h: 185,
            variant: "vbar" as const,
            label: cfg.brokerMode,
            sublabel: "Telemetry Log",
            color: "#f97316",
            glyph: "pipe" as const,
            childView: "async-deep" as const,
            info: `${cfg.brokerMode} captures high-volume play beacons, impressions & billing events.`,
            specs: cfg.queueRules.slice(0, 3),
          },
        ]
      : []),
    ...(hasCache
      ? [
          {
            id: "cache",
            x: 435,
            y: 520,
            w: 270,
            h: 92,
            variant: "detail-card" as const,
            label: `Hot Cache (${cfg.cacheMode})`,
            sublabel: "Session · Catalog · Rate Windows",
            color: "#e11d48",
            glyph: "db" as const,
            childView: "cache-deep" as const,
            info: `Cache tier (${cfg.cacheMode}) serving viral metadata and playback bookmarks in sub-ms.`,
            specs: ["Singleflight stampede shield", "98%+ edge/cache hit rate"],
          },
        ]
      : []),
    {
      id: "database",
      x: 742,
      y: 520,
      w: 318,
      h: 92,
      variant: "detail-card",
      label: cfg.dbItems.slice(0, 3).join(" + "),
      sublabel: "Catalog · Telemetry · Entitlements",
      color: "#00a88f",
      glyph: "db",
      childView: "db-deep",
      info: `Polyglot media storage: ${cfg.dbItems.join(", ")}.`,
      specs: inferences.slice(0, 2),
    },
    {
      id: "driver-portal",
      x: 1122,
      y: 92,
      w: 256,
      h: 198,
      variant: "detail-card",
      label: cfg.secondaryPortal,
      sublabel: cfg.secondaryState,
      color: "#d91b5c",
      glyph: "pipe",
      childView: "driver-deep",
      info: `${cfg.secondaryPortal} handles heavy media chunk delivery outside core control services.`,
      specs: ["Zero backend hop during stream", "Direct TLS chunk transfer"],
    },
    {
      id: "ride-confirmed",
      x: 1122,
      y: 405,
      w: 256,
      h: 202,
      variant: "detail-card",
      label: cfg.confirmTitle,
      sublabel: cfg.confirmSub,
      color: "#5a9e2f",
      glyph: "check",
      info: `${cfg.confirmTitle}: ${cfg.confirmSub}`,
      specs: ["Continuous ABR adaptation", "Live heartbeat telemetry synced"],
    },
    {
      id: "observability",
      x: 56,
      y: 668,
      w: 1322,
      h: 100,
      variant: "obs-strip",
      label: "QoE & Telemetry Observability",
      sublabel: cfg.obsTools.join(" · "),
      tiles: cfg.obsTools.slice(0, 4),
      color: "#7b42bc",
      glyph: "eye",
      childView: "obs-deep",
      info: `Tracks rebuffer % and p99 latencies across ${cfg.obsTools.join(", ")}.`,
      specs: [
        "Correlates client stalls with edge POPs",
        "SLO Burn-Rate alerting",
      ],
    },
  ];

  views.root = {
    key: "root",
    shortLabel: `${cfg.systemName.split(" ")[0]} Dual-Plane`,
    title: `${cfg.systemName} · Dual-Plane Ingestion, Control & Edge Streaming`,
    viewBox: "0 0 1440 820",
    frame: {
      x: 20,
      y: 24,
      w: 1400,
      h: 774,
      rx: 10,
      stroke: "#d91b5c",
      title: `${cfg.systemName} (Dual-Plane Media Architecture)`,
      titleX: 720,
      titleY: 24,
      pillTitle: true,
    },
    tiers: [
      {
        x: 38,
        y: 54,
        w: 1040,
        h: 192,
        title:
          "PLANE 1: OFFLINE MASTER INGESTION, TRANSCODING & ORIGIN PRE-WARM",
        color: "#ec7211",
      },
      {
        x: 38,
        y: 262,
        w: 1040,
        h: 365,
        title:
          "PLANE 2: CONTROL GATEWAY, MICROSERVICES, STEERING & EVENT PIPELINE",
        color: "#147eba",
      },
      {
        x: 1098,
        y: 54,
        w: 304,
        h: 573,
        title: "PLANE 3: ZERO-BACKEND EDGE STREAMING PLANE",
        color: "#d91b5c",
      },
      {
        x: 38,
        y: 642,
        w: 1364,
        h: 140,
        title: "PLANE 4: PLAYBACK QoE, REBUFFER TRACKING & OBSERVABILITY",
        color: "#7b42bc",
      },
    ],
    connectors: rootConnectors,
    nodes,
  };

  return {
    views,
    flows: {
      none: { label: "Explore Mode", steps: [] },
      stream: {
        label: `Flow: ${cfg.primaryPortal} -> Steering -> ${cfg.confirmTitle}`,
        steps: [
          {
            nodeId: "user-app",
            note: `1. ${cfg.primaryPortal} opens session & requests manifest.`,
          },
          {
            nodeId: "lb",
            note: `2. ${cfg.lbChoice} routes to lowest-RTT regional cluster.`,
          },
          {
            nodeId: "apigw",
            note: `3. API Gateway verifies ${cfg.gwPolicies.slice(0, 2).join(" & ")}.`,
          },
          {
            nodeId: "backend",
            note: `4. ${cfg.backendStack} authorizes playback & metadata.`,
          },
          {
            nodeId: "steering",
            note: "5. Steering picks healthiest edge POP near subscriber.",
          },
          {
            nodeId: "driver-portal",
            note: `6. ${cfg.secondaryPortal} streams heavy chunks straight to client.`,
          },
          {
            nodeId: "ride-confirmed",
            note: `7. ${cfg.confirmTitle}: ${cfg.confirmSub}.`,
          },
        ],
      },
      ingest: {
        label: "Flow: Media Upload -> Parallel Transcode -> CDN Pre-Warm",
        steps: [
          {
            nodeId: "ingest-vault",
            note: "1. Creator uploads raw master to S3 ingestion vault.",
          },
          {
            nodeId: "transcode-farm",
            note: "2. Parallel worker fleet slices and encodes ABR quality tiers.",
          },
          {
            nodeId: "origin-cdn",
            note: "3. Origin packages manifests and pre-warms hot edge POPs.",
          },
        ],
      },
    },
  };
}

function compileAiPipelineArchitecture(
  cfg: ArchitectureDecisionConfig,
  inferences: string[],
): CompiledScenarioBundle {
  const hasBroker = cfg.brokerMode !== "None";
  const views = structuredClone(UBER_ARCH_VIEWS);
  views["backend-deep"].frame.title =
    `Inside AI Orchestrator · ${cfg.backendSvcs.join(", ")}`;
  views["db-deep"].frame.title =
    `Inside Vector & State Store · ${cfg.dbItems.join(" · ")}`;
  views["obs-deep"].frame.title =
    `Inside LLM Eval & Observability · ${cfg.obsTools.join(" · ")}`;

  const rootConnectors: ArchConnector[] = [
    // Plane 1 RAG Indexing
    {
      points: [
        [280, 150],
        [350, 150],
      ],
      color: "#ec7211",
    },
    {
      points: [
        [660, 150],
        [730, 150],
      ],
      color: "#7b42bc",
    },
    // Plane 2 Inference Spine
    {
      points: [
        [245, 390],
        [278, 390],
      ],
      color: "#147eba",
    },
    {
      points: [
        [322, 390],
        [352, 390],
      ],
      color: "#147eba",
    },
    {
      points: [
        [402, 390],
        [435, 390],
      ],
      color: "#7b42bc",
    },
    {
      points: [
        [720, 390],
        [760, 390],
      ],
      color: "#00a88f",
    },
    ...(hasBroker
      ? [
          {
            points: [
              [920, 390],
              [960, 390],
            ] as [number, number][],
            color: "#f97316",
          },
        ]
      : []),
    // Orchestrator -> Semantic Cache & DB & Vector Store
    {
      points: [
        [578, 305],
        [578, 210],
      ],
      color: "#7b42bc",
      dashed: true,
    },
    {
      points: [
        [578, 475],
        [578, 520],
      ],
      color: "#e11d48",
    },
    {
      points: [
        [840, 475],
        [840, 520],
      ],
      color: "#00a88f",
    },
    // Orchestrator -> SSE Streamer -> Final Cited Output
    {
      points: [
        [720, 330],
        [1122, 200],
      ],
      color: "#1db954",
      dashed: true,
    },
    {
      points: [
        [1250, 290],
        [1250, 405],
      ],
      color: "#5a9e2f",
    },
    {
      points: [
        [720, 610],
        [720, 668],
      ],
      color: "#7b42bc",
      dashed: true,
    },
  ];

  const nodes: ArchNode[] = [
    {
      id: "rag-docs",
      x: 56,
      y: 92,
      w: 224,
      h: 118,
      variant: "detail-card",
      label: "Knowledge Sources & Connectors",
      sublabel: "Docs · Slack · Repos · DB Sync",
      color: "#ec7211",
      glyph: "db",
      info: "Continuously syncs workspace files, tickets & codebases via incremental webhooks.",
      specs: [
        "Incremental SHA hash delta sync",
        "ACL permission tags preserved",
      ],
    },
    {
      id: "rag-embed",
      x: 350,
      y: 92,
      w: 310,
      h: 118,
      variant: "detail-card",
      label: "PII Redact + Semantic Chunker",
      sublabel: "Token Windows -> Batch Embeddings",
      color: "#d91b5c",
      glyph: "hex",
      info: "Strips secrets/PII via DLP scanners before splitting text into overlapping semantic chunks for vectorization.",
      specs: ["Regex + NER secret redaction", "Batch GPU embedding throughput"],
    },
    {
      id: "rag-vector",
      x: 730,
      y: 92,
      w: 320,
      h: 118,
      variant: "detail-card",
      label: "Hybrid Vector + BM25 Index",
      sublabel: "HNSW Cosine + Metadata ACL Filter",
      color: "#7b42bc",
      glyph: "db",
      childView: "db-deep",
      info: "Combines dense HNSW vector similarity with sparse BM25 keyword boost and document-level ACL filters.",
      specs: [
        "Pre-filters by tenant_id & role",
        "Reranks top-40 down to top-8 context",
      ],
    },
    {
      id: "user-app",
      x: 56,
      y: 305,
      w: 189,
      h: 170,
      variant: "detail-card",
      label: cfg.primaryPortal,
      sublabel: `${cfg.frontendStack} · Streaming UI`,
      color: "#147eba",
      glyph: "ui",
      childView: "clients-deep",
      info: `${cfg.primaryPortal} built with ${cfg.frontendStack}, rendering token-by-token markdown & tool cards.`,
      specs: cfg.mfeTiles.slice(0, 3),
    },
    {
      id: "lb",
      x: 278,
      y: 298,
      w: 44,
      h: 185,
      variant: "vbar",
      label: cfg.lbChoice,
      sublabel: "Edge LB",
      color: "#ec7211",
      glyph: "lb",
      info: `${cfg.lbChoice} terminates TLS 1.3 cleanly with sticky long-lived SSE stream keepalives.`,
      specs: ["Long-timeout SSE streams", "Multi-region health check"],
    },
    {
      id: "apigw",
      x: 352,
      y: 298,
      w: 50,
      h: 185,
      variant: "vbar",
      label: "AI Token Gateway",
      sublabel: "Quota + DLP",
      color: "#d91b5c",
      glyph: "gw",
      childView: "apigw-deep",
      info: `AI Gateway enforces per-tenant token-per-minute limits, ${cfg.gwPolicies.join(", ")} & prompt-injection guards.`,
      specs: ["Token bucket per org/seat", "Automatic provider fallback"],
    },
    {
      id: "backend",
      x: 435,
      y: 305,
      w: 285,
      h: 170,
      variant: "backend-grid",
      label: `Agent Core (${cfg.backendStack})`,
      sublabel: cfg.backendSvcs.join(" · "),
      tiles: cfg.backendSvcs.slice(0, 6),
      color: "#7b42bc",
      glyph: "hex",
      childView: "backend-deep",
      info: `${cfg.backendStack} executes RAG retrieval, tool-calling loops, structured output checks & quota metering.`,
      specs: [
        "Deterministic tool schema checks",
        "Context window token packer",
      ],
    },
    {
      id: "model-router",
      x: 760,
      y: 305,
      w: 160,
      h: 170,
      variant: "detail-card",
      label: "Model Router & Guardrails",
      sublabel: "Fast vs Frontier Fallback",
      color: "#00a88f",
      glyph: "check",
      info: "Routes simple lookups to low-latency models and complex reasoning to frontier LLMs with schema guards.",
      specs: ["Circuit breaker on provider 429", "Citation grounding check"],
    },
    ...(hasBroker
      ? [
          {
            id: "kafka-rmq",
            x: 960,
            y: 298,
            w: 54,
            h: 185,
            variant: "vbar" as const,
            label: cfg.brokerMode,
            sublabel: "Async Jobs",
            color: "#f97316",
            glyph: "pipe" as const,
            childView: "async-deep" as const,
            info: `${cfg.brokerMode} drives background document re-indexing, batch evals & webhook triggers.`,
            specs: cfg.queueRules.slice(0, 3),
          },
        ]
      : []),
    {
      id: "cache",
      x: 435,
      y: 520,
      w: 285,
      h: 92,
      variant: "detail-card",
      label: `Semantic Cache (${cfg.cacheMode})`,
      sublabel: "Prompt Similarity Hit + Token Ledger",
      color: "#e11d48",
      glyph: "db",
      childView: "cache-deep",
      info: "Returns cached answers for high-similarity FAQ prompts cleanly and maintains atomic tenant token counters.",
      specs: ["Cuts LLM spend by 25-40%", "Atomic Lua token budget decrement"],
    },
    {
      id: "database",
      x: 760,
      y: 520,
      w: 300,
      h: 92,
      variant: "detail-card",
      label: cfg.dbItems.slice(0, 3).join(" + "),
      sublabel: cfg.paymentsOn
        ? `Chat State · Billing (${cfg.paymentLabel})`
        : "Threads · Audit · Prompts",
      color: "#00a88f",
      glyph: "db",
      childView: "db-deep",
      info: `Stores conversation history, feedback & usage billing cleanly in ${cfg.dbItems.join(", ")}.`,
      specs: inferences.slice(0, 2),
    },
    {
      id: "driver-portal",
      x: 1122,
      y: 92,
      w: 256,
      h: 198,
      variant: "detail-card",
      label: cfg.secondaryPortal,
      sublabel: cfg.secondaryState,
      color: "#1db954",
      glyph: "pipe",
      childView: "driver-deep",
      info: `${cfg.secondaryPortal} delivers real-time SSE token chunks and structured tool approvals back to the client.`,
      specs: ["Zero-buffer SSE chunk flush", "Pause/stop generation signal"],
    },
    {
      id: "ride-confirmed",
      x: 1122,
      y: 405,
      w: 256,
      h: 202,
      variant: "detail-card",
      label: cfg.confirmTitle,
      sublabel: cfg.confirmSub,
      color: "#5a9e2f",
      glyph: "check",
      info: `${cfg.confirmTitle}: ${cfg.confirmSub}`,
      specs: [
        "Verified inline source citations",
        "Token cost metered per turn",
      ],
    },
    {
      id: "observability",
      x: 56,
      y: 668,
      w: 1322,
      h: 100,
      variant: "obs-strip",
      label: "LLM Eval, TTFT Latency & Token Cost Observability",
      sublabel: cfg.obsTools.join(" · "),
      tiles: cfg.obsTools.slice(0, 4),
      color: "#7b42bc",
      glyph: "eye",
      childView: "obs-deep",
      info: `Measures Time-to-First-Token (TTFT), hallucination guard triggers & per-org spend in ${cfg.obsTools.join(", ")}.`,
      specs: [
        "Tracks TTFT & tokens/sec SLOs",
        "Logs prompt/completion trace hashes",
      ],
    },
  ];

  views.root = {
    key: "root",
    shortLabel: `${cfg.systemName.split(" ")[0]} AI Plane`,
    title: `${cfg.systemName} · RAG Ingestion, AI Gateway & Token Streaming`,
    viewBox: "0 0 1440 820",
    frame: {
      x: 20,
      y: 24,
      w: 1400,
      h: 774,
      rx: 10,
      stroke: "#7b42bc",
      title: `${cfg.systemName} (RAG + Async AI Inference Architecture)`,
      titleX: 720,
      titleY: 24,
      pillTitle: true,
    },
    tiers: [
      {
        x: 38,
        y: 54,
        w: 1040,
        h: 192,
        title:
          "PLANE 1: DOCUMENT CONNECTORS, PII REDACTION & HYBRID VECTOR INDEXING",
        color: "#ec7211",
      },
      {
        x: 38,
        y: 262,
        w: 1040,
        h: 365,
        title:
          "PLANE 2: AI GATEWAY, AGENT ORCHESTRATOR, GUARDRAILS & SEMANTIC CACHE",
        color: "#7b42bc",
      },
      {
        x: 1098,
        y: 54,
        w: 304,
        h: 573,
        title: "PLANE 3: REAL-TIME SSE TOKEN STREAM & OUTPUT",
        color: "#1db954",
      },
      {
        x: 38,
        y: 642,
        w: 1364,
        h: 140,
        title: "PLANE 4: LLM EVAL, TTFT SLOs & TOKEN COST OBSERVABILITY",
        color: "#147eba",
      },
    ],
    connectors: rootConnectors,
    nodes,
  };

  return {
    views,
    flows: {
      none: { label: "Explore Mode", steps: [] },
      inference: {
        label: `Flow: ${cfg.primaryPortal} -> RAG Retrieval -> ${cfg.confirmTitle}`,
        steps: [
          {
            nodeId: "user-app",
            note: `1. ${cfg.primaryPortal} opens SSE session with prompt & tenant auth.`,
          },
          {
            nodeId: "apigw",
            note: "2. AI Token Gateway verifies org TPM quota & runs injection checks.",
          },
          {
            nodeId: "cache",
            note: "3. Semantic Cache checks for near-identical cached response first.",
          },
          {
            nodeId: "rag-vector",
            note: "4. Hybrid Vector + BM25 index pulls ACL-filtered context chunks.",
          },
          {
            nodeId: "backend",
            note: `5. ${cfg.backendStack} orchestrates tool calls & LLM streaming.`,
          },
          {
            nodeId: "driver-portal",
            note: `6. ${cfg.secondaryPortal} flushes tokens cleanly over SSE.`,
          },
          {
            nodeId: "ride-confirmed",
            note: `7. ${cfg.confirmTitle}: ${cfg.confirmSub}.`,
          },
        ],
      },
      indexing: {
        label: "Flow: Knowledge Sync -> PII Redaction -> Hybrid Vector Index",
        steps: [
          {
            nodeId: "rag-docs",
            note: "1. Connector webhooks ingest changed workspace documents.",
          },
          {
            nodeId: "rag-embed",
            note: "2. DLP strips secrets before batch embedding generation.",
          },
          {
            nodeId: "rag-vector",
            note: "3. Vector index upserts HNSW chunks with tenant ACL filters.",
          },
        ],
      },
    },
  };
}

export function compileArchitectureFromConfig(
  cfg: ArchitectureDecisionConfig,
): CompiledScenarioBundle {
  const archetype = detectTopologyArchetype(cfg);
  const inferences = inferGraphDecisions(cfg);

  if (archetype === "media") {
    return compileMediaDualPlaneArchitecture(cfg, inferences);
  }
  if (archetype === "ai") {
    return compileAiPipelineArchitecture(cfg, inferences);
  }

  const hasBroker = cfg.brokerMode !== "None";
  const hasCache = cfg.cacheMode !== "None";

  const rootConnectors: ArchConnector[] = [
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
  ];

  if (hasBroker) {
    rootConnectors.push(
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
    );
  }
  if (hasCache) {
    if (hasBroker) {
      rootConnectors.push({
        points: [
          [935, 325],
          [935, 225],
        ],
      });
    } else {
      rootConnectors.push({
        points: [
          [680, 325],
          [680, 180],
          [800, 180],
        ],
      });
    }
    rootConnectors.push({
      points: [
        [800, 180],
        [670, 180],
      ],
    });
  } else {
    rootConnectors.push({
      points: [
        [594, 310],
        [594, 215],
      ],
    });
  }
  if (cfg.paymentsOn) {
    if (hasBroker) {
      rootConnectors.push({
        points: [
          [1000, 445],
          [1000, 560],
          [580, 560],
        ],
      });
    }
    rootConnectors.push({
      points: [
        [385, 455],
        [385, 525],
      ],
    });
  }

  rootConnectors.push({
    points: [
      [680, 348],
      [1148, 348],
      [1148, 220],
    ],
  });
  if (hasBroker) {
    rootConnectors.push({
      points: [
        [1055, 385],
        [1170, 385],
        [1170, 335],
      ],
    });
  }
  rootConnectors.push({
    points: [
      [1275, 335],
      [1275, 455],
    ],
  });

  const rootNodes: ArchNode[] = [
    {
      id: "user-app",
      x: 42,
      y: 310,
      w: 80,
      h: 155,
      variant: "user-app",
      label: cfg.primaryPortal,
      sublabel: cfg.cdnEnabled ? "CDN + User" : "User Profile",
      color: "#147eba",
      glyph: "phone",
      childView: "clients-deep",
      info: `Primary user entry point (${cfg.primaryPortal}) for ${cfg.systemName} (${cfg.scaleTier} scale).`,
      specs: [
        cfg.cdnEnabled
          ? "GeoDNS + Edge CDN + WAF active"
          : "Direct regional ingress",
        `Built cleanly with ${cfg.frontendStack}`,
      ],
    },
    {
      id: "lb",
      x: 148,
      y: 295,
      w: 42,
      h: 185,
      variant: "vbar",
      label: cfg.lbChoice,
      sublabel: "Edge LB",
      color: "#ec7211",
      glyph: "lb",
      childView: "lb-deep",
      info: `Edge Load Balancer (${cfg.lbChoice}) spreading traffic with zero-drop SIGTERM drain.`,
      specs: ["L4 ECMP + TLS 1.3", "Least Connections routing"],
    },
    {
      id: "apigw",
      x: 220,
      y: 295,
      w: 42,
      h: 185,
      variant: "vbar",
      label: "API Gateway",
      sublabel: "Policy Gate",
      color: "#d91b5c",
      glyph: "gw",
      childView: "apigw-deep",
      info: `Enforces ${cfg.gwPolicies.join(", ")} before traffic hits ${cfg.backendStack}.`,
      specs: cfg.gwPolicies.slice(0, 3),
    },
    {
      id: "react-mfe",
      x: 292,
      y: 310,
      w: 186,
      h: 145,
      variant: "mfe-grid",
      label: cfg.frontendStack,
      sublabel: cfg.mfeTiles.join(" · "),
      tiles: cfg.mfeTiles.slice(0, 8),
      color: "#147eba",
      glyph: "ui",
      childView: "mfe-deep",
      info: `Frontend layer powered by ${cfg.frontendStack}. Hosts ${cfg.mfeTiles.join(", ")} modules independently.`,
      specs: [
        `Framework: ${cfg.frontendStack}`,
        "Independent micro-app shells",
      ],
    },
    {
      id: "backend",
      x: 508,
      y: 310,
      w: 172,
      h: 145,
      variant: "backend-grid",
      label: cfg.backendStack,
      sublabel: cfg.backendSvcs.join(" · "),
      tiles: cfg.backendSvcs.slice(0, 6),
      color: "#00a88f",
      glyph: "hex",
      childView: "backend-deep",
      info: `Core Backend powered by ${cfg.backendStack}. Services: ${cfg.backendSvcs.join(", ")}.`,
      specs: [
        `Runtime: ${cfg.backendStack}`,
        `Scale Tier: ${cfg.scaleTier.toUpperCase()}`,
        ...(cfg.hierarchyNodes?.slice(0, 2) ?? []),
      ],
    },
  ];

  if (hasBroker) {
    rootNodes.push(
      {
        id: "kafka-rmq",
        x: 708,
        y: 295,
        w: 54,
        h: 185,
        variant: "vbar",
        label: cfg.brokerMode,
        sublabel: "Async Broker",
        color: "#ec7211",
        glyph: "pipe",
        childView: "async-deep",
        info: `${cfg.brokerMode} decouples high-throughput streams & worker jobs cleanly.`,
        specs: ["Partitioned log & worker routing", "Manual ACK durability"],
      },
      {
        id: "queue-strat",
        x: 792,
        y: 325,
        w: 263,
        h: 120,
        variant: "queue-grid",
        label: "Queue Strategy",
        sublabel: cfg.queueRules.join(" · "),
        tiles: cfg.queueRules.slice(0, 4),
        color: "#7b42bc",
        glyph: "pipe",
        childView: "queue-deep",
        info: `Enforces ${cfg.queueRules.join(", ")} across async consumers.`,
        specs: inferences.slice(0, 2),
      },
    );
  }

  if (hasCache) {
    rootNodes.push({
      id: "cache",
      x: 800,
      y: 122,
      w: 265,
      h: 103,
      variant: "cache-dual",
      label: `Cache (${cfg.cacheMode})`,
      sublabel: cfg.cacheMode,
      tiles: cfg.cacheMode.split("+").map((s) => s.trim()),
      color: "#ec7211",
      glyph: "db",
      childView: "cache-deep",
      info: `Cache layer (${cfg.cacheMode}) shields primary storage with Singleflight & Bloom guards.`,
      specs: ["Cuts read DB traffic by >90%", "Jittered TTL stops stampedes"],
    });
  }

  rootNodes.push(
    {
      id: "database",
      x: 300,
      y: 145,
      w: 370,
      h: 68,
      variant: "db-bar",
      label: "Database",
      sublabel: cfg.dbItems.join(" · "),
      tiles: cfg.dbItems.slice(0, 4),
      color: "#00a88f",
      glyph: "db",
      childView: "db-deep",
      info: `Polyglot storage layer combining ${cfg.dbItems.join(", ")}.`,
      specs: [
        cfg.scaleTier === "global"
          ? "PgBouncer 10K->100 pool + WAL Replicas"
          : "ACID Primary + Scheduled Snapshots",
        ...inferences.slice(0, 1),
      ],
    },
    ...(cfg.paymentsOn
      ? [
          {
            id: "payment-gw",
            x: 310,
            y: 525,
            w: 270,
            h: 64,
            variant: "payment-bar" as const,
            label: "Payment Gateway",
            sublabel: cfg.paymentLabel,
            color: "#5a9e2f",
            glyph: "pay" as const,
            childView: "payment-deep" as const,
            info: `${cfg.paymentLabel} guarded by Idempotency-Key locks & Outbox.`,
            specs: [
              "Zero double-charge protection",
              "Immutable double-entry ledger",
            ],
          },
        ]
      : []),
    {
      id: "observability",
      x: 230,
      y: 635,
      w: 670,
      h: 135,
      variant: "obs-strip",
      label: "Observability Layer",
      sublabel: cfg.obsTools.join(" · "),
      tiles: cfg.obsTools.slice(0, 4),
      color: "#147eba",
      glyph: "eye",
      childView: "obs-deep",
      info: `Telemetry plane unifying ${cfg.obsTools.join(", ")} with trace correlation.`,
      specs: ["W3C traceparent end-to-end", "SLO Burn-Rate alerting"],
    },
    {
      id: "driver-portal",
      x: 1142,
      y: 120,
      w: 266,
      h: 215,
      variant: "driver-portal",
      label: cfg.secondaryPortal,
      sublabel: cfg.secondaryState,
      tiles: [
        "Responder Profile Svc",
        cfg.secondaryState,
        "Responder Device",
        "Confirms & executes task",
      ],
      color: "#00a88f",
      glyph: "phone",
      childView: "driver-deep",
      info: `${cfg.secondaryPortal} receives live work and advances through ${cfg.secondaryState}.`,
      specs: [
        `Lifecycle: ${cfg.secondaryState}`,
        "Connected via persistent edge channel",
      ],
    },
    {
      id: "ride-confirmed",
      x: 1142,
      y: 455,
      w: 266,
      h: 170,
      variant: "ride-confirmed",
      label: "Confirmation Device",
      sublabel: cfg.confirmSub,
      tiles: [cfg.confirmTitle, cfg.confirmSub],
      color: "#5a9e2f",
      glyph: "check",
      info: `${cfg.confirmTitle}: ${cfg.confirmSub}`,
      specs: ["WebSocket + Push real-time sync", "End-to-end trace completed"],
    },
  );

  // Clone base Uber deep subviews and customize headers/cards smoothly for the active config
  const views: Record<ArchViewKey, ArchView> = structuredClone(UBER_ARCH_VIEWS);
  views.root = {
    key: "root",
    shortLabel: `${cfg.systemName.split(" ")[0]} HLD`,
    title: `${cfg.systemName} · Multi-Tier Portal Architecture`,
    viewBox: "0 0 1440 820",
    frame: {
      x: 24,
      y: 26,
      w: 1090,
      h: 765,
      rx: 8,
      stroke: "var(--arch-line)",
      title: cfg.systemName,
      titleX: 565,
      titleY: 26,
      pillTitle: true,
    },
    extraLines: [{ x1: 50, y1: 615, x2: 1085, y2: 615 }],
    connectors: rootConnectors,
    nodes: rootNodes,
  };

  // Customize deep subviews titles/summaries to match the user's chosen tech stack!
  views["clients-deep"].frame.title =
    `${cfg.primaryPortal} (${cfg.frontendStack}) · Multi-Tier Client Portal`;
  views["mfe-deep"].frame.title =
    `Inside ${cfg.frontendStack} · ${cfg.mfeTiles.slice(0, 4).join(", ")}`;
  views["backend-deep"].frame.title =
    `Inside ${cfg.backendStack} · ${cfg.backendSvcs.join(", ")}`;
  views["driver-deep"].frame.title =
    `Inside ${cfg.secondaryPortal} · ${cfg.secondaryState}`;

  const flowSteps: { nodeId: string; note: string }[] = [
    {
      nodeId: "user-app",
      note: `1. ${cfg.primaryPortal} sends request via ${cfg.frontendStack}.`,
    },
    {
      nodeId: "lb",
      note: `2. ${cfg.lbChoice} distributes traffic safely with SIGTERM drain.`,
    },
    {
      nodeId: "apigw",
      note: `3. API Gateway verifies ${cfg.gwPolicies.slice(0, 2).join(" & ")}.`,
    },
    {
      nodeId: "react-mfe",
      note: `4. ${cfg.frontendStack} dispatches payload to backend.`,
    },
    {
      nodeId: "backend",
      note: `5. ${cfg.backendStack} processes ${cfg.backendSvcs.slice(0, 3).join(", ")}.`,
    },
    ...(hasBroker
      ? [
          {
            nodeId: "kafka-rmq",
            note: `6. ${cfg.brokerMode} publishes async domain events.`,
          },
          {
            nodeId: "queue-strat",
            note: `7. Queue Strategy enforces ${cfg.queueRules.join(", ")}.`,
          },
        ]
      : []),
    ...(hasCache
      ? [
          {
            nodeId: "cache",
            note: `8. Cache (${cfg.cacheMode}) accelerates hot reads/leases.`,
          },
        ]
      : []),
    {
      nodeId: "database",
      note: `9. Database commits canonical state across ${cfg.dbItems.join(", ")}.`,
    },
    ...(cfg.paymentsOn
      ? [
          {
            nodeId: "payment-gw",
            note: `10. Payment Gateway runs ${cfg.paymentLabel}.`,
          },
        ]
      : []),
    {
      nodeId: "driver-portal",
      note: `11. ${cfg.secondaryPortal} executes ${cfg.secondaryState}.`,
    },
    {
      nodeId: "ride-confirmed",
      note: `12. ${cfg.confirmTitle}: ${cfg.confirmSub}`,
    },
  ];

  return {
    views,
    flows: {
      none: { label: "Explore Mode", steps: [] },
      book: {
        label: `Flow: ${cfg.primaryPortal} -> ${cfg.confirmTitle}`,
        steps: flowSteps,
      },
      obs: {
        label: `Flow: Telemetry (${cfg.obsTools.slice(0, 3).join(", ")})`,
        steps: [
          {
            nodeId: "apigw",
            note: "1. API Gateway injects W3C traceparent header.",
          },
          {
            nodeId: "backend",
            note: `2. ${cfg.backendStack} emits latency histograms & spans.`,
          },
          {
            nodeId: "observability",
            note: `3. ${cfg.obsTools.join(", ")} surface SLO alerts.`,
          },
        ],
      },
    },
  };
}

export const BUILTIN_SCENARIOS: BuiltinScenarioItem[] = [
  {
    id: "uber",
    icon: "🚕",
    title: "Uber Ride-Sharing System Design",
    tagline:
      "Your canonical hand-drawn portal layout: Dispatch, H3 Geo, Kafka/RMQ, Cache/DB, Ledger, Observability & Driver App.",
    chips: [
      "React MFE + Go/gRPC",
      "H3 Spatial Dispatch",
      "Redis + PG + Scylla",
      "Driver Confirm",
    ],
    getBundle: () => ({
      views: UBER_ARCH_VIEWS,
      flows: UBER_FLOWS,
    }),
  },
  {
    id: "netflix",
    icon: "🎬",
    title: "Netflix Global Video Streaming",
    tagline:
      "4-Plane Dual Architecture: Studio 8K Cosmos ABR Encoding, Zuul 2 + Spring Boot + Steering, Direct ISP OpenConnect 4K HDR Data Plane & Atlas/Chaos SRE.",
    chips: [
      "Cosmos Parallel ABR",
      "Zuul 2 + Spring Boot",
      "OpenConnect ISP Edge",
      "Atlas + Chaos Monkey",
    ],
    config: NETFLIX_CONFIG,
    getBundle: () => ({
      views: NETFLIX_ARCH_VIEWS,
      flows: NETFLIX_FLOWS,
    }),
  },
  {
    id: "spotify",
    icon: "🎵",
    title: "Spotify Music & Audio Mesh",
    tagline:
      "4-Plane Audio Ecosystem: AcoustID Copyright + Ogg/FLAC Transcode, Binary AP + CRDT Playlists + FAISS Vector RecSys, Kafka 30s Royalty Pipeline & Spotify Connect Handoff.",
    chips: [
      "AcoustID + Ogg/FLAC",
      "CRDT + FAISS RecSys",
      "30s Royalty Kafka",
      "Spotify Connect Sync",
    ],
    config: SPOTIFY_CONFIG,
    getBundle: () => ({
      views: SPOTIFY_ARCH_VIEWS,
      flows: SPOTIFY_FLOWS,
    }),
  },
];
