import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ArchitectureBuilderModal from "@/components/guide/ArchitectureBuilderModal";
import DesignSystemGraphCanvas from "@/components/guide/DesignSystemGraphCanvas";
import UberArchitectureCanvas from "@/components/guide/UberArchitectureCanvas";
import Navbar from "@/components/Navbar";
import { FEATURES } from "@/config/features";
import {
  buildDeepWalkthroughFromConfig,
  getWalkthroughForScenario,
} from "@/data/deepWalkthroughData";
import {
  type GraphNodeData,
  getRecommendedStepForDomain,
} from "@/data/designSystemGraphData";
import { api } from "@/lib/api";
import {
  type ArchitectureDecisionConfig,
  BUILDER_STARTERS,
  BUILTIN_SCENARIOS,
  type CompiledScenarioBundle,
  compileArchitectureFromConfig,
  parsePromptToConfig,
} from "@/lib/architectureSynthesizer";
import { soundEffects } from "@/lib/soundEffects";

interface SavedCustomScenario {
  id: string;
  title: string;
  summary: string;
  isPublic: boolean;
  creatorId?: string | null;
  creatorName: string;
  isOwner: boolean;
  config: ArchitectureDecisionConfig;
}

const LOCAL_CACHE_KEY = "zap_custom_design_scenarios_v1";

type ActiveViewState =
  | { kind: "graph" }
  | {
      kind: "builtin";
      id: string;
      title: string;
      bundle: CompiledScenarioBundle;
    }
  | {
      kind: "custom";
      scenario: SavedCustomScenario;
      bundle: CompiledScenarioBundle;
    };

