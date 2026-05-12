
import { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import { dailyLeadsLast14, callsOutcomeLast7, spendCplLast14 } from "@/lib/mock-data";

const tooltipStyle = {
  background: "#141414",
  border: "1px solid #262626",
  borderRadius: "8px",
  fontSize: "12px",
  fontFamily: "GeistMono, monospace",
};

export function LeadsOverTimeChart() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => setData(dailyLeadsLast14()), []);
  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[13px] font-medium">Leads over time</div>
          <div className="text-[11px] text-muted font-mono mt-0.5">last 14 days · by source</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="#262626" vertical={false} />
          <XAxis dataKey="date" fontSize={10} stroke="#666" tickLine={false} axisLine={false} />
          <YAxis fontSize={10} stroke="#666" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Area dataKey="instagram" stackId="1" stroke="#a855f7" fill="#a855f7" fillOpacity={0.45} name="Instagram" strokeWidth={1.5} />
          <Area dataKey="facebook" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} name="Facebook" strokeWidth={1.5} />
          <Area dataKey="website" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.4} name="Website" strokeWidth={1.5} />
          <Area dataKey="google" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.45} name="Google" strokeWidth={1.5} />
          <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "GeistMono", paddingTop: "8px" }} iconType="circle" iconSize={6} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CallsBreakdownChart() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => setData(callsOutcomeLast7()), []);
  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[13px] font-medium">Call outcomes</div>
          <div className="text-[11px] text-muted font-mono mt-0.5">last 7 days</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="#262626" vertical={false} />
          <XAxis dataKey="date" fontSize={10} stroke="#666" tickLine={false} axisLine={false} />
          <YAxis fontSize={10} stroke="#666" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Bar dataKey="connected" stackId="a" fill="#10b981" name="Connected" />
          <Bar dataKey="noAnswer" stackId="a" fill="#666" name="No answer" />
          <Bar dataKey="busy" stackId="a" fill="#f59e0b" name="Busy" />
          <Bar dataKey="voicemail" stackId="a" fill="#a855f7" name="Voicemail" radius={[3, 3, 0, 0]} />
          <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "GeistMono", paddingTop: "8px" }} iconType="circle" iconSize={6} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SpendCplChart() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => setData(spendCplLast14()), []);
  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[13px] font-medium">Spend vs CPL</div>
          <div className="text-[11px] text-muted font-mono mt-0.5">last 14 days · ₹</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="#262626" vertical={false} />
          <XAxis dataKey="date" fontSize={10} stroke="#666" tickLine={false} axisLine={false} />
          <YAxis fontSize={10} stroke="#666" tickLine={false} axisLine={false} yAxisId="left" />
          <YAxis fontSize={10} stroke="#666" tickLine={false} axisLine={false} yAxisId="right" orientation="right" />
          <Tooltip contentStyle={tooltipStyle} />
          <Line yAxisId="left" type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} dot={false} name="Spend (₹)" />
          <Line yAxisId="right" type="monotone" dataKey="cpl" stroke="#f59e0b" strokeWidth={2} dot={false} name="CPL (₹)" />
          <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "GeistMono", paddingTop: "8px" }} iconType="circle" iconSize={6} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
