
import { Bell, ChevronDown, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setNow(d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="h-[60px] border-b border-border bg-bg/80 backdrop-blur sticky top-0 z-10 flex items-center justify-between px-6">
      <div>
        <div className="text-[14px] font-medium leading-tight">{title}</div>
        {subtitle && <div className="text-[11.5px] text-muted leading-tight font-mono mt-0.5">{subtitle}</div>}
      </div>

      <div className="flex items-center gap-2">
        <button className="flex items-center gap-2 px-3 h-8 rounded-md border border-border hover:border-border-strong text-[12px] text-muted hover:text-text transition-colors">
          <span>This week</span>
          <ChevronDown className="size-3.5" strokeWidth={2} />
        </button>
        <button className="size-8 rounded-md border border-border hover:border-border-strong flex items-center justify-center text-muted hover:text-text transition-colors">
          <RefreshCw className="size-3.5" strokeWidth={2} />
        </button>
        <div className="h-5 w-px bg-border mx-1" />
        <div className="flex items-center gap-2 px-2.5 h-8 rounded-md bg-surface border border-border">
          <span className="size-1.5 rounded-full bg-success animate-pulse-soft" />
          <span className="text-[11px] font-mono text-muted">live · {now} IST</span>
        </div>
        <button className="size-8 rounded-md border border-border hover:border-border-strong flex items-center justify-center text-muted hover:text-text transition-colors relative">
          <Bell className="size-3.5" strokeWidth={2} />
          <span className="absolute -top-1 -right-1 size-2 rounded-full bg-danger" />
        </button>
      </div>
    </div>
  );
}
