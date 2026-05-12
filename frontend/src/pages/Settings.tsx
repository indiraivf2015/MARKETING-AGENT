
import { TopBar } from "@/components/TopBar";
import { Check, AlertTriangle, Settings as SettingsIcon, Shield, Users, Plug, Phone, MessageSquare, Mail, Globe, CreditCard, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface Connector {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: any;
  iconColor: string;
  iconBg: string;
  status: "connected" | "disconnected" | "warning";
  lastSync?: string;
  detail?: string;
}

const connectors: Connector[] = [
  { id: "meta", name: "Meta Marketing API", category: "Campaigns", description: "Instagram + Facebook ads · creative · audiences", icon: Globe, iconColor: "text-agent-2", iconBg: "bg-agent-2/10", status: "connected", lastSync: "12s ago", detail: "App ID 1948****2 · 5 ad accounts linked" },
  { id: "google_ads", name: "Google Ads API", category: "Campaigns", description: "Search + Display + PMax campaigns", icon: Globe, iconColor: "text-agent-3", iconBg: "bg-agent-3/10", status: "connected", lastSync: "34s ago", detail: "Customer ID 894-***-2103 · MCC linked" },
  { id: "ga4", name: "Google Analytics 4", category: "Research", description: "Website + funnel analytics", icon: Globe, iconColor: "text-agent-1", iconBg: "bg-agent-1/10", status: "connected", lastSync: "1m ago", detail: "Property G-MQRZK****" },
  { id: "exotel", name: "Exotel Telephony", category: "Calling", description: "Outbound calling · DID provisioning · recordings", icon: Phone, iconColor: "text-agent-3", iconBg: "bg-agent-3/10", status: "connected", lastSync: "active", detail: "12 active concurrent calls · ₹14.20 avg cost" },
  { id: "bland", name: "Bland AI Voice", category: "Calling", description: "Hindi + English voice agents · pathway-based scripts", icon: Phone, iconColor: "text-agent-3", iconBg: "bg-agent-3/10", status: "connected", lastSync: "active", detail: "Asha (Hindi) · Aria (English) · pathway v3.2 deployed" },
  { id: "whatsapp", name: "WhatsApp Cloud API", category: "Follow-up", description: "Verified business · template messaging", icon: MessageSquare, iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10", status: "connected", lastSync: "active", detail: "Phone +91 89****5500 · 23 templates approved" },
  { id: "msg91", name: "MSG91 SMS", category: "Follow-up", description: "DLT-registered transactional + service explicit SMS", icon: Mail, iconColor: "text-warning", iconBg: "bg-warning/10", status: "connected", lastSync: "active", detail: "Sender INDIRA · 8 DLT templates · 99.2% delivery" },
  { id: "resend", name: "Resend Email", category: "Follow-up", description: "Transactional email", icon: Mail, iconColor: "text-blue-400", iconBg: "bg-blue-500/10", status: "connected", lastSync: "2m ago", detail: "Domain mail.indiraivf.in · DKIM/SPF verified" },
  { id: "calendar", name: "Google Calendar", category: "Booking", description: "Centre slots · doctor schedules · booking adapter", icon: Globe, iconColor: "text-agent-4", iconBg: "bg-agent-4/10", status: "connected", lastSync: "20s ago", detail: "112 centre calendars · 387 doctor calendars" },
  { id: "his", name: "HIS Direct (future)", category: "Booking", description: "Hospital information system · for direct EMR booking", icon: CreditCard, iconColor: "text-muted", iconBg: "bg-faint/30", status: "disconnected", detail: "Replace Google Calendar adapter with HIS API · planned Q4" },
  { id: "imagen", name: "Google Imagen 4", category: "Campaigns", description: "AI creative generation for ad variants", icon: Globe, iconColor: "text-agent-2", iconBg: "bg-agent-2/10", status: "connected", lastSync: "8m ago", detail: "Via Gemini API · 487 generations this week" },
  { id: "apify", name: "Apify Scrapers", category: "Research", description: "Competitor IG/FB monitoring · search trends", icon: Globe, iconColor: "text-agent-1", iconBg: "bg-agent-1/10", status: "warning", lastSync: "3h ago", detail: "Rate limit hit on competitor IG · backoff in effect" },
];

const team = [
  { name: "Saurav K.", role: "Marketing Lead", email: "saurav@indiraivf.in", initial: "SK", color: "text-agent-3 bg-agent-3/15" },
  { name: "Nitin S.", role: "GenAI Engineering", email: "nitin@indiraivf.in", initial: "NS", color: "text-agent-1 bg-agent-1/15" },
  { name: "Priya M.", role: "Content & Compliance", email: "priya.m@indiraivf.in", initial: "PM", color: "text-agent-4 bg-agent-4/15" },
  { name: "Rohit V.", role: "Performance Marketing", email: "rohit.v@indiraivf.in", initial: "RV", color: "text-agent-2 bg-agent-2/15" },
];

const complianceRules = [
  { name: "DPDP Act consent verification", description: "Verify lead consent before any outreach (call/WA/SMS/email)", enabled: true, mandatory: true },
  { name: "TRAI DND scrub", description: "Check DND registry before SMS dispatch", enabled: true, mandatory: true },
  { name: "Calling hours window (09:00–20:00 IST)", description: "Auto-defer outbound calls outside window", enabled: true, mandatory: true },
  { name: "ART Act voice agent disclosure", description: "Mandatory recording disclosure + AI agent identification at call start", enabled: true, mandatory: true },
  { name: "Max 3 call attempts per lead per 7 days", description: "Prevents harassment; configurable in pathway", enabled: true, mandatory: false },
  { name: "Auto-tag minors → DNC", description: "If age < 21 captured in form, auto-route to DNC", enabled: true, mandatory: false },
  { name: "WhatsApp 24h re-engagement window", description: "Only template messages after 24h since last user message", enabled: true, mandatory: true },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("connectors");

  const sections = [
    { id: "connectors", label: "Connectors", icon: Plug, count: connectors.length },
    { id: "team", label: "Team", icon: Users, count: team.length },
    { id: "compliance", label: "Compliance", icon: Shield, count: complianceRules.length },
  ];

  return (
    <>
      <TopBar title="Settings" subtitle="connectors · team · compliance" />
      <div className="flex-1 flex">
        {/* Section nav */}
        <div className="w-[200px] border-r border-border bg-surface/50 p-3">
          {sections.map(s => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[12.5px] mb-0.5 transition-colors",
                  activeSection === s.id ? "bg-surface-3 text-text" : "text-muted hover:text-text hover:bg-surface-2"
                )}
              >
                <Icon className="size-3.5" strokeWidth={1.75} />
                <span className="flex-1 text-left">{s.label}</span>
                <span className="text-[10px] font-mono text-subtle">{s.count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeSection === "connectors" && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-[18px] font-medium">Connectors</h1>
                  <div className="text-[12px] text-muted mt-0.5">{connectors.filter(c => c.status === "connected").length} connected · {connectors.filter(c => c.status === "warning").length} warning · {connectors.filter(c => c.status === "disconnected").length} disconnected</div>
                </div>
                <button className="px-3 h-9 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90">
                  Add connector
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 max-w-4xl">
                {connectors.map(c => {
                  const Icon = c.icon;
                  return (
                    <div key={c.id} className="bg-surface border border-border rounded-lg p-4 hover:border-border-strong transition-colors">
                      <div className="flex items-start gap-3">
                        <div className={cn("size-9 rounded-md flex items-center justify-center shrink-0", c.iconBg)}>
                          <Icon className={cn("size-4", c.iconColor)} strokeWidth={2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium">{c.name}</span>
                            {c.status === "connected" && <span className="size-1.5 rounded-full bg-success" />}
                            {c.status === "warning" && <span className="size-1.5 rounded-full bg-warning" />}
                            {c.status === "disconnected" && <span className="size-1.5 rounded-full bg-faint" />}
                          </div>
                          <div className="text-[11px] text-muted mt-0.5">{c.description}</div>
                          {c.detail && (
                            <div className="text-[10.5px] text-subtle font-mono mt-2 truncate">{c.detail}</div>
                          )}
                          {c.lastSync && (
                            <div className="flex items-center gap-1.5 text-[10.5px] mt-1.5">
                              <span className={cn(
                                "font-mono",
                                c.status === "connected" ? "text-success" :
                                c.status === "warning" ? "text-warning" : "text-muted"
                              )}>
                                {c.status === "connected" ? "● connected" : c.status === "warning" ? "▲ warning" : "○ disconnected"}
                              </span>
                              <span className="text-faint">·</span>
                              <span className="text-subtle">{c.lastSync}</span>
                            </div>
                          )}
                        </div>
                        <ChevronRight className="size-4 text-subtle shrink-0" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeSection === "team" && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-[18px] font-medium">Team</h1>
                  <div className="text-[12px] text-muted mt-0.5">{team.length} members · ring-fenced for marketing operations</div>
                </div>
                <button className="px-3 h-9 rounded-md bg-accent text-white text-[12px] font-medium hover:bg-accent/90">
                  Invite member
                </button>
              </div>
              <div className="bg-surface border border-border rounded-lg overflow-hidden max-w-3xl">
                {team.map((m, i) => (
                  <div key={m.email} className={cn("px-5 py-4 flex items-center gap-3", i !== team.length - 1 && "border-b border-border")}>
                    <div className={cn("size-10 rounded-full flex items-center justify-center text-[13px] font-medium", m.color)}>
                      {m.initial}
                    </div>
                    <div className="flex-1">
                      <div className="text-[13px] font-medium">{m.name}</div>
                      <div className="text-[11.5px] text-muted">{m.role} · <span className="font-mono">{m.email}</span></div>
                    </div>
                    <button className="text-[11px] text-subtle hover:text-text">Manage</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeSection === "compliance" && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-[18px] font-medium">Compliance & guardrails</h1>
                  <div className="text-[12px] text-muted mt-0.5">India-specific rules · DPDP · TRAI · ART Act</div>
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg overflow-hidden max-w-3xl">
                {complianceRules.map((r, i) => (
                  <div key={r.name} className={cn("px-5 py-4 flex items-start gap-4", i !== complianceRules.length - 1 && "border-b border-border")}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium">{r.name}</span>
                        {r.mandatory && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded border border-danger/30 bg-danger/10 text-danger">
                            mandatory
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-muted mt-1 leading-relaxed">{r.description}</div>
                    </div>
                    <div className="shrink-0">
                      <button
                        className={cn(
                          "relative w-10 h-5 rounded-full transition-colors",
                          r.enabled ? "bg-success" : "bg-faint",
                          r.mandatory && "cursor-not-allowed opacity-90"
                        )}
                        disabled={r.mandatory}
                      >
                        <span className={cn(
                          "absolute top-0.5 size-4 bg-white rounded-full transition-all",
                          r.enabled ? "left-[22px]" : "left-0.5"
                        )} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
