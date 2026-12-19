import { useMemo, useState } from "react";
import { getHierarchyNodesForStep } from "@/data/designSystemGraphData";
import {
  type ArchitectureDecisionConfig,
  BUILDER_STARTERS,
  inferGraphDecisions,
  PIPELINE_STEPS,
  parsePromptToConfig,
  type ScaleTier,
} from "@/lib/architectureSynthesizer";
import { soundEffects } from "@/lib/soundEffects";

interface ArchitectureBuilderModalProps {
  initialConfig?: ArchitectureDecisionConfig;
  initialStep?: number;
  saving?: boolean;
  onClose: () => void;
  onGenerate: (cfg: ArchitectureDecisionConfig) => Promise<void> | void;
}

const FRONTEND_STACKS = [
  "React Micro Frontend",
  "Angular MFE (Nx)",
  "Next.js SSR + MFE",
  "Vue 3 / Nuxt",
  "Flutter / Native App",
] as const;

const ALL_MFE_TILES = [
  "Map",
  "Book",
  "Menu",
  "Catalog",
  "Search",
  "Cart",
  "Fare",
  "Track",
  "Pay",
  "Chat",
  "Orders",
  "Admin",
] as const;

const LB_OPTIONS = [
  "L4 ECMP + Envoy",
  "Cloudflare + NGINX",
  "AWS ALB + NGINX",
  "HAProxy + BGP",
  "Load Balancer",
] as const;

const GW_POLICIES = [
  "JWT RS256",
  "OAuth2 PKCE",
  "Lua RateLimit",
  "Circuit Break",
  "Idempotency",
  "15s Wheel",
  "Schema Guard",
] as const;

const BACKEND_STACKS = [
  "Java Spring Boot",
  "Python FastAPI",
  "Python Django",
  "Python Flask",
  "Go / gRPC Microservices",
  "Node.js / NestJS",
] as const;

const ALL_BACKEND_SVCS = [
  "Auth",
  "Geo",
  "H3",
  "Surge",
  "Trip",
  "Menu",
  "Catalog",
  "Cart",
  "Order",
  "Match",
  "Rider",
  "Pay",
  "Notif",
  "Fraud",
  "Admin",
] as const;

const BROKER_OPTIONS = [
  "Kafka / RabbitMQ",
  "Apache Kafka",
  "RabbitMQ",
  "None",
] as const;

const QUEUE_RULES = [
  "PartLog",
  "Priority",
  "Jitter",
  "DLQ",
  "Outbox",
  "Backpres",
] as const;

const CACHE_OPTIONS = [
  "Redis + Postgres SQL",
  "Redis + Memcached",
  "Redis H3 + Lua",
  "None",
] as const;

const DB_OPTIONS = [
  "PG Primary",
  "PG Orders",
  "PG Ledger",
  "Scylla GPS",
  "MongoDB",
  "Elastic",
  "ClickHouse",
  "S3 Lake",
] as const;

const PAY_OPTIONS = [
  "Stripe / Razorpay + Outbox",
  "Adyen + Double-Entry Ledger",
  "64-Shard Ledger + UPI",
  "None",
] as const;

const OBS_OPTIONS = [
  "Dynatrace",
  "Prometheus",
  "Grafana",
  "Jaeger",
  "OpenTel",
  "Loki Logs",
] as const;

