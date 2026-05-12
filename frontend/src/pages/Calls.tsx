
import { TopBar } from "@/components/TopBar";
import { calls, leads, overviewKPIs } from "@/lib/mock-data";
import { Phone, PhoneIncoming, PhoneOff, Voicemail, Headphones, FileAudio } from "lucide-react";
import { cn, formatNumber, relativeTime } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

const statusMeta: Record<string, { color: string; bg: string; label: string; animate: boolean }> = {
  QUEUED: { color: "text-muted", bg: "bg-faint/30", label: "queued", animate: false },
  DIALING: { color: "text-amber-400", bg: "bg-amber-500/10", label: "dialing", animate: true },
  RINGING: { color: "text-amber-300", bg: "bg-amber-500/15", label: "ringing", animate: true },
  IN_PROGRESS: { color: "text-success", bg: "bg-success/15", label: "in progress", animate: true },
  COMPLETED: { color: "text-success", bg: "bg-success/10", label: "completed", animate: false },
  NO_ANSWER: { color: "text-muted", bg: "bg-faint/20", label: "no answer", animate: false },
  BUSY: { color: "text-warning", bg: "bg-warning/10", label: "busy", animate: false },
  FAILED: { color: "text-danger", bg: "bg-danger/10", label: "failed", animate: false },
  VOICEMAIL: { color: "text-purple-400", bg: "bg-purple-500/10", label: "voicemail", animate: false },
};

export default function CallsPage() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 1000); return () => clearInterval(t); }, []);

  const k = overviewKPIs.calls;
  const liveCalls = calls.filter(c => c.status === "RINGING" || c.status === "DIALING" || c.status === "IN_PROGRESS");

  return (
    <>
      <TopBar title="Calls" subtitle={`agent 3 · ${liveCalls.length} active now`} />
      <div className="flex-1 p-6 space-y-5">
        {/* Live stats */}
        <div className="grid grid-cols-6 gap-3">
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Dialed</div>
            <div className="text-[22px] font-medium num">{formatNumber(k.dialed)}</div>
          </div>
          <div className="bg-accent/5 border border-accent/30 rounded-lg p-4 relative">
            <div className="text-[10.5px] uppercase tracking-wider text-accent mb-1.5 flex items-center gap-1.5">
              <span className="size-1 rounded-full bg-accent animate-pulse-soft" /> Ringing
            </div>
            <div className="text-[22px] font-medium num text-accent">{liveCalls.filter(c => c.status === "RINGING").length}</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Received</div>
            <div className="text-[22px] font-medium num">{formatNumber(k.received)}</div>
            <div className="text-[10.5px] text-subtle mt-0.5">{Math.round(k.connectRate * 100)}% rate</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">No answer</div>
            <div className="text-[22px] font-medium num">{formatNumber(k.breakdown.noAnswer)}</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Busy</div>
            <div className="text-[22px] font-medium num">{formatNumber(k.breakdown.busy)}</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Voicemail</div>
            <div className="text-[22px] font-medium num">{formatNumber(k.breakdown.voicemail)}</div>
          </div>
        </div>

        {/* Live calls bar */}
        {liveCalls.length > 0 && (
          <div className="bg-accent/5 border border-accent/20 rounded-lg p-4">
            <div className="text-[12px] font-medium text-accent mb-3 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent animate-pulse-soft" />
              Active calls right now ({liveCalls.length})
            </div>
            <div className="space-y-2">
              {liveCalls.slice(0, 4).map(c => {
                const lead = leads.find(l => l.id === c.leadId);
                const meta = statusMeta[c.status];
                return (
                  <Link key={c.id} to={`/calls/${c.id}`} className="bg-surface border border-border rounded-md p-3 flex items-center gap-3 hover:border-border-strong transition-colors">
                    <div className={cn("size-9 rounded-md flex items-center justify-center", meta.bg)}>
                      <PhoneIncoming className={cn("size-4", meta.color, meta.animate && "animate-pulse-soft")} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium">{lead?.fullName}</div>
                      <div className="text-[11px] text-muted font-mono">{lead?.city} · {lead?.preferredLanguage} · attempt {c.attemptNumber}</div>
                    </div>
                    <div className="text-right">
                      <div className={cn("text-[11px] font-mono", meta.color)}>{meta.label}</div>
                      <div className="text-[10.5px] text-subtle font-mono">
                        {Math.floor((Date.now() - c.startedAt.getTime()) / 1000)}s elapsed
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Calls table */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
            <div className="text-[13px] font-medium">All calls</div>
            <div className="text-[11px] text-subtle font-mono">{calls.length} total · last 7 days</div>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-surface-2">
                <th className="text-left px-5 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Lead</th>
                <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Status</th>
                <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Outcome</th>
                <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Score</th>
                <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Duration</th>
                <th className="text-right px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Started</th>
                <th className="px-3 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {calls.slice(0, 30).map((c) => {
                const lead = leads.find(l => l.id === c.leadId);
                const meta = statusMeta[c.status];
                return (
                  <tr key={c.id} className="border-b border-border last:border-b-0 hover:bg-surface-2/40 group">
                    <td className="px-5 py-3">
                      <div className="text-[12.5px] font-medium">{lead?.fullName}</div>
                      <div className="text-[10.5px] text-subtle font-mono">{c.id} · attempt {c.attemptNumber}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn("text-[10px] font-mono px-2 py-1 rounded border inline-flex items-center gap-1.5", meta.color, meta.bg, "border-current/30")}>
                        {meta.animate && <span className="size-1 rounded-full bg-current animate-pulse-soft" />}
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11.5px] text-muted">{c.outcome ? c.outcome.toLowerCase().replace(/_/g, " ") : "—"}</td>
                    <td className="px-3 py-3 text-right text-[11.5px] font-mono num">{c.qualificationScore ?? "—"}</td>
                    <td className="px-3 py-3 text-right text-[11.5px] font-mono">
                      {c.durationSec ? `${Math.floor(c.durationSec / 60)}:${String(c.durationSec % 60).padStart(2, "0")}` : "—"}
                    </td>
                    <td className="px-3 py-3 text-right text-[11px] text-muted font-mono">{relativeTime(c.startedAt)}</td>
                    <td className="px-3 py-3">
                      <Link to={`/calls/${c.id}`} className="size-7 rounded-md hover:bg-surface-3 flex items-center justify-center text-subtle opacity-0 group-hover:opacity-100">
                        <FileAudio className="size-3.5" />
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
