
import { TopBar } from "@/components/TopBar";
import type { ResearchReport } from "@/lib/mock-data";
import { api, ApiError } from "@/lib/api";
import { Sparkles, ArrowRight, Target, FileText, TrendingUp, Eye, CalendarDays, Loader2 } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useCallback, useEffect, useState } from "react";

type Opp = ResearchReport["opportunities"][0] & { status?: string };

type Report = Omit<ResearchReport, "opportunities"> & { opportunities: Opp[] };

function mapReport(r: any): Report {
  return {
    id: r.id,
    title: r.title,
    createdAt: new Date(r.createdAt),
    executiveSummary: r.executiveSummary,
    marketTemperature: r.marketTemperature ?? [],
    competitorMoves: r.competitorMoves ?? [],
    audienceSignals: r.audienceSignals ?? [],
    contentGaps: r.contentGaps ?? [],
    opportunities: (r.opportunities ?? []).map((o: any) => ({
      id: o.id,
      title: o.title,
      channels: o.channels ?? [],
      audience: o.audience ?? "",
      budgetMin: o.budgetMin ?? 0,
      budgetMax: o.budgetMax ?? 0,
      expectedOutcome: o.expectedOutcome ?? "",
      confidence: o.confidence ?? 0,
      status: o.status,
    })),
  };
}

