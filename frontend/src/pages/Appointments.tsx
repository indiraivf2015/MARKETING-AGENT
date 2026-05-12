
import { TopBar } from "@/components/TopBar";
import { appointments, leads } from "@/lib/mock-data";
import { Calendar, MapPin, Clock, CheckCircle2, AlertCircle, XCircle, RefreshCw } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { Link } from "react-router-dom";

const statusColors = {
  PROPOSED: "border-blue-500/30 bg-blue-500/10 text-blue-400",
  BOOKED: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  CONFIRMED: "border-success/30 bg-success/10 text-success",
  ATTENDED: "border-emerald-600/40 bg-emerald-600/15 text-emerald-300",
  NO_SHOW: "border-danger/30 bg-danger/10 text-danger",
  RESCHEDULED: "border-purple-500/30 bg-purple-500/10 text-purple-400",
  CANCELLED: "border-faint bg-bg text-muted",
};

export default function AppointmentsPage() {
  // Group by date
  const future = appointments.filter(a => a.scheduledAt > new Date()).sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  const past = appointments.filter(a => a.scheduledAt <= new Date()).sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime());

  const stats = {
    booked: appointments.filter(a => a.status === "BOOKED").length,
    confirmed: appointments.filter(a => a.status === "CONFIRMED").length,
    attended: appointments.filter(a => a.status === "ATTENDED").length,
    noShow: appointments.filter(a => a.status === "NO_SHOW").length,
  };

  return (
    <>
      <TopBar title="Appointments" subtitle={`agent 4 · ${stats.confirmed + stats.booked} upcoming · ${stats.attended} attended this week`} />
      <div className="flex-1 p-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="size-3.5 text-muted" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Booked</div>
            </div>
            <div className="text-[24px] font-medium num">{formatNumber(stats.booked)}</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="size-3.5 text-success" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Confirmed</div>
            </div>
            <div className="text-[24px] font-medium num text-success">{formatNumber(stats.confirmed)}</div>
            <div className="text-[10.5px] text-subtle mt-1">86% confirm rate</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              <div className="text-[11px] uppercase tracking-wider text-muted">Attended</div>
            </div>
            <div className="text-[24px] font-medium num text-emerald-300">{formatNumber(stats.attended)}</div>
            <div className="text-[10.5px] text-subtle mt-1">58% attendance rate</div>
          </div>
          <div className="bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="size-3.5 text-danger" />
              <div className="text-[11px] uppercase tracking-wider text-muted">No-shows</div>
            </div>
            <div className="text-[24px] font-medium num text-danger">{formatNumber(stats.noShow)}</div>
            <div className="text-[10.5px] text-subtle mt-1">recovery flow active</div>
          </div>
        </div>

        {/* Upcoming */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-[14px] font-medium">Upcoming</h2>
            <span className="text-[11px] text-subtle font-mono">{future.length}</span>
          </div>
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-surface-2 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">When</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Patient</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Centre</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Doctor</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Type</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {future.slice(0, 12).map((a) => {
                  const lead = leads.find(l => l.id === a.leadId);
                  return (
                    <tr key={a.id} className="border-b border-border last:border-0 hover:bg-surface-2/40">
                      <td className="px-5 py-3">
                        <div className="text-[12.5px] font-medium">
                          {a.scheduledAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </div>
                        <div className="text-[11px] text-muted font-mono">
                          {a.scheduledAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false })}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {lead && <Link to={`/leads/${lead.id}`} className="text-[12.5px] hover:text-accent">{lead.fullName}</Link>}
                      </td>
                      <td className="px-3 py-3 text-[11.5px] text-muted">
                        <div className="flex items-center gap-1.5"><MapPin className="size-3" />{a.centreName}</div>
                      </td>
                      <td className="px-3 py-3 text-[11.5px]">{a.doctorName}</td>
                      <td className="px-3 py-3">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-border text-muted bg-bg">{a.consultationType}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn("text-[10px] font-mono px-2 py-1 rounded border", statusColors[a.status])}>
                          {a.status.toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Past */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-[14px] font-medium">Recent</h2>
            <span className="text-[11px] text-subtle font-mono">{past.length}</span>
          </div>
          <div className="bg-surface border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-surface-2 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">When</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Patient</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Centre</th>
                  <th className="text-left px-3 py-3 text-[10.5px] font-medium text-muted uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {past.slice(0, 8).map((a) => {
                  const lead = leads.find(l => l.id === a.leadId);
                  return (
                    <tr key={a.id} className="border-b border-border last:border-0">
                      <td className="px-5 py-3 text-[11.5px] text-muted font-mono">
                        {a.scheduledAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </td>
                      <td className="px-3 py-3">
                        {lead && <Link to={`/leads/${lead.id}`} className="text-[12.5px] hover:text-accent">{lead.fullName}</Link>}
                      </td>
                      <td className="px-3 py-3 text-[11.5px] text-muted">{a.centreName}</td>
                      <td className="px-3 py-3">
                        <span className={cn("text-[10px] font-mono px-2 py-1 rounded border", statusColors[a.status])}>
                          {a.status.toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
