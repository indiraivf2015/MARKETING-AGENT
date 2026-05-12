
import { useEffect, useState } from "react";
import {
  PhoneIncoming, PhoneOff, Send, UserPlus, CalendarPlus, Phone, CheckCircle2,
  Star, Image as ImageIcon, Bell, FileSearch, Voicemail, TrendingUp, RefreshCw, MessageSquare,
} from "lucide-react";
import { generateInitialFeed, nextFeedEvent, type FeedEvent, type AgentKey } from "@/lib/mock-data";
import { relativeTime, cn } from "@/lib/utils";

const iconMap: Record<string, any> = {
  "phone-incoming": PhoneIncoming,
  "phone-x": PhoneOff,
  send: Send,
  "user-plus": UserPlus,
  "calendar-plus": CalendarPlus,
  phone: Phone,
  check: CheckCircle2,
  star: Star,
  image: ImageIcon,
  bell: Bell,
  "file-search": FileSearch,
  voicemail: Voicemail,
  "trending-up": TrendingUp,
  refresh: RefreshCw,
  message: MessageSquare,
};

const agentColors: Record<AgentKey, { bg: string; text: string; label: string; num: number }> = {
  research: { bg: "bg-agent-1/10", text: "text-agent-1", label: "Research", num: 1 },
  campaign: { bg: "bg-agent-2/10", text: "text-agent-2", label: "Campaign", num: 2 },
  calling: { bg: "bg-agent-3/10", text: "text-agent-3", label: "Calling", num: 3 },
  appointment: { bg: "bg-agent-4/10", text: "text-agent-4", label: "Booking", num: 4 },
  followup: { bg: "bg-agent-5/10", text: "text-agent-5", label: "Follow-up", num: 5 },
};

export function ActivityFeed({ filter }: { filter?: AgentKey | null }) {
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setEvents(generateInitialFeed(14));
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setEvents((prev) => {
        const next = nextFeedEvent();
        return [next, ...prev].slice(0, 16);
      });
    }, 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  const visible = filter ? events.filter((e) => e.agent === filter) : events;

  return (
    <div className="bg-surface border border-border rounded-lg flex flex-col">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-success animate-pulse-soft" />
          <span className="text-[13px] font-medium">Live activity</span>
          {filter && (
            <span className="text-[11px] font-mono text-muted">
              · agent {agentColors[filter].num} · {agentColors[filter].label.toLowerCase()}
            </span>
          )}
        </div>
        <span className="text-[11px] font-mono text-subtle">{visible.length} events</span>
      </div>
      <div className="p-2 flex-1 overflow-y-auto max-h-[420px]">
        {visible.length === 0 && (
          <div className="text-[12px] text-subtle text-center py-12">no events for this agent yet</div>
        )}
        {visible.map((e) => {
          const Icon = iconMap[e.icon] || PhoneIncoming;
          const c = agentColors[e.agent];
          return (
            <div
              key={e.id}
              className="px-3 py-2.5 flex items-start gap-3 rounded-md hover:bg-surface-2 transition-colors animate-slide-in group cursor-pointer"
            >
              <div className={cn("size-7 rounded-md flex items-center justify-center shrink-0", c.bg)}>
                <Icon className={cn("size-3.5", c.text)} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] leading-snug">{e.msg}</div>
                <div className="text-[10.5px] text-subtle mt-1 font-mono flex items-center gap-2">
                  <span>{relativeTime(e.ts)}</span>
                  <span className="text-faint">·</span>
                  <span className={c.text}>A{c.num} {c.label.toLowerCase()}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