export default function SystemDesignGuidePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [scenarioModalOpen, setScenarioModalOpen] = useState(false);
  const [builderModalOpen, setBuilderModalOpen] = useState(false);
  const [editingScenario, setEditingScenario] =
    useState<SavedCustomScenario | null>(null);
  const [builderSeedConfig, setBuilderSeedConfig] = useState<
    ArchitectureDecisionConfig | undefined
  >(undefined);
  const [builderSeedStep, setBuilderSeedStep] = useState(0);
  const [savedScenarios, setSavedScenarios] = useState<SavedCustomScenario[]>(
    [],
  );
  const [savingScenario, setSavingScenario] = useState(false);

  const loadLocalScenarios = useCallback((): SavedCustomScenario[] => {
    try {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as SavedCustomScenario[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const persistLocalScenarios = useCallback((items: SavedCustomScenario[]) => {
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors silently
    }
  }, []);

  const fetchScenarios = useCallback(async () => {
    try {
      const data = await api.get<SavedCustomScenario[]>("/design-scenarios");
      if (Array.isArray(data)) {
        setSavedScenarios(data);
        persistLocalScenarios(data);
        return;
      }
    } catch {
      // Fallback gracefully to locally cached scenarios if backend is unreachable
      setSavedScenarios(loadLocalScenarios());
    }
  }, [loadLocalScenarios, persistLocalScenarios]);

  useEffect(() => {
    void fetchScenarios();
  }, [fetchScenarios]);

  // Support both `/design-systems/<slug>` and `/design-systems?scenario=<id>&view=<key>&details=1`
  const pathSlug = location.pathname
    .replace(/^\/design-systems\/?/, "")
    .split("/")[0]
    ?.trim();
  const scenarioParam = searchParams.get("scenario") || pathSlug || "";
  const viewParam = searchParams.get("view") || "root";
  const detailsParam = searchParams.get("details") === "1";

  const activeState: ActiveViewState = useMemo(() => {
    if (!scenarioParam) return { kind: "graph" };
    const builtin = BUILTIN_SCENARIOS.find((s) => s.id === scenarioParam);
    if (builtin) {
      return {
        kind: "builtin",
        id: builtin.id,
        title: builtin.title,
        bundle: builtin.getBundle(),
      };
    }
    const custom = savedScenarios.find((s) => s.id === scenarioParam);
    if (custom) {
      return {
        kind: "custom",
        scenario: custom,
        bundle: compileArchitectureFromConfig(custom.config),
      };
    }
    return { kind: "graph" };
  }, [savedScenarios, scenarioParam]);

  const handleBackToGraph = useCallback(() => {
    soundEffects.playPop();
    navigate("/design-systems");
  }, [navigate]);

  const handleViewChange = useCallback(
    (nextView: string) => {
      if (!scenarioParam) return;
      const next = new URLSearchParams(searchParams);
      if (nextView === "root") next.delete("view");
      else next.set("view", nextView);
      next.delete("details");
      if (location.pathname !== "/design-systems") {
        next.set("scenario", scenarioParam);
        navigate(`/design-systems?${next.toString()}`);
      } else {
        setSearchParams(next);
      }
    },
    [location.pathname, navigate, scenarioParam, searchParams, setSearchParams],
  );

  const handleWalkthroughChange = useCallback(
    (open: boolean) => {
      if (!scenarioParam) return;
      const next = new URLSearchParams(searchParams);
      if (open) next.set("details", "1");
      else next.delete("details");
      if (location.pathname !== "/design-systems") {
        next.set("scenario", scenarioParam);
        navigate(`/design-systems?${next.toString()}`);
      } else {
        setSearchParams(next);
      }
    },
    [location.pathname, navigate, scenarioParam, searchParams, setSearchParams],
  );

  const handleOpenBuiltin = (id: "uber" | "netflix" | "spotify") => {
    const found = BUILTIN_SCENARIOS.find((s) => s.id === id);
    if (!found) return;
    soundEffects.playWhoosh();
    setScenarioModalOpen(false);
    navigate(`/design-systems?scenario=${encodeURIComponent(found.id)}`);
  };

  const handleOpenSavedCustom = (item: SavedCustomScenario) => {
    soundEffects.playWhoosh();
    setScenarioModalOpen(false);
    navigate(`/design-systems?scenario=${encodeURIComponent(item.id)}`);
  };

  const handleSaveCustomScenario = async (
    config: ArchitectureDecisionConfig,
  ) => {
    setSavingScenario(true);
    try {
      let savedRecord: SavedCustomScenario | null = null;
      if (editingScenario) {
        try {
          savedRecord = await api.put<SavedCustomScenario>(
            `/design-scenarios/${editingScenario.id}`,
            {
              title: config.systemName,
              summary: config.summary,
              isPublic: config.isPublic,
              config,
            },
          );
        } catch {
          savedRecord = {
            ...editingScenario,
            title: config.systemName,
            summary: config.summary,
            isPublic: config.isPublic,
            config,
          };
        }
      } else {
        try {
          savedRecord = await api.post<SavedCustomScenario>(
            "/design-scenarios",
            {
              title: config.systemName,
              summary: config.summary,
              isPublic: config.isPublic,
              config,
            },
          );
        } catch {
          savedRecord = {
            id: `local-${Date.now()}`,
            title: config.systemName,
            summary: config.summary,
            isPublic: config.isPublic,
            creatorName: "You",
            isOwner: true,
            config,
          };
        }
      }

      if (savedRecord) {
        const updatedList = editingScenario
          ? savedScenarios.map((s) =>
              s.id === savedRecord?.id ? savedRecord : s,
            )
          : [savedRecord, ...savedScenarios];
        setSavedScenarios(updatedList);
        persistLocalScenarios(updatedList);

        setBuilderModalOpen(false);
        setScenarioModalOpen(false);
        setEditingScenario(null);
        navigate(
          `/design-systems?scenario=${encodeURIComponent(savedRecord.id)}`,
        );
      }
    } finally {
      setSavingScenario(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (activeState.kind !== "custom" || !activeState.scenario.isOwner) return;
    const target = activeState.scenario;
    const nextPublic = !target.isPublic;
    const nextConfig: ArchitectureDecisionConfig = {
      ...target.config,
      isPublic: nextPublic,
    };

    setSavingScenario(true);
    try {
      let updated: SavedCustomScenario = {
        ...target,
        isPublic: nextPublic,
        config: nextConfig,
      };
      try {
        updated = await api.put<SavedCustomScenario>(
          `/design-scenarios/${target.id}`,
          {
            isPublic: nextPublic,
            config: nextConfig,
          },
        );
      } catch {
        // Keep local update smoothly if API unavailable
      }
      const nextList = savedScenarios.map((s) =>
        s.id === updated.id ? updated : s,
      );
      setSavedScenarios(nextList);
      persistLocalScenarios(nextList);
    } finally {
      setSavingScenario(false);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    soundEffects.playPop();
    try {
      await api.delete(`/design-scenarios/${id}`);
    } catch {
      // Fall back locally
    }
    const nextList = savedScenarios.filter((s) => s.id !== id);
    setSavedScenarios(nextList);
    persistLocalScenarios(nextList);
    if (scenarioParam === id) {
      navigate("/design-systems");
    }
  };

  const canvasKey =
    activeState.kind === "builtin"
      ? `builtin-${activeState.id}`
      : activeState.kind === "custom"
        ? `custom-${activeState.scenario.id}-${activeState.scenario.isPublic}`
        : "graph";

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-background text-foreground">
      <Navbar />
      <main className="flex-1 min-h-0 w-full relative overflow-hidden">
        {activeState.kind === "graph" ? (
          <DesignSystemGraphCanvas
            onOpenUberScenario={() => {
              void fetchScenarios();
              setScenarioModalOpen(true);
            }}
            onQuickOpenScenario={handleOpenBuiltin}
            onOpenBuilder={
              FEATURES.designSystems.showBuilder
                ? (seedNode?: GraphNodeData) => {
                    setEditingScenario(null);
                    if (seedNode) {
                      const seeded = parsePromptToConfig(
                        `${seedNode.label} ${seedNode.pillarName}`,
                        BUILDER_STARTERS.food,
                      );
                      seeded.hierarchyNodes = Array.from(
                        new Set([
                          seedNode.label,
                          ...(seeded.hierarchyNodes ?? []),
                        ]),
                      ).slice(0, 12);
                      setBuilderSeedConfig(seeded);
                      setBuilderSeedStep(
                        getRecommendedStepForDomain(seedNode.pillarId),
                      );
                    } else {
                      setBuilderSeedConfig(undefined);
                      setBuilderSeedStep(0);
                    }
                    setBuilderModalOpen(true);
                  }
                : undefined
            }
          />
        ) : activeState.kind === "builtin" ? (
          <UberArchitectureCanvas
            key={canvasKey}
            scenarioId={activeState.id}
            scenarioLabel={activeState.title}
            controlledViewKey={viewParam}
            onViewChange={handleViewChange}
            controlledWalkthroughOpen={detailsParam}
            onWalkthroughChange={handleWalkthroughChange}
            onSwitchScenario={handleOpenBuiltin}
            onOpenScenarioHub={() => {
              void fetchScenarios();
              setScenarioModalOpen(true);
            }}
            viewsOverride={activeState.bundle.views}
            flowsOverride={activeState.bundle.flows}
            walkthroughOverride={getWalkthroughForScenario(activeState.id)}
            onBackToGraph={handleBackToGraph}
          />
        ) : (
          <UberArchitectureCanvas
            key={canvasKey}
            scenarioId={activeState.scenario.id}
            scenarioLabel={activeState.scenario.title}
            controlledViewKey={viewParam}
            onViewChange={handleViewChange}
            controlledWalkthroughOpen={detailsParam}
            onWalkthroughChange={handleWalkthroughChange}
            onSwitchScenario={handleOpenBuiltin}
            onOpenScenarioHub={() => {
              void fetchScenarios();
              setScenarioModalOpen(true);
            }}
            viewsOverride={activeState.bundle.views}
            flowsOverride={activeState.bundle.flows}
            walkthroughOverride={buildDeepWalkthroughFromConfig(
              activeState.scenario.config,
            )}
            onBackToGraph={handleBackToGraph}
            onEditBuilder={
              FEATURES.designSystems.showBuilder && activeState.scenario.isOwner
                ? () => {
                    setEditingScenario(activeState.scenario);
                    setBuilderModalOpen(true);
                  }
                : undefined
            }
            visibilityControl={{
              isPublic: activeState.scenario.isPublic,
              isOwner: activeState.scenario.isOwner,
              saving: savingScenario,
              onToggle: () => void handleToggleVisibility(),
            }}
          />
        )}

        {/* Scenarios Hub Modal: 3 Default Scenarios (Uber, Netflix, Spotify) + Create New + Public/Private Community List */}
        {scenarioModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="System Architecture Scenarios"
            onClick={() => setScenarioModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-[740px] max-w-full max-h-[calc(100vh-32px)] rounded-2xl border border-border bg-card text-card-foreground p-5 shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="font-mono text-[10.5px] font-bold uppercase text-teal-600 dark:text-teal-400">
                    Scenario-Based Architecture Explorer
                  </div>
                  <h2 className="text-lg font-extrabold mt-0.5">
                    3 Built-In Architectures + Community &amp; Custom Scenarios
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close scenario modal"
                  onClick={() => setScenarioModalOpen(false)}
                  className="w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-sm bg-muted hover:bg-muted/80 cursor-pointer"
                >
                  ×
                </button>
              </div>

              <div className="overflow-y-auto space-y-4 pr-1">
                {/* 3 Default Built-In Scenarios */}
                <div>
                  <div className="font-mono text-[10.5px] font-bold uppercase text-muted-foreground mb-2">
                    Official Reference Scenarios (3)
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {BUILTIN_SCENARIOS.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleOpenBuiltin(sc.id)}
                        className="w-full text-left rounded-xl border border-border bg-background/70 hover:border-teal-500 p-3.5 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{sc.icon}</span>
                            <div>
                              <div className="text-sm font-extrabold group-hover:text-teal-600 dark:group-hover:text-teal-400">
                                {sc.title}
                              </div>
                              <div className="text-[11.5px] text-muted-foreground">
                                {sc.tagline}
                              </div>
                            </div>
                          </div>
                          <span
                            className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-white"
                            style={{
                              background:
                                "linear-gradient(135deg, #0f766e, #147eba)",
                            }}
                          >
                            Open →
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10.5px] font-semibold">
                          {sc.chips.map((chip) => (
                            <span
                              key={chip}
                              className="rounded-md border border-border bg-card px-2 py-0.5"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Create Custom Scenario CTA */}
                {FEATURES.designSystems.showBuilder && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playPop();
                      setScenarioModalOpen(false);
                      setEditingScenario(null);
                      setBuilderSeedConfig(undefined);
                      setBuilderSeedStep(0);
                      setBuilderModalOpen(true);
                    }}
                    className="w-full rounded-xl border-2 border-dashed border-teal-500/60 bg-teal-500/5 hover:bg-teal-500/10 p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="text-left">
                      <div className="text-sm font-extrabold text-teal-700 dark:text-teal-300">
                        ✨ Create Your Own Scenario (Guided 9-Step Pipeline +
                        Learn Mode)
                      </div>
                      <div className="text-[11.5px] text-muted-foreground">
                        Pick any Frontend &amp; Backend, answer
                        beginner-friendly questions, and publish Public (open
                        for all) or Private (only you).
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-teal-600 text-white px-3 py-1.5 text-xs font-extrabold">
                      + Build New →
                    </span>
                  </button>
                )}

                {/* Community Public & Personal Private Scenarios */}
                {savedScenarios.length > 0 && (
                  <div>
                    <div className="font-mono text-[10.5px] font-bold uppercase text-muted-foreground mb-2">
                      Community Public &amp; My Private Scenarios (
                      {savedScenarios.length})
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {savedScenarios.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border bg-background/60 p-3 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenSavedCustom(item)}
                            className="flex-1 text-left cursor-pointer group"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-extrabold group-hover:text-sky-600 dark:group-hover:text-sky-400">
                                {item.title}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  item.isPublic
                                    ? "bg-teal-500/15 text-teal-700 dark:text-teal-300"
                                    : "bg-slate-500/20 text-slate-600 dark:text-slate-300"
                                }`}
                              >
                                {item.isPublic ? "🌐 Public" : "🔒 Private"}
                              </span>
                              <span className="text-[10.5px] text-muted-foreground">
                                by {item.creatorName}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              {item.summary}
                            </div>
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenSavedCustom(item)}
                              className="rounded-md border border-border bg-card hover:border-sky-500 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                            >
                              Open →
                            </button>
                            {item.isOwner && (
                              <button
                                type="button"
                                aria-label={`Delete ${item.title}`}
                                onClick={() => void handleDeleteCustom(item.id)}
                                className="rounded-md border border-border bg-card hover:border-destructive hover:text-destructive px-2 py-1 text-[11px] font-bold cursor-pointer"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Guided 9-Step Custom Architecture Builder Modal */}
        {builderModalOpen && FEATURES.designSystems.showBuilder && (
          <ArchitectureBuilderModal
            initialConfig={editingScenario?.config ?? builderSeedConfig}
            initialStep={builderSeedStep}
            saving={savingScenario}
            onClose={() => {
              setBuilderModalOpen(false);
              setEditingScenario(null);
              setBuilderSeedConfig(undefined);
              setBuilderSeedStep(0);
            }}
            onGenerate={handleSaveCustomScenario}
          />
        )}
      </main>
    </div>
  );
}
