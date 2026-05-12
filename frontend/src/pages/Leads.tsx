
import { TopBar } from "@/components/TopBar";
import { leads, type LeadState } from "@/lib/mock-data";
import { Instagram, Facebook, Globe, MessageSquare, Search as SearchIcon, Phone, Filter, Download } from "lucide-react";
import { cn, relativeTime } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useState } from "react";

const sourceIcons = {
  META_INSTAGRAM: Instagram,
  META_FACEBOOK: Facebook,
  WEBSITE_FORM: Globe,
  GOOGLE_SEARCH: SearchIcon,
  GOOGLE_DISPLAY: SearchIcon,
  WHATSAPP_INBOUND: MessageSquare,
};

const stateColors: Record<LeadState, string> = {
  NEW: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  ENRICHED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  CALL_QUEUED: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  CALLING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  CALL_COMPLETED: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  QUALIFIED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  UNQUALIFIED: "bg-faint text-muted border-border",
  CALLBACK_REQUESTED: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  APPOINTMENT_BOOKED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CONFIRMED: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  ATTENDED: "bg-emerald-600/30 text-emerald-200 border-emerald-500/50",
  NO_SHOW: "bg-red-500/10 text-red-400 border-red-500/20",
  CONVERTED: "bg-emerald-700/40 text-emerald-100 border-emerald-500/60",
  NURTURE: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  LOST: "bg-red-500/10 text-muted border-border",
  DO_NOT_CONTACT: "bg-red-700/20 text-red-400 border-red-500/30",
};

export default function LeadsPage() {
  const [filter, setFilter] = useState<string>("All");

  const filtered = filter === "All"
    ? leads
    : filter === "Hot (60+)"
    ? leads.filter(l => l.score && l.score >= 60)
    : filter === "Today"
    ? leads.filter(l => l.capturedAt.getTime() > Date.now() - 24 * 60 * 60 * 1000)
    : filter === "DNC"
    ? leads.filter(l => l.state_ === "DO_NOT_CONTACT")
    : leads;

  return (
    <>
      <TopBar title="Leads" subtitle={`${leads.length.toLocaleString()} captured · all sources · live`} />
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {["All", "Today", "Hot (60+)", "Calling", "Booked", "DNC"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 h-8 rounded-md text-[12px] font-medium transition-colors",
                  filter === f ? "bg-surface-3 text-text border border-border-strong" : "text-muted hover:text-text hover:bg-surface"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button className="px-2.5 h-8 rounded-md border border-border text-[12px] text-muted hover:text-text flex items-center gap-1.5">
              <Filter className="size-3.5" /> Filter
            </button>
            <button className="px-2.5 h-8 rounded-md border border-border text-[12px] text-muted hover:text-text flex items-center gap-1.5">
              <Download className="size-3.5" /> Export
            </button>
          </div>
        </div>

        {/* Leads table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-bg z-10">
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Lead</th>
                <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Source</th>
                <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Location</th>
                <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">State</th>
                <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Score</th>
                <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Captured</th>
                <th className="px-3 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map((l) => {
                const SrcIcon = sourceIcons[l.source];
                return (
                  <tr key={l.id} className="border-b border-border hover:bg-surface-2/40 transition-colors group">
                    <td className="px-6 py-3">
                      <Link to={`/leads/${l.id}`}>
                        <div className="text-[12.5px] font-medium hover:text-accent transition-colors">{l.fullName}</div>
                        <div className="text-[10.5px] text-subtle font-mono mt-0.5">{l.phoneE164.slice(0, 6)} ***** {l.phoneE164.slice(-3)}</div>
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <SrcIcon className="size-3.5 text-muted" strokeWidth={1.75} />
                        <span className="text-[11px] text-muted">{l.source.replace(/_/g, " ").toLowerCase()}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[11.5px] text-muted">
                      <div>{l.city}</div>
                      <div className="text-[10px] text-subtle font-mono">{l.preferredLanguage}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn("text-[10px] font-mono px-2 py-1 rounded border", stateColors[l.state_])}>
                        {l.state_.toLowerCase().replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {l.score ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <div className="h-1 w-10 bg-border rounded-full overflow-hidden">
                            <div className={cn("h-full", l.score >= 70 ? "bg-success" : l.score >= 50 ? "bg-warning" : "bg-muted")} style={{ width: `${l.score}%` }} />
                          </div>
                          <span className="text-[11px] font-mono num w-7 text-right">{l.score}</span>
                        </div>
                      ) : <span className="text-subtle text-[11px]">—</span>}
                    </td>
                    <td className="px-3 py-3 text-right text-[11px] text-muted font-mono">{relativeTime(l.capturedAt)}</td>
                    <td className="px-3 py-3">
                      <Link to={`/leads/${l.id}`} className="size-7 rounded-md hover:bg-surface-3 flex items-center justify-center text-subtle opacity-0 group-hover:opacity-100 transition-opacity">
                        <Phone className="size-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
