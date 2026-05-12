
import { TopBar } from "@/components/TopBar";
import { leads } from "@/lib/mock-data";
import { Send, MessageSquare, Mail, Bell, Sparkles, ArrowRight, CheckCheck, Clock, AlertCircle } from "lucide-react";
import { cn, relativeTime } from "@/lib/utils";
import { useState, useEffect } from "react";

interface OutboundItem {
  id: string;
  channel: "whatsapp" | "sms" | "email";
  template: string;
  recipient: string;
  scheduledFor: Date;
  status: "queued" | "sending" | "sent" | "delivered" | "read";
}

interface InboundItem {
  id: string;
  leadName: string;
  leadId: string;
  channel: "whatsapp" | "sms";
  message: string;
  receivedAt: Date;
  intent: "confirmation" | "reschedule" | "question" | "cancellation" | "other";
  aiSuggestion: string;
  status: "pending" | "responded";
}

const sampleOutbound: OutboundItem[] = [
  { id: "out_001", channel: "whatsapp", template: "appointment_confirmation_v3", recipient: "Pooja Sharma", scheduledFor: new Date(Date.now() + 30 * 1000), status: "queued" },
  { id: "out_002", channel: "whatsapp", template: "24h_reminder", recipient: "Anjali Reddy", scheduledFor: new Date(Date.now() + 2 * 60 * 1000), status: "queued" },
  { id: "out_003", channel: "sms", template: "appointment_reminder_dlt", recipient: "Meera Desai", scheduledFor: new Date(Date.now() + 5 * 60 * 1000), status: "queued" },
  { id: "out_004", channel: "whatsapp", template: "post_visit_thanks", recipient: "Riya Patel", scheduledFor: new Date(Date.now() - 2 * 60 * 1000), status: "sent" },
  { id: "out_005", channel: "email", template: "centre_directions", recipient: "Kavya Nair", scheduledFor: new Date(Date.now() - 8 * 60 * 1000), status: "delivered" },
  { id: "out_006", channel: "whatsapp", template: "appointment_confirmation_v3", recipient: "Tanya Mehta", scheduledFor: new Date(Date.now() - 15 * 60 * 1000), status: "read" },
  { id: "out_007", channel: "whatsapp", template: "nurture_week_1", recipient: "Sneha Gupta", scheduledFor: new Date(Date.now() - 22 * 60 * 1000), status: "delivered" },
  { id: "out_008", channel: "sms", template: "reschedule_options_dlt", recipient: "Priti Joshi", scheduledFor: new Date(Date.now() - 35 * 60 * 1000), status: "delivered" },
];

const sampleInbound: InboundItem[] = [
  {
    id: "in_001",
    leadName: "Anjali Reddy",
    leadId: leads[1]?.id || "lead_0001",
    channel: "whatsapp",
    message: "Haan ji confirm hai. Kal 11:30 baje aa rahi hoon Andheri centre.",
    receivedAt: new Date(Date.now() - 45 * 1000),
    intent: "confirmation",
    aiSuggestion: "Acknowledge confirmation, send centre location pin + parking info, mention 24h pre-visit reminder will follow.",
    status: "pending",
  },
  {
    id: "in_002",
    leadName: "Divya Lal",
    leadId: leads[5]?.id || "lead_0005",
    channel: "whatsapp",
    message: "Sorry kal 11:30 nahi aa paungi. Kya friday available hai?",
    receivedAt: new Date(Date.now() - 3 * 60 * 1000),
    intent: "reschedule",
    aiSuggestion: "Offer 3 Friday slots: 11:00, 14:30, 16:00 at Hyderabad-Banjara Hills centre. Confirm same doctor (Dr. Nisha Mehta) availability.",
    status: "pending",
  },
  {
    id: "in_003",
    leadName: "Kavya Nair",
    leadId: leads[8]?.id || "lead_0008",
    channel: "whatsapp",
    message: "Consultation cost kitna hoga? Pehle baar aa rahe hain.",
    receivedAt: new Date(Date.now() - 8 * 60 * 1000),
    intent: "question",
    aiSuggestion: "Initial consultation ₹1,500 (45 min). Includes basic AMH/AFC indication if scans needed. Insurance reimbursable in many policies — share insurance helper link.",
    status: "pending",
  },
  {
    id: "in_004",
    leadName: "Pooja Sharma",
    leadId: leads[0]?.id || "lead_0000",
    channel: "whatsapp",
    message: "Mere husband bhi aa sakte hain consultation pe?",
    receivedAt: new Date(Date.now() - 12 * 60 * 1000),
    intent: "question",
    aiSuggestion: "Yes — strongly recommended both partners attend. Confirm partner attendance updates the appointment record. Mention semen analysis can be done same day if convenient.",
    status: "pending",
  },
  {
    id: "in_005",
    leadName: "Aditi Bose",
    leadId: leads[12]?.id || "lead_0012",
    channel: "whatsapp",
    message: "Cancel karna hai. Family situation mein change.",
    receivedAt: new Date(Date.now() - 25 * 60 * 1000),
    intent: "cancellation",
    aiSuggestion: "Acknowledge gracefully without pressure. Offer to keep contact open for future ('jab bhi aap ready ho'). Move to NURTURE state — re-engage in 60 days with educational content, no sales push.",
    status: "responded",
  },
];

