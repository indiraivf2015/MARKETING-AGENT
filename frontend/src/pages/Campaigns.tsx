
import { TopBar } from "@/components/TopBar";
import { api, ApiError } from "@/lib/api";
import { Instagram, Facebook, Globe, Search as SearchIcon, Plus, Pause, Play, Loader2 } from "lucide-react";
import { formatINR, formatNumber, cn } from "@/lib/utils";
import { useCallback, useEffect, useMemo, useState } from "react";

const channelMeta = {
  META_INSTAGRAM: { icon: Instagram, label: "Instagram", color: "text-agent-2", bg: "bg-agent-2/10" },
  META_FACEBOOK: { icon: Facebook, label: "Facebook", color: "text-blue-500", bg: "bg-blue-500/10" },
  GOOGLE_SEARCH: { icon: SearchIcon, label: "Google Search", color: "text-agent-3", bg: "bg-agent-3/10" },
  GOOGLE_DISPLAY: { icon: SearchIcon, label: "Google Display", color: "text-agent-3", bg: "bg-agent-3/10" },
  WEBSITE: { icon: Globe, label: "Website", color: "text-agent-4", bg: "bg-agent-4/10" },
};

type ChannelKey = keyof typeof channelMeta;

const statusColors: Record<string, string> = {
  ACTIVE: "text-success bg-success/10 border-success/20",
  PAUSED: "text-warning bg-warning/10 border-warning/20",
  DRAFT: "text-muted bg-bg border-border",
  PENDING_APPROVAL: "text-accent bg-accent/10 border-accent/20",
  COMPLETED: "text-subtle bg-surface-2 border-border",
  REJECTED: "text-red-400 bg-red-500/10 border-red-500/20",
};

export interface CampaignRow {
  id: string;
  name: string;
  channel: ChannelKey;
  status: string;
  budgetInr: number;
  spendInr: number;
  impressions: number;
  clicks: number;
  leads: number;
  cpl: number;
  startDate: Date;
}

type FilterKey = "All" | "Active" | "Paused" | "Pending" | "Draft";

function mapApiCampaign(c: Record<string, unknown>): CampaignRow {
  const spendInr = Number(c.spendInr ?? 0);
  const leads = Number(c.leadsCount ?? 0);
  const cpl = leads > 0 ? Math.round(spendInr / leads) : 0;
  const ch = String(c.channel ?? "WEBSITE");
  const channel = (ch in channelMeta ? ch : "WEBSITE") as ChannelKey;

  return {
    id: String(c.id),
    name: String(c.name ?? "Untitled"),
    channel,
    status: String(c.status ?? "DRAFT"),
    budgetInr: Number(c.budgetInr ?? 0),
    spendInr,
    impressions: Number(c.impressions ?? 0),
    clicks: Number(c.clicks ?? 0),
    leads,
    cpl,
    startDate: c.startDate ? new Date(String(c.startDate)) : new Date(),
  };
}

