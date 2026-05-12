
import { TopBar } from "@/components/TopBar";
import { calls, leads, sampleTranscript } from "@/lib/mock-data";
import { ArrowLeft, Phone, Play, Download, Star, ThumbsUp, ThumbsDown, Languages } from "lucide-react";
import { cn, relativeTime } from "@/lib/utils";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";

export default function CallDetailPage() {
  const params = useParams<{ id: string }>();
  const call = calls.find((c) => c.id === params.id);
  if (!call) return <div className="p-6 text-muted">Call not found.</div>;

  const lead = leads.find((l) => l.id === call.leadId);
  const transcript = sampleTranscript;

  // Status timeline
  const statusEvents = [
    { stage: "Queued", ts: new Date(call.startedAt.getTime() - 30 * 1000), done: true },
    { stage: "Dialing", ts: new Date(call.startedAt.getTime() - 5 * 1000), done: true },
    { stage: "Ringing", ts: call.startedAt, done: true },
    { stage: "Answered", ts: new Date(call.startedAt.getTime() + 4 * 1000), done: call.status === "COMPLETED" || call.status === "IN_PROGRESS" },
    { stage: "Recording disclosure", ts: new Date(call.startedAt.getTime() + 6 * 1000), done: call.status === "COMPLETED" || call.status === "IN_PROGRESS" },
    { stage: "Conversation", ts: new Date(call.startedAt.getTime() + 10 * 1000), done: call.status === "COMPLETED" || call.status === "IN_PROGRESS" },
    { stage: "Completed", ts: call.endedAt || new Date(), done: call.status === "COMPLETED" },
  ];

  return (
    <>
      <TopBar title="Call detail" subtitle={`${call.id} · ${lead?.fullName}`} />
      <div className="flex-1 flex">
        <div className="flex-1 overflow-y-auto p-6">
          <Link to="/calls" className="text-[12px] text-muted hover:text-text flex items-center gap-1.5 mb-5">
            <ArrowLeft className="size-3.5" /> Back to calls
          </Link>

          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-[22px] font-medium leading-tight">{lead?.fullName}</h1>
                <span className="text-[10px] font-mono px-2 py-1 rounded border border-success/30 bg-success/10 text-success">
                  {call.outcome?.toLowerCase().replace(/_/g, " ")}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[12px] text-muted">
                <span className="flex items-center gap-1.5"><Phone className="size-3" /> attempt {call.attemptNumber} of 3</span>
                <span className="flex items-center gap-1.5"><Languages className="size-3" /> Hindi</span>
                {call.durationSec && <span className="font-mono">{Math.floor(call.durationSec / 60)}:{String(call.durationSec % 60).padStart(2, "0")} duration</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 h-9 rounded-md border border-border text-[12px] text-muted hover:text-text flex items-center gap-1.5">
                <Download className="size-3.5" /> Download recording
              </button>
              <button className="px-3 h-9 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90 flex items-center gap-1.5">
                <Play className="size-3.5 fill-white" /> Play recording
              </button>
            </div>
          </div>

          {/* Status timeline */}
          <div className="bg-surface border border-border rounded-lg p-5 mb-5">
            <div className="text-[13px] font-medium mb-4">Call timeline</div>
            <div className="flex items-center justify-between gap-1">
              {statusEvents.map((s, i) => (
                <div key={i} className="flex flex-col items-center flex-1 relative">
                  {i < statusEvents.length - 1 && (
                    <div className={cn("absolute top-2 left-[55%] w-[90%] h-px", s.done ? "bg-success" : "bg-border")} />
                  )}
                  <div className={cn(
                    "size-4 rounded-full border-2 z-10 mb-2",
                    s.done ? "bg-success border-success" : "bg-surface border-border"
                  )} />
                  <div className={cn("text-[10.5px] text-center", s.done ? "text-text" : "text-subtle")}>{s.stage}</div>
                  <div className="text-[9.5px] text-subtle font-mono mt-0.5">
                    {s.ts.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transcript */}
          <div className="bg-surface border border-border rounded-lg overflow-hidden mb-5">
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
              <div className="text-[13px] font-medium">Transcript</div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted font-mono">17 turns · {Math.round(transcript[transcript.length - 1].tMs / 1000)}s</span>
                <button className="text-[11px] text-muted hover:text-text">Translate to English</button>
              </div>
            </div>
            <div className="p-5 max-h-[420px] overflow-y-auto space-y-3">
              {transcript.map((line, i) => (
                <div key={i} className={cn("flex gap-3", line.speaker === "lead" && "flex-row-reverse")}>
                  <div className={cn(
                    "size-7 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0",
                    line.speaker === "agent" ? "bg-agent-3/15 text-agent-3" : "bg-surface-3 text-muted"
                  )}>
                    {line.speaker === "agent" ? "A" : lead?.fullName.charAt(0)}
                  </div>
                  <div className={cn("max-w-[75%]", line.speaker === "lead" && "text-right")}>
                    <div className={cn(
                      "rounded-lg px-3.5 py-2 text-[13px] leading-relaxed",
                      line.speaker === "agent" ? "bg-surface-2 text-text" : "bg-accent/15 text-text"
                    )}>
                      {line.text}
                    </div>
                    <div className="text-[10px] text-subtle font-mono mt-1 px-1">
                      {line.speaker === "agent" ? "Asha · agent" : "lead"} · {Math.floor(line.tMs / 1000)}s
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right rail: captured data */}
        <div className="w-[320px] border-l border-border bg-surface/40 overflow-y-auto p-5 space-y-5">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted font-medium mb-2">Qualification</div>
            <div className="bg-surface border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Star className="size-4 text-success fill-success" strokeWidth={2} />
                <span className="text-[15px] font-medium num">{call.qualificationScore} / 100</span>
                <span className="text-[10px] font-mono text-success ml-auto">QUALIFIED</span>
              </div>
              <div className="text-[12px] text-text/85 leading-relaxed">{call.qualificationReason}</div>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted font-medium mb-2">Sentiment</div>
            <div className="bg-surface border border-border rounded-lg p-4 flex items-center gap-3">
              <ThumbsUp className="size-4 text-success" strokeWidth={2} />
              <span className="text-[13px] font-medium capitalize">{call.sentiment || "positive"}</span>
              <span className="text-[10px] font-mono text-subtle ml-auto">+0.78</span>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted font-medium mb-2">Captured variables</div>
            <div className="bg-surface border border-border rounded-lg divide-y divide-border">
              {[
                ["next_action", "book_appointment"],
                ["preferred_centre", "Koramangala (Bangalore)"],
                ["preferred_slot_1", "Friday · 15:00"],
                ["language_used", "Hindi"],
                ["age_range", "30-35"],
                ["ttc_duration", "3 years"],
                ["prior_treatment", "1× IUI failed"],
                ["partner_attending", "yes"],
              ].map(([k, v]) => (
                <div key={k} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="text-muted font-mono">{k}</span>
                  <span className="text-text/90 text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted font-medium mb-2">Telephony</div>
            <div className="bg-surface border border-border rounded-lg p-4 space-y-2 text-[11.5px]">
              <div className="flex justify-between"><span className="text-muted font-mono">provider</span><span>Exotel + Bland AI</span></div>
              <div className="flex justify-between"><span className="text-muted font-mono">cost</span><span className="font-mono">₹14.20</span></div>
              <div className="flex justify-between"><span className="text-muted font-mono">recording</span><span className="text-success">stored · 2yr retention</span></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