export default function ResearchPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const { reports: list } = await api.listResearch();
      const mapped = (list ?? []).map(mapReport);
      setReports(mapped);
      setSelectedId((prev) => {
        if (prev && mapped.some((x) => x.id === prev)) return prev;
        return mapped[0]?.id ?? null;
      });
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : "Failed to load research");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedReport = reports.find((r) => r.id === selectedId) ?? reports[0];

  const runNow = async () => {
    setRunning(true);
    setError(null);
    setBanner(null);
    try {
      const res = await api.runResearch({});
      setBanner(
        res.dryRun
          ? "DRY_RUN: simulated report saved. Set DRY_RUN=false and ANTHROPIC_API_KEY for live SerpAPI + Claude."
          : "New report generated from SerpAPI + Claude and saved.",
      );
      await load();
      if (res.report?.id) setSelectedId(res.report.id);
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : "Run failed");
    } finally {
      setRunning(false);
    }
  };

  const promote = async (oppId: string) => {
    setPromotingId(oppId);
    setError(null);
    try {
      await api.promoteOpportunity(oppId);
      setBanner("Promoted to a draft campaign — open Campaigns to continue.");
      await load();
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : "Promote failed");
    } finally {
      setPromotingId(null);
    }
  };

  return (
    <>
      <TopBar title="Research" subtitle="agent 1 · market intelligence" />
      <div className="flex-1 flex flex-col min-h-0">
        {(error || banner) && (
          <div className="shrink-0 px-6 py-2 border-b border-border text-[13px]">
            {error && <div className="text-red-400">{error}</div>}
            {banner && !error && <div className="text-emerald-400/90">{banner}</div>}
          </div>
        )}
        {loading && !reports.length ? (
          <div className="flex-1 flex items-center justify-center gap-2 text-muted text-[14px]">
            <Loader2 className="size-4 animate-spin" />
            Loading research…
          </div>
        ) : (
          <div className="flex-1 flex min-h-0">
            {/* Left: report list */}
            <div className="w-[300px] border-r border-border bg-surface/50 overflow-y-auto">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
                <div>
                  <div className="text-[12px] text-muted">All reports</div>
                  <div className="text-[18px] font-medium">{reports.length}</div>
                </div>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runNow()}
                  className="px-3 h-8 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {running ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                  Run now
                </button>
              </div>
              <div className="divide-y divide-border">
                {reports.length === 0 ? (
                  <div className="px-5 py-8 text-[13px] text-muted leading-relaxed">
                    No reports yet. Click <span className="text-text">Run now</span> to generate your first Agent 1 pulse
                    (SerpAPI + Claude).
                  </div>
                ) : (
                  reports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className={`w-full text-left px-5 py-4 hover:bg-surface-2 transition-colors ${
                        selectedReport?.id === r.id ? "bg-surface-2 border-l-2 border-l-accent -ml-px" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <FileText className="size-3.5 text-agent-1" />
                        <span className="text-[12.5px] font-medium">{r.title}</span>
                      </div>
                      <div className="text-[11px] text-muted line-clamp-2 mb-2">{r.executiveSummary}</div>
                      <div className="flex items-center gap-2 text-[10.5px] text-subtle font-mono">
                        <CalendarDays className="size-3" />
                        {r.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        <span className="text-faint">·</span>
                        <span className="text-agent-1">{r.opportunities.length} opportunities</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right: report detail */}
            <div className="flex-1 overflow-y-auto p-6">
              {!selectedReport ? (
                <div className="text-muted text-[14px]">Select a report or run Agent 1.</div>
              ) : (
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 text-[11px] text-subtle mb-2 font-mono">
                    <Sparkles className="size-3" />
                    Generated by Agent 1 ·{" "}
                    {selectedReport.createdAt.toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <h1 className="text-[26px] font-medium mb-3">{selectedReport.title}</h1>
                  <div className="bg-surface border border-border rounded-lg p-5 mb-6">
                    <div className="text-[10px] text-subtle uppercase tracking-wider font-medium mb-2">
                      Executive summary
                    </div>
                    <p className="text-[14px] leading-relaxed text-text/90">{selectedReport.executiveSummary}</p>
                  </div>

                  <div className="mb-7">
                    <div className="flex items-center gap-2 mb-3">
                      <Target className="size-4 text-agent-1" strokeWidth={2} />
                      <h2 className="text-[15px] font-medium">Ranked opportunities</h2>
                      <span className="text-[11px] text-subtle font-mono">
                        ({selectedReport.opportunities.length})
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {selectedReport.opportunities.map((opp, i) => {
                        const promoted = opp.status === "PROMOTED";
                        return (
                          <div
                            key={opp.id}
                            className="bg-surface border border-border rounded-lg p-4 hover:border-border-strong transition-colors group"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-[10px] font-mono text-subtle">#{i + 1}</span>
                                  <span className="text-[14px] font-medium">{opp.title}</span>
                                </div>
                                <div className="text-[12px] text-muted mb-3 leading-relaxed">{opp.audience}</div>
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                  {opp.channels.map((c) => (
                                    <span
                                      key={c}
                                      className="text-[10px] font-mono px-2 py-0.5 rounded border border-border text-muted bg-bg"
                                    >
                                      {c.toLowerCase().replace("_", " ")}
                                    </span>
                                  ))}
                                </div>
                                <div className="grid grid-cols-3 gap-3 text-[11px]">
                                  <div>
                                    <div className="text-subtle uppercase tracking-wider text-[9.5px] mb-1">Budget</div>
                                    <div className="font-mono">
                                      {formatINR(opp.budgetMin)}–{formatINR(opp.budgetMax)}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-subtle uppercase tracking-wider text-[9.5px] mb-1">Expected</div>
                                    <div className="font-mono text-text/90">{opp.expectedOutcome}</div>
                                  </div>
                                  <div>
                                    <div className="text-subtle uppercase tracking-wider text-[9.5px] mb-1">
                                      Confidence
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <div className="h-1 w-12 bg-border rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-success"
                                          style={{ width: `${opp.confidence * 100}%` }}
                                        />
                                      </div>
                                      <span className="font-mono">{Math.round(opp.confidence * 100)}%</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={promoted || promotingId === opp.id}
                                onClick={() => void promote(opp.id)}
                                className="shrink-0 px-3 h-9 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 disabled:opacity-40"
                              >
                                {promotingId === opp.id ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <>
                                    {promoted ? "Promoted" : "Promote"}
                                    {!promoted && <ArrowRight className="size-3.5" />}
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-surface border border-border rounded-lg p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="size-4 text-agent-3" strokeWidth={2} />
                        <h3 className="text-[13px] font-medium">Market temperature</h3>
                      </div>
                      <ul className="space-y-2">
                        {selectedReport.marketTemperature.map((t, i) => (
                          <li key={i} className="text-[12px] text-text/85 leading-relaxed flex gap-2">
                            <span className="text-subtle shrink-0 font-mono">{String(i + 1).padStart(2, "0")}</span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-surface border border-border rounded-lg p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <Eye className="size-4 text-agent-2" strokeWidth={2} />
                        <h3 className="text-[13px] font-medium">Competitor moves</h3>
                      </div>
                      <ul className="space-y-2.5">
                        {selectedReport.competitorMoves.map((m, i) => (
                          <li key={i} className="text-[12px]">
                            <div className="font-medium text-text/90">{m.competitor}</div>
                            <div className="text-muted leading-relaxed mt-0.5">{m.observation}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="bg-surface border border-border rounded-lg p-5">
                      <h3 className="text-[13px] font-medium mb-3">Audience signals</h3>
                      <ul className="space-y-2 text-[12px] text-text/85">
                        {selectedReport.audienceSignals.map((s, i) => (
                          <li key={i} className="leading-relaxed">
                            — {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-surface border border-border rounded-lg p-5">
                      <h3 className="text-[13px] font-medium mb-3">Content gaps</h3>
                      <ul className="space-y-2 text-[12px] text-text/85">
                        {selectedReport.contentGaps.map((c, i) => (
                          <li key={i} className="leading-relaxed">
                            — {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