export default function CampaignsPage() {
  const [rows, setRows] = useState<CampaignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("All");

  const load = useCallback(async () => {
    setError(null);
    try {
      const { campaigns } = await api.listCampaigns();
      setRows((campaigns ?? []).map((c: Record<string, unknown>) => mapApiCampaign(c)));
    } catch (e: unknown) {
      setError(e instanceof ApiError ? e.message : "Failed to load campaigns");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === "All") return rows;
    const map: Record<Exclude<FilterKey, "All">, string> = {
      Active: "ACTIVE",
      Paused: "PAUSED",
      Pending: "PENDING_APPROVAL",
      Draft: "DRAFT",
    };
    const want = map[filter as Exclude<FilterKey, "All">];
    return rows.filter((r) => r.status === want);
  }, [rows, filter]);

  const activeCount = rows.filter((c) => c.status === "ACTIVE").length;
  const totalSpend = rows.reduce((sum, c) => sum + c.spendInr, 0);
  const totalLeads = rows.reduce((sum, c) => sum + c.leads, 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const filters: FilterKey[] = ["All", "Active", "Paused", "Pending", "Draft"];

  return (
    <>
      <TopBar title="Campaigns" subtitle="agent 2 · campaign & lead generation" />
      <div className="flex-1 p-6 space-y-5">
        {error && (
          <div className="text-[13px] text-red-400 border border-red-500/30 rounded-lg px-4 py-2">{error}</div>
        )}

        <div className="grid grid-cols-4 gap-3">
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Active campaigns</div>
            <div className="text-[26px] font-medium num">{loading ? "—" : activeCount}</div>
            <div className="text-[11px] text-subtle mt-1.5">from API · {rows.length} total</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Total spend</div>
            <div className="text-[26px] font-medium num">{loading ? "—" : formatINR(totalSpend)}</div>
            <div className="text-[11px] text-subtle mt-1.5">recorded in MM</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Leads generated</div>
            <div className="text-[26px] font-medium num">{loading ? "—" : formatNumber(totalLeads)}</div>
            <div className="text-[11px] text-subtle mt-1.5">attributed to campaigns</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[11px] text-muted uppercase tracking-wider mb-2">Avg CPL</div>
            <div className="text-[26px] font-medium num">{loading ? "—" : `₹${avgCpl}`}</div>
            <div className="text-[11px] text-subtle mt-1.5">when lead count &gt; 0</div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 flex-wrap">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 h-8 rounded-md text-[12px] font-medium transition-colors",
                  filter === f ? "bg-surface border border-border-strong" : "text-muted hover:text-text hover:bg-surface",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="px-3 h-8 rounded-md bg-accent/50 text-white/80 text-[12px] font-medium cursor-not-allowed flex items-center gap-1.5"
            title="Create campaign not implemented yet"
          >
            <Plus className="size-3.5" />
            New campaign
          </button>
        </div>

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-muted text-[14px]">
              <Loader2 className="size-4 animate-spin" />
              Loading campaigns…
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 px-6 text-center text-[13px] text-muted">
              {rows.length === 0
                ? "No campaigns yet. Promote an opportunity from Research to create a draft."
                : "No campaigns match this filter."}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-surface-2">
                  <th className="text-left px-4 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Campaign
                  </th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Channel
                  </th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Budget
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Impr.
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Clicks
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Leads
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    Spend
                  </th>
                  <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">
                    CPL
                  </th>
                  <th className="px-3 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const meta = channelMeta[c.channel];
                  const Icon = meta.icon;
                  const badgeClass = statusColors[c.status] ?? statusColors.DRAFT;
                  return (
                    <tr
                      key={c.id}
                      className="border-b border-border last:border-b-0 hover:bg-surface-2/50 transition-colors group"
                    >
                      <td className="px-4 py-3.5">
                        <div className="text-[12.5px] font-medium">{c.name}</div>
                        <div className="text-[10.5px] text-subtle font-mono mt-0.5 truncate max-w-[240px]">{c.id}</div>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className={cn("size-6 rounded flex items-center justify-center", meta.bg)}>
                            <Icon className={cn("size-3", meta.color)} strokeWidth={2} />
                          </div>
                          <span className="text-[11.5px] text-muted">{meta.label}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className={cn("text-[10px] font-mono px-2 py-1 rounded border", badgeClass)}>
                          {c.status.toLowerCase().replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num text-muted">
                        {formatINR(c.budgetInr)}
                      </td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num">{formatNumber(c.impressions)}</td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num">{formatNumber(c.clicks)}</td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num font-medium text-text">
                        {formatNumber(c.leads)}
                      </td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num text-muted">
                        {c.spendInr > 0 ? formatINR(c.spendInr) : "—"}
                      </td>
                      <td className="px-3 py-3.5 text-right text-[12px] font-mono num">
                        {c.cpl > 0 ? `₹${c.cpl}` : "—"}
                      </td>
                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          className="size-7 rounded-md hover:bg-surface-3 flex items-center justify-center text-subtle opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Pause/resume not wired"
                        >
                          {c.status === "ACTIVE" ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
