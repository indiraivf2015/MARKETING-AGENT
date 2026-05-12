
import { TrendingUp, TrendingDown } from "lucide-react";
import { overviewKPIs } from "@/lib/mock-data";
import { formatNumber, formatINR, cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface KPI {
  label: string;
  value: string | number;
  sub?: string;
  delta?: { dir: "up" | "down"; value: string; positive: boolean };
  live?: boolean;
}

function KPICard({ kpi }: { kpi: KPI }) {
  return (
    <div className="bg-surface border border-border rounded-lg p-4">
      <div className="text-[11px] text-muted mb-2 uppercase tracking-wider font-medium">{kpi.label}</div>
      <div className="flex items-baseline gap-2">
        <div className={cn("text-[26px] font-medium num leading-none", kpi.live && "text-accent")}>
          {kpi.value}
        </div>
        {kpi.live && <span className="size-1.5 rounded-full bg-accent animate-pulse-soft" />}
      </div>
      <div className="flex items-center gap-1.5 mt-2 text-[11px]">
        {kpi.delta && (
          <span className={cn("flex items-center gap-0.5 font-mono", kpi.delta.positive ? "text-success" : "text-danger")}>
            {kpi.delta.dir === "up" ? <TrendingUp className="size-3" strokeWidth={2.25} /> : <TrendingDown className="size-3" strokeWidth={2.25} />}
            {kpi.delta.value}
          </span>
        )}
        {kpi.sub && <span className="text-subtle">{kpi.sub}</span>}
      </div>
    </div>
  );
}

export function KPIGrid() {
  const [ringingNow, setRingingNow] = useState(7);

  useEffect(() => {
    const t = setInterval(() => setRingingNow(2 + Math.floor(Math.random() * 8)), 4000);
    return () => clearInterval(t);
  }, []);

  const k = overviewKPIs;

  const top: KPI[] = [
    {
      label: "Leads captured",
      value: formatNumber(k.leads.total),
      sub: `${formatNumber(k.leads.today)} today`,
      delta: { dir: "up", value: `+${k.leads.deltaPct}%`, positive: true },
    },
    {
      label: "Calls received",
      value: formatNumber(k.calls.received),
      sub: `${Math.round(k.calls.connectRate * 100)}% connect rate`,
    },
    {
      label: "Qualified leads",
      value: formatNumber(k.qualification.qualified),
      sub: `${Math.round(k.qualification.qualificationRate * 100)}% of connected`,
    },
    {
      label: "Confirmed appts",
      value: formatNumber(k.appointments.confirmed),
      sub: `${Math.round(k.appointments.confirmationRate * 100)}% of booked`,
    },
  ];

  const bottom: KPI[] = [
    { label: "Calls dialed", value: formatNumber(k.calls.dialed) },
    { label: "Ringing now", value: ringingNow, sub: "live", live: true },
    { label: "Disconnected", value: formatNumber(k.calls.disconnected), sub: `${k.calls.breakdown.noAnswer} no-answer` },
    { label: "Spend · CPL", value: `${formatINR(k.campaign.totalSpendInr)}`, sub: `₹${Math.round(k.campaign.totalSpendInr / k.leads.total)} avg CPL` },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-3">
        {top.map((kpi) => (
          <KPICard key={kpi.label} kpi={kpi} />
        ))}
      </div>
      <div className="grid grid-cols-4 gap-3">
        {bottom.map((kpi) => (
          <KPICard key={kpi.label} kpi={kpi} />
        ))}
      </div>
    </div>
  );
}