const channelIcon = { whatsapp: MessageSquare, sms: Bell, email: Mail };
const channelColor = {
  whatsapp: "text-emerald-400",
  sms: "text-amber-400",
  email: "text-blue-400",
};

const intentColor = {
  confirmation: "bg-success/15 text-success border-success/30",
  reschedule: "bg-warning/15 text-warning border-warning/30",
  question: "bg-accent/15 text-accent border-accent/30",
  cancellation: "bg-danger/15 text-danger border-danger/30",
  other: "bg-faint/30 text-muted border-border",
};

const statusIcon = { queued: Clock, sending: Send, sent: CheckCheck, delivered: CheckCheck, read: CheckCheck };

export default function FollowupsPage() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 5000); return () => clearInterval(t); }, []);

  const queuedCount = sampleOutbound.filter(o => o.status === "queued").length;
  const pendingInbound = sampleInbound.filter(i => i.status === "pending").length;
  const sentToday = sampleOutbound.filter(o => o.status !== "queued").length + 287;

  return (
    <>
      <TopBar title="Follow-ups" subtitle={`agent 5 · ${queuedCount} queued · ${pendingInbound} pending replies`} />
      <div className="flex-1 p-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Send className="size-3.5 text-muted" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Sent today</div>
            </div>
            <div className="text-[24px] font-medium num">{sentToday}</div>
            <div className="text-[10.5px] text-success mt-1">94% delivery rate</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="size-3.5 text-warning" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Queued</div>
            </div>
            <div className="text-[24px] font-medium num">{queuedCount}</div>
            <div className="text-[10.5px] text-subtle mt-1">next dispatch in 30s</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="size-3.5 text-success" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Inbound replies</div>
            </div>
            <div className="text-[24px] font-medium num">{pendingInbound}</div>
            <div className="text-[10.5px] text-warning mt-1">awaiting AI suggestion review</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCheck className="size-3.5 text-emerald-400" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Confirm rate</div>
            </div>
            <div className="text-[24px] font-medium num text-emerald-300">86%</div>
            <div className="text-[10.5px] text-subtle mt-1">via 24h reminder loop</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Outbound queue */}
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="size-3.5 text-agent-5" />
                <div className="text-[13px] font-medium">Outbound queue</div>
              </div>
              <div className="text-[11px] text-subtle font-mono">{sampleOutbound.length} recent</div>
            </div>
            <div className="divide-y divide-border">
              {sampleOutbound.map(o => {
                const ChIcon = channelIcon[o.channel];
                const StIcon = statusIcon[o.status];
                const isFuture = o.scheduledFor > new Date();
                return (
                  <div key={o.id} className="px-5 py-3 flex items-start gap-3">
                    <div className={cn("size-7 rounded-md bg-surface-2 flex items-center justify-center mt-0.5")}>
                      <ChIcon className={cn("size-3.5", channelColor[o.channel])} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[12.5px] font-medium">{o.recipient}</span>
                        <span className="text-[9.5px] font-mono text-subtle">·</span>
                        <span className="text-[10.5px] font-mono text-muted">{o.template}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <StIcon className={cn(
                          "size-3",
                          o.status === "read" ? "text-accent" :
                          o.status === "delivered" || o.status === "sent" ? "text-success" :
                          "text-muted"
                        )} strokeWidth={2.5} />
                        <span className="text-[10.5px] font-mono text-muted capitalize">{o.status}</span>
                        <span className="text-[9.5px] text-subtle">·</span>
                        <span className="text-[10.5px] font-mono text-subtle">
                          {isFuture ? `in ${Math.max(1, Math.floor((o.scheduledFor.getTime() - Date.now()) / 1000))}s` : relativeTime(o.scheduledFor)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inbound replies */}
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="size-3.5 text-agent-5" />
                <div className="text-[13px] font-medium">Inbound replies</div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-warning/15 text-warning border border-warning/30">{pendingInbound}</span>
              </div>
              <div className="text-[11px] text-subtle font-mono">last 30 min</div>
            </div>
            <div className="divide-y divide-border max-h-[640px] overflow-y-auto">
              {sampleInbound.map(i => {
                const ChIcon = channelIcon[i.channel];
                return (
                  <div key={i.id} className={cn("px-5 py-4", i.status === "pending" && "bg-warning/[0.02]")}>
                    <div className="flex items-start gap-3 mb-2">
                      <div className="size-7 rounded-md bg-surface-2 flex items-center justify-center mt-0.5 shrink-0">
                        <ChIcon className={cn("size-3.5", channelColor[i.channel])} strokeWidth={2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[12.5px] font-medium">{i.leadName}</span>
                          <span className={cn("text-[9.5px] font-mono px-1.5 py-0.5 rounded border capitalize", intentColor[i.intent])}>
                            {i.intent}
                          </span>
                          <span className="text-[10px] text-subtle font-mono ml-auto">{relativeTime(i.receivedAt)}</span>
                        </div>
                        <div className="text-[12px] text-text/85 leading-relaxed bg-surface-2 rounded px-2.5 py-1.5">
                          {i.message}
                        </div>
                      </div>
                    </div>
                    <div className="ml-10 mt-2.5 bg-accent/5 border border-accent/20 rounded-md p-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Sparkles className="size-3 text-accent" strokeWidth={2.5} />
                        <span className="text-[10px] font-medium text-accent uppercase tracking-wider">AI suggested reply</span>
                      </div>
                      <div className="text-[11.5px] text-text/85 leading-relaxed">{i.aiSuggestion}</div>
                      {i.status === "pending" && (
                        <div className="flex items-center gap-2 mt-2.5">
                          <button className="text-[11px] px-2.5 h-7 rounded-md bg-accent text-white font-medium hover:bg-accent/90 flex items-center gap-1">
                            Send <ArrowRight className="size-3" />
                          </button>
                          <button className="text-[11px] px-2.5 h-7 rounded-md border border-border text-muted hover:text-text">Edit</button>
                          <button className="text-[11px] px-2.5 h-7 rounded-md text-muted hover:text-text">Skip</button>
                        </div>
                      )}
                      {i.status === "responded" && (
                        <div className="text-[10.5px] text-success font-mono mt-2">✓ responded · auto-applied</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* DLT/Compliance footer */}
        <div className="bg-surface/50 border border-border rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="size-4 text-muted shrink-0" strokeWidth={2} />
          <div className="text-[11.5px] text-muted leading-relaxed">
            All SMS dispatched via DLT-registered templates · MSG91 · WhatsApp via official BSP (verified business) · TRAI DND scrub applied · DPDP consent verified before send
          </div>
        </div>
      </div>
    </>
  );
}
