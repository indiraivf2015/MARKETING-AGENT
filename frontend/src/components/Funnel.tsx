
import { ArrowDown } from "lucide-react";
import { formatNumber } from "@/lib/utils";

const stages = [
  { label: "Captured", value: 1847, conv: 0.88, convNote: "callable", color: "bg-blue-500/80", text: "text-blue-100" },
  { label: "Called", value: 1623, conv: 0.55, convNote: "connect rate", color: "bg-blue-500/60", text: "text-blue-100" },
  { label: "Connected", value: 892, conv: 0.43, convNote: "qualification", color: "bg-amber-500/70", text: "text-amber-100" },
  { label: "Qualified", value: 387, conv: 0.81, convNote: "booked", color: "bg-amber-500/55", text: "text-amber-100" },
  { label: "Booked", value: 312, conv: 0.86, convNote: "confirmed", color: "bg-emerald-500/60", text: "text-emerald-100" },
  { label: "Confirmed", value: 268, conv: 0.58, convNote: "attended (partial)", color: "bg-emerald-500/45", text: "text-emerald-100" },
  { label: "Attended", value: 156, conv: null, convNote: "", color: "bg-emerald-500/30", text: "text-emerald-100" },
];

export function Funnel() {
  const max = stages[0].value;

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-[13px] font-medium">Lead funnel</div>
          <div className="text-[11px] text-muted font-mono mt-0.5">capture → attendance · this week</div>
        </div>
        <div className="text-[11px] font-mono text-muted">
          conversion: <span className="text-text">8.4%</span>
        </div>
      </div>

      <div className="space-y-2">
        {stages.map((s, i) => {
          const widthPct = (s.value / max) * 100;
          return (
            <div key={s.label}>
              <div className="flex items-center gap-3">
                <div className="w-[88px] text-[12px] text-muted text-right shrink-0">{s.label}</div>
                <div className="flex-1 relative h-9 bg-bg rounded-md overflow-hidden border border-border">
                  <div
                    className={`absolute inset-y-0 left-0 ${s.color} transition-all duration-700 ease-out flex items-center px-3`}
                    style={{ width: `${widthPct}%` }}
                  >
                    <span className={`text-[12px] font-medium ${s.text} num`}>{formatNumber(s.value)}</span>
                  </div>
                </div>
                <div className="w-[60px] text-[11px] font-mono text-muted text-right shrink-0">
                  {((s.value / max) * 100).toFixed(1)}%
                </div>
              </div>
              {s.conv !== null && (
                <div className="ml-[100px] py-1 text-[10.5px] text-subtle font-mono flex items-center gap-1.5">
                  <ArrowDown className="size-3 opacity-50" strokeWidth={2} />
                  {Math.round(s.conv * 100)}% {s.convNote}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
