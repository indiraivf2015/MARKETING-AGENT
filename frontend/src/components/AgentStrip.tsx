
import { Link } from "react-router-dom";
import { Search, Megaphone, PhoneCall, CalendarCheck, MessageCircle, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";
import { overviewKPIs } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const agents = [
  {
    key: "research" as const,
    num: 1,
    name: "Research",
    icon: Search,
    color: "text-agent-1",
    bg: "bg-agent-1/10",
    href: "/research",
    headline: () => `${overviewKPIs.research.reportsThisWeek}`,
    sub: "reports this week",
    status: "healthy" as const,
  },
  {
    key: "campaign" as const,
    num: 2,
    name: "Campaign",
    icon: Megaphone,
    color: "text-agent-2",
    bg: "bg-agent-2/10",
    href: "/campaigns",
    headline: () => `${overviewKPIs.campaign.adsActive}`,
    sub: "ads live",
    status: "healthy" as const,
  },
  {
    key: "calling" as const,
    num: 3,
    name: "Calling",
    icon: PhoneCall,
    color: "text-agent-3",
    bg: "bg-agent-3/10",
    href: "/calls",
    headline: (live: number) => `${live}`,
    sub: "calls active now",
    status: "healthy" as const,
    live: true,
  },
  {
    key: "appointment" as const,
    num: 4,
    name: "Booking",
    icon: CalendarCheck,
    color: "text-agent-4",
    bg: "bg-agent-4/10",
    href: "/appointments",
    headline: () => `${overviewKPIs.appointments.booked}`,
    sub: "booked this week",
    status: "healthy" as const,
  },
  {
    key: "followup" as const,
    num: 5,
    name: "Follow-up",
    icon: MessageCircle,
    color: "text-agent-5",
    bg: "bg-agent-5/10",
    href: "/followups",
    headline: () => `${Math.round(overviewKPIs.appointments.confirmationRate * 100)}%`,
    sub: "confirm rate",
    status: "warning" as const,
  },
];

export function AgentStrip() {
  const [liveCallsActive, setLiveCallsActive] = useState(7);

  useEffect(() => {
    const t = setInterval(() => {
      setLiveCallsActive(5 + Math.floor(Math.random() * 5));
    }, 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="grid grid-cols-5 gap-3">
      {agents.map((a) => {
        const Icon = a.icon;
        const headline = a.live ? a.headline(liveCallsActive) : a.headline(0);
        return (
          <Link
            key={a.key}
            to={a.href}
            className="group relative bg-surface border border-border rounded-lg p-4 hover:border-border-strong transition-all hover:bg-surface-2"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={cn("size-8 rounded-md flex items-center justify-center", a.bg)}>
                <Icon className={cn("size-4", a.color)} strokeWidth={2} />
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "size-1.5 rounded-full relative",
                    a.status === "healthy" && "bg-success",
                    a.status === "warning" && "bg-warning",
                    a.status === ("danger" as any) && "bg-danger"
                  )}
                />
                <ArrowUpRight className="size-3 text-subtle opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
            <div className="font-mono text-[10px] text-subtle uppercase tracking-wider mb-1">
              Agent {a.num}
            </div>
            <div className="text-[13px] font-medium mb-3">{a.name}</div>
            <div className="flex items-baseline gap-2">
              <div className={cn("text-[24px] font-medium num leading-none", a.live && "tabular-nums")}>
                {headline}
              </div>
              {a.live && <span className="size-1.5 rounded-full bg-agent-3 animate-pulse-soft" />}
            </div>
            <div className="text-[11px] text-muted mt-1.5">{a.sub}</div>
          </Link>
        );
      })}
    </div>
  );
}
