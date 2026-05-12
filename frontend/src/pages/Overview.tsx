
import { TopBar } from "@/components/TopBar";
import { AgentStrip } from "@/components/AgentStrip";
import { KPIGrid } from "@/components/KPIGrid";
import { Funnel } from "@/components/Funnel";
import { ActivityFeed } from "@/components/ActivityFeed";
import { LeadsOverTimeChart, CallsBreakdownChart, SpendCplChart } from "@/components/Charts";

export default function OverviewPage() {
  return (
    <>
      <TopBar title="Overview" subtitle="all 5 agents · live · indira ivf" />
      <div className="flex-1 p-6 space-y-5">
        <AgentStrip />
        <KPIGrid />

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 space-y-3">
            <Funnel />
            <div className="grid grid-cols-2 gap-3">
              <LeadsOverTimeChart />
              <CallsBreakdownChart />
            </div>
            <SpendCplChart />
          </div>
          <div className="col-span-1">
            <ActivityFeed />
          </div>
        </div>
      </div>
    </>
  );
}
