
import { TopBar } from "@/components/TopBar";
import { leads, calls, appointments } from "@/lib/mock-data";
import { ArrowLeft, MapPin, Languages, Calendar, Phone, MessageSquare, Mail, CheckCircle, XCircle, Clock, FileText } from "lucide-react";
import { cn, relativeTime } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const lead = leads.find((l) => l.id === params.id);
  if (!lead) return <div className="p-6 text-muted">Lead not found.</div>;

  const leadCalls = calls.filter((c) => c.leadId === lead.id).slice(0, 5);
  const leadAppts = appointments.filter((a) => a.leadId === lead.id);

  // simulated event timeline
  const events = [
    { ts: lead.capturedAt, type: "captured", text: `Lead captured from ${lead.source.replace(/_/g, " ").toLowerCase()}`, icon: FileText, color: "text-agent-2" },
    { ts: new Date(lead.capturedAt.getTime() + 5 * 60 * 1000), type: "consent", text: "Consent recorded · call · whatsapp · sms · email", icon: CheckCircle, color: "text-success" },
    { ts: new Date(lead.capturedAt.getTime() + 6 * 60 * 1000), type: "enriched", text: "Enriched · DND check passed · nearest centre identified", icon: CheckCircle, color: "text-agent-1" },
    ...leadCalls.map((c) => ({
      ts: c.startedAt,
      type: "call",
      text: c.summary || `Call attempt ${c.attemptNumber} · ${c.status.toLowerCase()}`,
      icon: Phone,
      color: c.outcome === "CONNECTED_QUALIFIED" ? "text-success" : c.outcome === "CONNECTED_UNQUALIFIED" ? "text-warning" : "text-muted",
    })),
    ...leadAppts.map((a) => ({
      ts: new Date(a.scheduledAt.getTime() - 24 * 60 * 60 * 1000),
      type: "appointment",
      text: `Appointment ${a.status.toLowerCase()} · ${a.centreName} · ${a.scheduledAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`,
      icon: Calendar,
      color: "text-agent-4",
    })),
  ].sort((a, b) => b.ts.getTime() - a.ts.getTime());

  return (
    <>
      <TopBar title="Lead detail" subtitle={`${lead.id} · ${lead.fullName}`} />
      <div className="flex-1 flex">
        <div className="flex-1 overflow-y-auto p-6">
          <Link to="/leads" className="text-[12px] text-muted hover:text-text flex items-center gap-1.5 mb-5">
            <ArrowLeft className="size-3.5" /> Back to all leads
          </Link>

          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-4">
              <div className="size-14 rounded-lg bg-agent-3/15 flex items-center justify-center text-[20px] font-medium text-agent-3">
                {lead.fullName.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <h1 className="text-[22px] font-medium leading-tight">{lead.fullName}</h1>
                <div className="text-[12.5px] text-muted font-mono mt-0.5">{lead.id}</div>
                <div className="flex items-center gap-3 mt-2.5 text-[12px] text-muted">
                  <span className="flex items-center gap-1.5"><Phone className="size-3" /> {lead.phoneE164}</span>
                  {lead.email && <span className="flex items-center gap-1.5"><Mail className="size-3" /> {lead.email}</span>}
                  <span className="flex items-center gap-1.5"><MapPin className="size-3" /> {lead.city}, {lead.state}</span>
                  <span className="flex items-center gap-1.5"><Languages className="size-3" /> {lead.preferredLanguage === "hi" ? "Hindi" : "English"}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 h-9 rounded-md border border-border text-[12px] text-muted hover:text-text flex items-center gap-1.5">
                <Phone className="size-3.5" /> Call now
              </button>
              <button className="px-3 h-9 rounded-md border border-border text-[12px] text-muted hover:text-text flex items-center gap-1.5">
                <MessageSquare className="size-3.5" /> WA message
              </button>
              <button className="px-3 h-9 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90">
                Book appointment
              </button>
            </div>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="bg-surface border border-border rounded-lg p-3.5">
              <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">State</div>
              <div className="text-[14px] font-medium">{lead.state_.toLowerCase().replace(/_/g, " ")}</div>
            </div>
            <div className="bg-surface border border-border rounded-lg p-3.5">
              <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Score</div>
              <div className="text-[14px] font-medium num">{lead.score ?? "—"}</div>
            </div>
            <div className="bg-surface border border-border rounded-lg p-3.5">
              <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Source</div>
              <div className="text-[14px] font-medium">{lead.source.replace(/_/g, " ").toLowerCase()}</div>
            </div>
            <div className="bg-surface border border-border rounded-lg p-3.5">
              <div className="text-[10.5px] uppercase tracking-wider text-muted mb-1.5">Captured</div>
              <div className="text-[14px] font-medium font-mono">{relativeTime(lead.capturedAt)}</div>
            </div>
          </div>

          {/* Form answers */}
          {lead.formAnswers && (
            <div className="bg-surface border border-border rounded-lg p-5 mb-5">
              <div className="text-[13px] font-medium mb-3">Form responses</div>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(lead.formAnswers).map(([q, a]) => (
                  <div key={q}>
                    <div className="text-[10.5px] uppercase tracking-wider text-subtle mb-1">{q}</div>
                    <div className="text-[12.5px]">{a}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-surface border border-border rounded-lg p-5">
            <div className="text-[13px] font-medium mb-4">Event timeline</div>
            <div className="relative space-y-3 pl-6 before:absolute before:top-2 before:left-[9px] before:w-px before:bottom-2 before:bg-border">
              {events.map((e, i) => {
                const Icon = e.icon;
                return (
                  <div key={i} className="relative">
                    <div className={cn("absolute -left-[22px] top-1 size-4 rounded-full border-2 border-bg flex items-center justify-center bg-surface-3")}>
                      <Icon className={cn("size-2", e.color)} strokeWidth={2.5} />
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="text-[12.5px] flex-1">{e.text}</div>
                      <div className="text-[10.5px] text-subtle font-mono shrink-0">{relativeTime(e.ts)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right panel: calls */}
        <div className="w-[340px] border-l border-border bg-surface/40 overflow-y-auto p-5">
          <div className="text-[13px] font-medium mb-3">Recent calls</div>
          {leadCalls.length === 0 && <div className="text-[12px] text-subtle">no calls yet</div>}
          <div className="space-y-2.5">
            {leadCalls.map((c) => (
              <Link
                key={c.id}
                to={`/calls/${c.id}`}
                className="block bg-surface border border-border rounded-lg p-3 hover:border-border-strong transition-colors"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-[10.5px] font-mono text-subtle">attempt {c.attemptNumber}</div>
                  <span className={cn(
                    "text-[10px] font-mono px-1.5 py-0.5 rounded border",
                    c.status === "COMPLETED" || c.status === "IN_PROGRESS" ? "border-success/30 text-success bg-success/10" :
                    c.status === "RINGING" || c.status === "DIALING" ? "border-warning/30 text-warning bg-warning/10" :
                    "border-border text-muted"
                  )}>{c.status.toLowerCase()}</span>
                </div>
                <div className="text-[12px] line-clamp-2">{c.summary || `Call ${c.status.toLowerCase()}`}</div>
                {c.qualificationScore && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="h-1 flex-1 bg-border rounded-full overflow-hidden">
                      <div className={cn("h-full", c.qualificationScore >= 60 ? "bg-success" : "bg-warning")} style={{ width: `${c.qualificationScore}%` }} />
                    </div>
                    <span className="text-[10px] font-mono num">{c.qualificationScore}</span>
                  </div>
                )}
                <div className="text-[10px] text-subtle font-mono mt-1.5">{relativeTime(c.startedAt)}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