export default function ArchitectureBuilderModal({
  initialConfig,
  initialStep = 0,
  saving = false,
  onClose,
  onGenerate,
}: ArchitectureBuilderModalProps) {
  const [cfg, setCfg] = useState<ArchitectureDecisionConfig>(() =>
    structuredClone(initialConfig ?? BUILDER_STARTERS.food),
  );
  const [curStep, setCurStep] = useState(initialStep);
  const [promptText, setPromptText] = useState("");
  const [hierarchySearch, setHierarchySearch] = useState("");

  const stepMeta = PIPELINE_STEPS[curStep] ?? PIPELINE_STEPS[0];
  const inferences = inferGraphDecisions(cfg);
  const stepHierarchyNodes = useMemo(
    () => getHierarchyNodesForStep(curStep, hierarchySearch, 18),
    [curStep, hierarchySearch],
  );

  const toggleBoundedItem = (
    list: string[],
    item: string,
    maxCount: number,
  ): string[] => {
    if (list.includes(item)) return list.filter((x) => x !== item);
    if (list.length < maxCount) return [...list, item];
    return list;
  };

  const applyRecommendedForStep = () => {
    soundEffects.playPop();
    setCfg((prev) => {
      const next = structuredClone(prev);
      if (curStep === 0) next.scaleTier = "global";
      else if (curStep === 1 && next.mfeTiles.length === 0)
        next.mfeTiles = ["Home", "Search", "Cart", "Track"];
      else if (curStep === 2) {
        next.cdnEnabled = true;
        next.lbChoice = "L4 ECMP + Envoy";
      } else if (curStep === 3)
        next.gwPolicies = [
          "JWT RS256",
          "Lua RateLimit",
          "Circuit Break",
          "Idempotency",
        ];
      else if (curStep === 4 && next.backendSvcs.length < 4)
        next.backendSvcs = ["Auth", "Core", "Order", "Notify", "Pay", "Geo"];
      else if (curStep === 5) {
        next.brokerMode = "Kafka / RabbitMQ";
        next.queueRules = ["PartLog", "Priority", "Jitter", "DLQ"];
      } else if (curStep === 6) {
        next.cacheMode = "Redis + Postgres SQL";
        next.dbItems = ["PG Primary", "PG Ledger", "Scylla GPS", "S3 Lake"];
      } else if (curStep === 7) next.paymentsOn = true;
      else if (curStep === 8)
        next.obsTools = ["Dynatrace", "Prometheus", "Grafana", "Jaeger"];
      return next;
    });
  };

  const handleAnalyzePrompt = () => {
    if (!promptText.trim()) return;
    soundEffects.playPop();
    setCfg((prev) => parsePromptToConfig(promptText, prev));
  };

  const handleCompile = async () => {
    soundEffects.playWhoosh();
    const summary =
      cfg.summary.trim() ||
      `${cfg.frontendStack} + ${cfg.backendStack} · ${cfg.dbItems.join(", ")}`;
    await onGenerate({ ...cfg, summary });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guided System Architecture Decision Builder"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/65 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[1060px] max-w-full max-h-[calc(100vh-20px)] rounded-2xl border border-border bg-card text-card-foreground shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-border flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase text-teal-600 dark:text-teal-400">
              Guided 9-Step Pipeline Architect + Learning Assistant
            </div>
            <h2 className="text-base sm:text-lg font-extrabold mt-0.5">
              Answer Step-by-Step in Flow Order → Learn Why Each Layer Exists →
              Compile Architecture
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close builder"
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-sm bg-muted hover:bg-muted/80 cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>

        {/* Sequential Pipeline Rail */}
        <div className="px-4 py-2.5 border-b border-border bg-muted/40 flex items-center gap-1.5 overflow-x-auto">
          {PIPELINE_STEPS.map((st, idx) => (
            <div key={st.id} className="flex items-center gap-1.5 shrink-0">
              {idx > 0 && (
                <span className="text-[11px] text-muted-foreground">→</span>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  setCurStep(idx);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border cursor-pointer transition-colors ${
                  idx === curStep
                    ? "bg-teal-600 text-white border-teal-600"
                    : idx < curStep
                      ? "bg-card text-teal-600 dark:text-teal-400 border-teal-500/50"
                      : "bg-card text-muted-foreground border-border"
                }`}
              >
                {st.title}
              </button>
            </div>
          ))}
        </div>

        {/* 2-Column Body: Form Left + Special Learn & Suggest Companion Right */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] overflow-y-auto lg:overflow-hidden">
          {/* Left Pane */}
          <div className="p-4 lg:overflow-y-auto flex flex-col gap-3.5 lg:border-r border-border">
            <div className="pb-3 border-b border-dashed border-border">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                <strong className="text-xs">
                  Quick Domain Starter or Plain-English Description:
                </strong>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["food", "🍔 Food (Angular + Spring)"],
                      ["saas", "🤖 AI SaaS (React + FastAPI)"],
                      ["ecom", "🛒 Shop (Next + Django)"],
                      ["uber", "🚕 Uber Ref"],
                      ["whatsapp", "💬 WhatsApp Chat"],
                      ["gdocs", "📝 Google Docs CRDT"],
                      ["ticketmaster", "🎟️ Ticketmaster"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        soundEffects.playPop();
                        setCfg(structuredClone(BUILDER_STARTERS[key]));
                      }}
                      className="rounded-md border border-border bg-muted/50 hover:border-sky-500 px-2 py-1 text-[11px] font-bold cursor-pointer"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Describe e.g.: A food delivery platform with Angular frontend, Python FastAPI or Java Spring Boot microservices, Redis cache, Postgres & Scylla, Kafka queues, Stripe payments..."
                  className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs resize-none"
                />
                <button
                  type="button"
                  onClick={handleAnalyzePrompt}
                  className="rounded-lg bg-slate-800 dark:bg-slate-700 text-white px-3 py-1.5 text-xs font-bold shrink-0 cursor-pointer hover:opacity-90"
                >
                  Fill Steps ⚡
                </button>
              </div>
            </div>

            {/* Step Fields */}
            {curStep === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-bold block">
                  What are you building?
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Name shown at the top pill of your Portal
                  </span>
                  <input
                    value={cfg.systemName}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, systemName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
                <label className="text-xs font-bold block">
                  Expected Peak Scale
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Drives database pooling &amp; caching inferences
                  </span>
                  <select
                    value={cfg.scaleTier}
                    onChange={(e) =>
                      setCfg((p) => ({
                        ...p,
                        scaleTier: e.target.value as ScaleTier,
                      }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="startup">Startup (&lt;1K RPS)</option>
                    <option value="growth">Growth (10K RPS)</option>
                    <option value="global">Global (100K+ RPS)</option>
                  </select>
                </label>
                <label className="text-xs font-bold block">
                  Primary User (Left Portal Box)
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Customer, Buyer, Viewer, Rider, Student
                  </span>
                  <input
                    value={cfg.primaryPortal}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, primaryPortal: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
                <label className="text-xs font-bold block">
                  Responder / Provider (Right Top)
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Driver, Restaurant, CDN Edge, Seller
                  </span>
                  <input
                    value={cfg.secondaryPortal}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, secondaryPortal: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
                <label className="text-xs font-bold block">
                  Responder Status Lifecycle
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    e.g. AVAILABLE -&gt; OFFERED -&gt; BOOKED
                  </span>
                  <input
                    value={cfg.secondaryState}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, secondaryState: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
                <label className="text-xs font-bold block">
                  Final Confirmation Title
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    e.g. ORDER DELIVERED, RIDE CONFIRMED
                  </span>
                  <input
                    value={cfg.confirmTitle}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, confirmTitle: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  />
                </label>
              </div>
            )}

            {curStep === 1 && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-bold">
                    Which Frontend Framework builds your UI?
                  </div>
                  <div className="text-[10.5px] text-muted-foreground mb-1.5">
                    Pick React, Angular, Next.js, Vue, or Flutter — labeled
                    directly on the diagram &amp; notes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {FRONTEND_STACKS.map((stack) => (
                      <button
                        key={stack}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({ ...p, frontendStack: stack }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.frontendStack === stack
                            ? "bg-sky-600 text-white border-sky-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {stack}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1">
                    Frontend Micro-Apps / Feature Tiles (up to 8)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_MFE_TILES.map((tile) => (
                      <button
                        key={tile}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({
                            ...p,
                            mfeTiles: toggleBoundedItem(p.mfeTiles, tile, 8),
                          }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.mfeTiles.includes(tile)
                            ? "bg-sky-600 text-white border-sky-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {tile}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {curStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="text-xs font-bold block">
                  Use GeoDNS + Edge CDN + WAF?
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Serves static bundles near users &amp; filters DDoS
                  </span>
                  <select
                    value={cfg.cdnEnabled ? "yes" : "no"}
                    onChange={(e) =>
                      setCfg((p) => ({
                        ...p,
                        cdnEnabled: e.target.value === "yes",
                      }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  >
                    <option value="yes">Yes — GeoDNS + CDN + WAF</option>
                    <option value="no">No — Direct Regional Traffic</option>
                  </select>
                </label>
                <label className="text-xs font-bold block">
                  Load Balancer (Vertical Bar #1)
                  <span className="block text-[10.5px] font-normal text-muted-foreground mb-1">
                    Spreads traffic across healthy gateways safely
                  </span>
                  <select
                    value={cfg.lbChoice}
                    onChange={(e) =>
                      setCfg((p) => ({ ...p, lbChoice: e.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                  >
                    {LB_OPTIONS.map((lb) => (
                      <option key={lb} value={lb}>
                        {lb}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {curStep === 3 && (
              <div>
                <div className="text-xs font-bold">
                  API Gateway Protections &amp; Rate Limiting (Vertical Bar #2)
                </div>
                <div className="text-[10.5px] text-muted-foreground mb-2">
                  Choose policies enforced before traffic enters your backend
                  microservices
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {GW_POLICIES.map((pol) => (
                    <button
                      key={pol}
                      type="button"
                      onClick={() =>
                        setCfg((p) => ({
                          ...p,
                          gwPolicies: toggleBoundedItem(p.gwPolicies, pol, 7),
                        }))
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                        cfg.gwPolicies.includes(pol)
                          ? "bg-sky-600 text-white border-sky-600"
                          : "bg-muted/50 border-border"
                      }`}
                    >
                      {pol}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {curStep === 4 && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-bold">
                    Which Backend Framework &amp; Language powers your APIs?
                  </div>
                  <div className="text-[10.5px] text-muted-foreground mb-1.5">
                    Pick Java Spring Boot, Python FastAPI, Django, Flask,
                    Go/gRPC, or Node.js/NestJS
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BACKEND_STACKS.map((stack) => (
                      <button
                        key={stack}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({ ...p, backendStack: stack }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.backendStack === stack
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {stack}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1">
                    Domain Microservices inside Backend Box (Pick up to 6)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_BACKEND_SVCS.map((svc) => (
                      <button
                        key={svc}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({
                            ...p,
                            backendSvcs: toggleBoundedItem(
                              p.backendSvcs,
                              svc,
                              6,
                            ),
                          }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.backendSvcs.includes(svc)
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {svc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {curStep === 5 && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-bold">
                    Messaging / Job Broker (Vertical Bar #3)
                  </div>
                  <div className="text-[10.5px] text-muted-foreground mb-1.5">
                    Choose None if your system only uses synchronous HTTP
                    responses
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BROKER_OPTIONS.map((brk) => (
                      <button
                        key={brk}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({ ...p, brokerMode: brk }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.brokerMode === brk
                            ? "bg-orange-600 text-white border-orange-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {brk === "None" ? "None (Sync Only)" : brk}
                      </button>
                    ))}
                  </div>
                </div>
                {cfg.brokerMode !== "None" && (
                  <div>
                    <div className="text-xs font-bold mb-1">
                      Queue Strategy Guardrails (Pick up to 4)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUEUE_RULES.map((rule) => (
                        <button
                          key={rule}
                          type="button"
                          onClick={() =>
                            setCfg((p) => ({
                              ...p,
                              queueRules: toggleBoundedItem(
                                p.queueRules,
                                rule,
                                4,
                              ),
                            }))
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                            cfg.queueRules.includes(rule)
                              ? "bg-purple-600 text-white border-purple-600"
                              : "bg-muted/50 border-border"
                          }`}
                        >
                          {rule}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {curStep === 6 && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-bold mb-1">
                    In-Memory Cache Layer (Upper Right Box)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CACHE_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCfg((p) => ({ ...p, cacheMode: c }))}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.cacheMode === c
                            ? "bg-orange-600 text-white border-orange-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {c === "None" ? "None (Skip Cache)" : c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold mb-1">
                    Permanent Databases &amp; Lake (Top Bar, up to 4)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DB_OPTIONS.map((db) => (
                      <button
                        key={db}
                        type="button"
                        onClick={() =>
                          setCfg((p) => ({
                            ...p,
                            dbItems: toggleBoundedItem(p.dbItems, db, 4),
                          }))
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          cfg.dbItems.includes(db)
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {db}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {curStep === 7 && (
              <div>
                <div className="text-xs font-bold">
                  Payment Gateway &amp; Ledger Integrity
                </div>
                <div className="text-[10.5px] text-muted-foreground mb-2">
                  Auto-wires Idempotency Locks + Outbox when enabled; cleanly
                  hides if None
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PAY_OPTIONS.map((pay) => {
                    const active =
                      pay === "None"
                        ? !cfg.paymentsOn
                        : cfg.paymentsOn && cfg.paymentLabel === pay;
                    return (
                      <button
                        key={pay}
                        type="button"
                        onClick={() => {
                          if (pay === "None") {
                            setCfg((p) => ({ ...p, paymentsOn: false }));
                          } else {
                            setCfg((p) => ({
                              ...p,
                              paymentsOn: true,
                              paymentLabel: pay,
                              gwPolicies: p.gwPolicies.includes("Idempotency")
                                ? p.gwPolicies
                                : [...p.gwPolicies, "Idempotency"],
                            }));
                          }
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          active
                            ? "bg-lime-700 text-white border-lime-700"
                            : "bg-muted/50 border-border"
                        }`}
                      >
                        {pay}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {curStep === 8 && (
              <div>
                <div className="text-xs font-bold">
                  Observability, Tracing &amp; Alerting Strip (Bottom Rail, up
                  to 4)
                </div>
                <div className="text-[10.5px] text-muted-foreground mb-2">
                  Watches errors, traces slow microservices &amp; triggers SLO
                  alerts
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {OBS_OPTIONS.map((tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() =>
                        setCfg((p) => ({
                          ...p,
                          obsTools: toggleBoundedItem(p.obsTools, tool, 4),
                        }))
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                        cfg.obsTools.includes(tool)
                          ? "bg-purple-600 text-white border-purple-600"
                          : "bg-muted/50 border-border"
                      }`}
                    >
                      {tool}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3,674-Node Hierarchy Picker for Active Pipeline Layer */}
            <div className="rounded-xl border border-sky-500/35 bg-sky-500/5 p-3 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <strong className="text-sky-700 dark:text-sky-300">
                  🌳 System-Design-Hierarchy Nodes (Click to Attach to Layer)
                </strong>
                <input
                  type="search"
                  value={hierarchySearch}
                  onChange={(e) => setHierarchySearch(e.target.value)}
                  placeholder="Filter 3,674 nodes (MVCC, Outbox, Saga...)"
                  className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] w-[195px]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-[104px] overflow-y-auto">
                {stepHierarchyNodes.map((hn) => {
                  const selected = (cfg.hierarchyNodes ?? []).includes(
                    hn.label,
                  );
                  return (
                    <button
                      key={hn.id}
                      type="button"
                      title={`${hn.path.join(" › ")}\n${hn.desc}`}
                      onClick={() => {
                        soundEffects.playPop();
                        setCfg((prev) => ({
                          ...prev,
                          hierarchyNodes: toggleBoundedItem(
                            prev.hierarchyNodes ?? [],
                            hn.label,
                            12,
                          ),
                        }));
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold cursor-pointer transition-colors ${
                        selected
                          ? "bg-sky-600 text-white border-sky-600"
                          : "bg-card border-border hover:border-sky-500"
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {hn.label}
                    </button>
                  );
                })}
              </div>
              {(cfg.hierarchyNodes?.length ?? 0) > 0 && (
                <div className="text-[10.5px] text-muted-foreground">
                  Selected ({cfg.hierarchyNodes?.length}/12):{" "}
                  {(cfg.hierarchyNodes ?? []).join(" · ")}
                </div>
              )}
            </div>

            {/* Graph Auto-Inferences Box */}
            <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 text-xs">
              <strong className="text-teal-700 dark:text-teal-300 block mb-1">
                ⚡ Graph Engine Auto-Inferences ({inferences.length})
              </strong>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                {inferences.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Pane: Special "Learn & Suggest 💡" Companion Tab */}
          {stepMeta && (
            <div className="p-4 lg:overflow-y-auto bg-sky-500/5 dark:bg-sky-950/20 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-extrabold text-sky-600 dark:text-sky-400">
                  💡 LEARN &amp; SUGGEST COMPANION
                </span>
                <span className="font-mono text-[10px] text-muted-foreground">
                  Step {curStep + 1} / {PIPELINE_STEPS.length}
                </span>
              </div>

              <div className="rounded-xl border border-sky-500/25 bg-card p-3 text-xs leading-relaxed">
                <strong className="block text-teal-600 dark:text-teal-400 mb-1">
                  Plain-English Meaning (No Jargon)
                </strong>
                <p>{stepMeta.analogy}</p>
              </div>

              <div className="rounded-xl border border-sky-500/25 bg-card p-3 text-xs leading-relaxed">
                <strong className="block text-sky-600 dark:text-sky-400 mb-1">
                  Where &amp; Why It Is Used
                </strong>
                <p className="mb-2">{stepMeta.whereUsed}</p>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-muted-foreground">
                  {stepMeta.optionsGuide.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 text-xs leading-relaxed">
                <strong className="block text-teal-700 dark:text-teal-300 mb-1">
                  ✨ Recommended Suggestion
                </strong>
                <p className="mb-2.5">{stepMeta.suggestion}</p>
                <button
                  type="button"
                  onClick={applyRecommendedForStep}
                  className="w-full rounded-lg px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                  style={{
                    background: "linear-gradient(135deg, #0f766e, #147eba)",
                  }}
                >
                  Apply Recommended Defaults for This Step ✓
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer: Prev/Next + Public/Private Toggle (Public default!) + Generate */}
        <div className="px-4 py-3 border-t border-border bg-muted/40 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={curStep === 0}
              onClick={() => setCurStep((s) => Math.max(0, s - 1))}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-40"
            >
              ← Prev Layer
            </button>
            <button
              type="button"
              disabled={curStep === PIPELINE_STEPS.length - 1}
              onClick={() =>
                setCurStep((s) => Math.min(PIPELINE_STEPS.length - 1, s + 1))
              }
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-40"
            >
              Next Layer →
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-lg border border-border bg-card p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setCfg((p) => ({ ...p, isPublic: true }))}
                className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${
                  cfg.isPublic
                    ? "bg-teal-600 text-white"
                    : "text-muted-foreground"
                }`}
              >
                🌐 Public (Open for All)
              </button>
              <button
                type="button"
                onClick={() => setCfg((p) => ({ ...p, isPublic: false }))}
                className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${
                  !cfg.isPublic
                    ? "bg-slate-700 text-white"
                    : "text-muted-foreground"
                }`}
              >
                🔒 Private (Only Me)
              </button>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleCompile}
              className="rounded-lg px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer shadow-md disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #0f766e, #147eba)",
              }}
            >
              {saving
                ? "Compiling & Saving..."
                : "🚀 Compile Into Hand-Drawn Layout →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
