// Mock data for MarketingManager demo. Realistic Indira IVF lead funnel state.

export type AgentKey = "research" | "campaign" | "calling" | "appointment" | "followup";

export type LeadState =
  | "NEW"
  | "ENRICHED"
  | "CALL_QUEUED"
  | "CALLING"
  | "CALL_COMPLETED"
  | "QUALIFIED"
  | "UNQUALIFIED"
  | "CALLBACK_REQUESTED"
  | "APPOINTMENT_BOOKED"
  | "CONFIRMED"
  | "ATTENDED"
  | "NO_SHOW"
  | "CONVERTED"
  | "NURTURE"
  | "LOST"
  | "DO_NOT_CONTACT";

export type LeadSource = "META_INSTAGRAM" | "META_FACEBOOK" | "WEBSITE_FORM" | "GOOGLE_SEARCH" | "GOOGLE_DISPLAY" | "WHATSAPP_INBOUND";

export type CallStatus = "QUEUED" | "DIALING" | "RINGING" | "IN_PROGRESS" | "COMPLETED" | "NO_ANSWER" | "BUSY" | "FAILED" | "VOICEMAIL";

export interface Lead {
  id: string;
  fullName: string;
  phoneE164: string;
  email?: string;
  city: string;
  state: string;
  preferredLanguage: "hi" | "en";
  source: LeadSource;
  campaignId?: string;
  state_: LeadState;
  score?: number;
  capturedAt: Date;
  utm?: { source: string; medium: string; campaign: string };
  formAnswers?: Record<string, string>;
}

export interface Call {
  id: string;
  leadId: string;
  attemptNumber: number;
  status: CallStatus;
  outcome?: "CONNECTED_QUALIFIED" | "CONNECTED_UNQUALIFIED" | "CONNECTED_CALLBACK" | "NOT_CONNECTED" | "PENDING";
  exotelCallSid?: string;
  durationSec?: number;
  qualificationScore?: number;
  qualificationReason?: string;
  sentiment?: "positive" | "neutral" | "negative";
  transcript?: { speaker: "agent" | "lead"; text: string; tMs: number }[];
  summary?: string;
  startedAt: Date;
  endedAt?: Date;
  recordingUrl?: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: "META_INSTAGRAM" | "META_FACEBOOK" | "GOOGLE_SEARCH" | "GOOGLE_DISPLAY" | "WEBSITE";
  status: "ACTIVE" | "PAUSED" | "DRAFT" | "PENDING_APPROVAL";
  budgetInr: number;
  spendInr: number;
  impressions: number;
  clicks: number;
  leads: number;
  cpl: number;
  startDate: Date;
}

export interface Appointment {
  id: string;
  leadId: string;
  status: "PROPOSED" | "BOOKED" | "CONFIRMED" | "ATTENDED" | "NO_SHOW" | "RESCHEDULED" | "CANCELLED";
  scheduledAt: Date;
  centreName: string;
  doctorName: string;
  consultationType: "initial" | "telehealth" | "follow_up";
  confirmedAt?: Date;
}

export interface ResearchReport {
  id: string;
  title: string;
  createdAt: Date;
  executiveSummary: string;
  marketTemperature: string[];
  competitorMoves: { competitor: string; observation: string }[];
  audienceSignals: string[];
  contentGaps: string[];
  opportunities: {
    id: string;
    title: string;
    channels: string[];
    audience: string;
    budgetMin: number;
    budgetMax: number;
    expectedOutcome: string;
    confidence: number;
  }[];
}

const indianFirstNames = [
  "Priya", "Anjali", "Pooja", "Meera", "Aarti", "Kavya", "Riya", "Sneha", "Divya", "Tanya",
  "Neha", "Shruti", "Aditi", "Anushka", "Kritika", "Megha", "Ritu", "Swati", "Nidhi", "Payal",
  "Rohit", "Amit", "Vikash", "Suresh", "Rajesh", "Karan", "Manish", "Deepak"
];
const indianLastNames = [
  "Sharma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Iyer", "Mehta", "Joshi", "Nair",
  "Desai", "Kapoor", "Malhotra", "Bose", "Banerjee", "Mishra", "Verma", "Rao", "Khan", "Pillai"
];
const indianCities = [
  { city: "Mumbai", state: "Maharashtra" }, { city: "Delhi", state: "Delhi" },
  { city: "Bangalore", state: "Karnataka" }, { city: "Hyderabad", state: "Telangana" },
  { city: "Chennai", state: "Tamil Nadu" }, { city: "Pune", state: "Maharashtra" },
  { city: "Kolkata", state: "West Bengal" }, { city: "Ahmedabad", state: "Gujarat" },
  { city: "Jaipur", state: "Rajasthan" }, { city: "Lucknow", state: "Uttar Pradesh" },
  { city: "Indore", state: "Madhya Pradesh" }, { city: "Surat", state: "Gujarat" },
  { city: "Nagpur", state: "Maharashtra" }, { city: "Patna", state: "Bihar" },
];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPhone(): string {
  return `+91${Math.floor(7000000000 + Math.random() * 2999999999)}`;
}

function seededName(seed: number): string {
  const fn = indianFirstNames[seed % indianFirstNames.length];
  const ln = indianLastNames[(seed * 7) % indianLastNames.length];
  return `${fn} ${ln}`;
}

function seededCity(seed: number) {
  return indianCities[seed % indianCities.length];
}

const sources: LeadSource[] = ["META_INSTAGRAM", "META_FACEBOOK", "WEBSITE_FORM", "GOOGLE_SEARCH", "GOOGLE_DISPLAY", "WHATSAPP_INBOUND"];
const states: LeadState[] = ["NEW", "ENRICHED", "CALL_QUEUED", "CALLING", "CALL_COMPLETED", "QUALIFIED", "UNQUALIFIED", "APPOINTMENT_BOOKED", "CONFIRMED", "ATTENDED", "NO_SHOW", "NURTURE", "LOST"];

// Generate 200 leads for a believable list
export const leads: Lead[] = Array.from({ length: 200 }, (_, i) => {
  const c = seededCity(i);
  const captureMinsAgo = Math.floor(Math.random() * 7 * 24 * 60);
  return {
    id: `lead_${String(i + 1).padStart(4, "0")}`,
    fullName: seededName(i),
    phoneE164: randomPhone(),
    email: Math.random() > 0.3 ? `${seededName(i).toLowerCase().replace(" ", ".")}@gmail.com` : undefined,
    city: c.city,
    state: c.state,
    preferredLanguage: Math.random() > 0.4 ? "hi" : "en",
    source: rand(sources),
    state_: rand(states),
    score: Math.random() > 0.3 ? Math.floor(Math.random() * 60 + 30) : undefined,
    capturedAt: new Date(Date.now() - captureMinsAgo * 60 * 1000),
    utm: {
      source: "meta",
      medium: "paid_social",
      campaign: rand(["mumbai_spring_2026", "bangalore_awareness", "delhi_ivf_search", "pune_remarket"]),
    },
    formAnswers: {
      "Trying since": rand(["6 months", "1 year", "2 years", "3+ years"]),
      "Age range": rand(["25-30", "30-35", "35-40", "40+"]),
      "Prior treatment": rand(["None", "IUI", "Medication only", "Previous IVF"]),
    },
  };
});

// Generate 150 calls for the calls list
export const calls: Call[] = Array.from({ length: 150 }, (_, i) => {
  const lead = leads[i % leads.length];
  const startMinsAgo = Math.floor(Math.random() * 7 * 24 * 60);
  const possibleStatuses: CallStatus[] = ["COMPLETED", "NO_ANSWER", "BUSY", "VOICEMAIL", "COMPLETED", "COMPLETED"];
  const status = i < 4 ? (["RINGING", "DIALING", "IN_PROGRESS", "IN_PROGRESS"] as CallStatus[])[i] : rand(possibleStatuses);
  const connected = status === "COMPLETED" || status === "IN_PROGRESS";
  const duration = connected ? Math.floor(Math.random() * 240 + 30) : undefined;
  const score = connected ? Math.floor(Math.random() * 60 + 30) : undefined;

  return {
    id: `call_${String(i + 1).padStart(4, "0")}`,
    leadId: lead.id,
    attemptNumber: Math.floor(Math.random() * 3 + 1),
    status,
    outcome: connected
      ? (score && score >= 60 ? "CONNECTED_QUALIFIED" : "CONNECTED_UNQUALIFIED")
      : status === "BUSY" || status === "NO_ANSWER" ? "NOT_CONNECTED"
      : "PENDING",
    durationSec: duration,
    qualificationScore: score,
    qualificationReason: score && score >= 60
      ? rand(["Strong intent, clear timeline, age within target range", "Has prior IUI history, ready for IVF consultation", "Couple aligned, financially ready, requested earliest slot"])
      : undefined,
    sentiment: connected ? rand(["positive", "neutral", "positive", "neutral"]) : undefined,
    summary: connected
      ? `Spoke ${lead.preferredLanguage === "hi" ? "in Hindi" : "in English"} with ${lead.fullName}. ${score && score >= 60 ? "Qualified for consultation." : "Needs nurture sequence."}`
      : undefined,
    startedAt: new Date(Date.now() - startMinsAgo * 60 * 1000),
    endedAt: status !== "RINGING" && status !== "DIALING" && status !== "IN_PROGRESS"
      ? new Date(Date.now() - startMinsAgo * 60 * 1000 + (duration || 30) * 1000)
      : undefined,
  };
});

// Sample campaigns
export const campaigns: Campaign[] = [
  { id: "cmp_001", name: "Mumbai Spring 2026 — IG Reels", channel: "META_INSTAGRAM", status: "ACTIVE", budgetInr: 75000, spendInr: 48230, impressions: 284100, clicks: 4892, leads: 312, cpl: 154, startDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
  { id: "cmp_002", name: "Bangalore Awareness — FB Lead Forms", channel: "META_FACEBOOK", status: "ACTIVE", budgetInr: 60000, spendInr: 41200, impressions: 198400, clicks: 3120, leads: 287, cpl: 144, startDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
  { id: "cmp_003", name: "Delhi IVF Search Intent", channel: "GOOGLE_SEARCH", status: "ACTIVE", budgetInr: 80000, spendInr: 52400, impressions: 67200, clicks: 2890, leads: 198, cpl: 265, startDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
  { id: "cmp_004", name: "Hyderabad Telehealth Push — IG", channel: "META_INSTAGRAM", status: "ACTIVE", budgetInr: 45000, spendInr: 23100, impressions: 122700, clicks: 2104, leads: 156, cpl: 148, startDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
  { id: "cmp_005", name: "Pune Remarketing — GDN", channel: "GOOGLE_DISPLAY", status: "ACTIVE", budgetInr: 30000, spendInr: 18900, impressions: 412000, clicks: 1842, leads: 89, cpl: 212, startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
  { id: "cmp_006", name: "Chennai Tamil-Lang FB", channel: "META_FACEBOOK", status: "ACTIVE", budgetInr: 50000, spendInr: 32800, impressions: 187300, clicks: 2546, leads: 178, cpl: 184, startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  { id: "cmp_007", name: "Homepage hero — Indira.in", channel: "WEBSITE", status: "ACTIVE", budgetInr: 0, spendInr: 0, impressions: 89400, clicks: 4120, leads: 287, cpl: 0, startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  { id: "cmp_008", name: "Treatment-page sidebar — Indira.in", channel: "WEBSITE", status: "ACTIVE", budgetInr: 0, spendInr: 0, impressions: 67100, clicks: 2890, leads: 198, cpl: 0, startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  { id: "cmp_009", name: "Kolkata winter awareness — IG", channel: "META_INSTAGRAM", status: "PAUSED", budgetInr: 40000, spendInr: 38900, impressions: 156800, clicks: 1987, leads: 134, cpl: 290, startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
  { id: "cmp_010", name: "Ahmedabad search — Q2", channel: "GOOGLE_SEARCH", status: "PENDING_APPROVAL", budgetInr: 50000, spendInr: 0, impressions: 0, clicks: 0, leads: 0, cpl: 0, startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) },
];

// Sample appointments
export const appointments: Appointment[] = Array.from({ length: 80 }, (_, i) => {
  const lead = leads[i];
  const futureDays = i < 25 ? Math.floor(Math.random() * 3 + 1) : -Math.floor(Math.random() * 5 + 1);
  const hours = Math.floor(Math.random() * 9 + 9);
  const scheduledAt = new Date();
  scheduledAt.setDate(scheduledAt.getDate() + futureDays);
  scheduledAt.setHours(hours, Math.random() > 0.5 ? 0 : 30, 0, 0);

  let status: Appointment["status"] = "BOOKED";
  if (futureDays < 0) {
    status = rand(["ATTENDED", "ATTENDED", "ATTENDED", "NO_SHOW", "CANCELLED", "RESCHEDULED"] as Appointment["status"][]);
  } else {
    status = rand(["BOOKED", "CONFIRMED", "CONFIRMED", "CONFIRMED"] as Appointment["status"][]);
  }

  return {
    id: `appt_${String(i + 1).padStart(4, "0")}`,
    leadId: lead.id,
    status,
    scheduledAt,
    centreName: rand([
      "Andheri (Mumbai)", "Bandra (Mumbai)", "Koramangala (Bangalore)", "Indiranagar (Bangalore)",
      "South Ex (Delhi)", "Dwarka (Delhi)", "Banjara Hills (Hyderabad)", "Madhapur (Hyderabad)",
      "Nungambakkam (Chennai)", "Aundh (Pune)", "Salt Lake (Kolkata)", "Vastrapur (Ahmedabad)"
    ]),
    doctorName: rand(["Dr. Priya Selvaraj", "Dr. Aarti Sharma", "Dr. Nisha Mehta", "Dr. Rajesh Iyer", "Dr. Sunita Verma", "Dr. Karan Kapoor"]),
    consultationType: rand(["initial", "initial", "telehealth"] as Appointment["consultationType"][]),
    confirmedAt: status === "CONFIRMED" || status === "ATTENDED" ? new Date(scheduledAt.getTime() - 12 * 60 * 60 * 1000) : undefined,
  };
});

// Research reports
export const researchReports: ResearchReport[] = [
  {
    id: "res_003",
    title: "Week 19 — Fertility Market Pulse",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    executiveSummary:
      "Search volume for 'IVF cost' rose 24% week-over-week in Tier-2 cities; competitor IG engagement is shifting toward couple-narrative reels rather than doctor explainer videos. Recommend reallocating ₹40K from FB static ads to IG reels production targeting Tier-2 audience.",
    marketTemperature: [
      "Couple-narrative video format is the dominant high-engagement type across all major fertility brands this week",
      "Tier-2 city search volume up 24% — Indore, Surat, Nagpur leading the rise",
      "Educational long-form on YouTube under-served by Indian fertility brands; opportunity for thought leadership",
      "WhatsApp inbound enquiries up 18% — patients increasingly preferring messaging over phone for first contact",
    ],
    competitorMoves: [
      { competitor: "Cloudnine", observation: "Launched 'IVF Journey' IG series — 5 reels, avg 180K views, focus on emotional couple stories" },
      { competitor: "Apollo Fertility", observation: "Aggressive Google Search bidding on 'IVF cost' keywords across Mumbai+Bangalore — CPC up 35%" },
      { competitor: "Nova IVF", observation: "Heavy spend on Tamil-language Tamil Nadu ads; new clinic launch in Coimbatore" },
      { competitor: "Bloom IVF", observation: "Quiet week — 40% drop in posting frequency, possibly campaign break or strategy pivot" },
    ],
    audienceSignals: [
      "Recurring concern: cost transparency — patients explicitly asking for upfront pricing in comments and DMs",
      "Anxiety topic: time pressure (age 35+) — frequent in 2-year-plus TTC segment",
      "Information gap: PCOS+IVF connection — high search interest, low quality content available",
      "Trust signal: patients citing 'Indira IVF reviews' searches up 19% — review presence on Google matters more",
    ],
    contentGaps: [
      "Hindi-language explainer content for Tier-2 patients — competitors mostly English-only",
      "Male-fertility focused content nearly absent across category — opportunity for differentiation",
      "Insurance/financing guidance — patients asking, no clinic providing",
    ],
    opportunities: [
      {
        id: "opp_001",
        title: "Couple-narrative IG Reels series — Tier-2 Hindi belt",
        channels: ["META_INSTAGRAM", "META_FACEBOOK"],
        audience: "Couples 28-38, Tier-2 cities (Indore, Surat, Nagpur, Lucknow), Hindi+regional",
        budgetMin: 80000,
        budgetMax: 120000,
        expectedOutcome: "350-500 leads, ₹220-280 CPL",
        confidence: 0.84,
      },
      {
        id: "opp_002",
        title: "Cost transparency landing page + Google Search campaign",
        channels: ["GOOGLE_SEARCH", "WEBSITE"],
        audience: "High-intent searchers querying cost terms, Mumbai+Bangalore+Delhi",
        budgetMin: 60000,
        budgetMax: 100000,
        expectedOutcome: "180-250 leads, ₹350-450 CPL, higher qualification rate (55-65% vs avg 43%)",
        confidence: 0.78,
      },
      {
        id: "opp_003",
        title: "Male-fertility focused content + targeted ads",
        channels: ["META_INSTAGRAM", "GOOGLE_DISPLAY"],
        audience: "Men 30-45, India-wide",
        budgetMin: 40000,
        budgetMax: 60000,
        expectedOutcome: "Brand differentiation play; 80-150 leads expected, ₹350-500 CPL initially",
        confidence: 0.62,
      },
      {
        id: "opp_004",
        title: "PCOS+IVF educational long-form (YouTube + blog) — organic-first",
        channels: ["WEBSITE"],
        audience: "Women 25-40 with PCOS diagnosis or symptoms",
        budgetMin: 25000,
        budgetMax: 40000,
        expectedOutcome: "SEO play; expect 6-month payoff. Estimated 200+ qualified organic leads/month at maturity",
        confidence: 0.71,
      },
    ],
  },
  {
    id: "res_002",
    title: "Week 18 — Fertility Market Pulse",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    executiveSummary:
      "Mother's Day creative cycle ended; engagement patterns reverting to baseline. Telehealth consultation messaging tested well across 3 ad sets — recommend scaling.",
    marketTemperature: ["Mother's Day creatives outperformed standard 2.4× across category", "Telehealth messaging has higher CTR but lower qualification rate"],
    competitorMoves: [
      { competitor: "Cloudnine", observation: "Mother's Day reel achieved 420K views, top of category" },
      { competitor: "Nova IVF", observation: "Increased Google PMax spend by 40%" },
    ],
    audienceSignals: ["Mother's Day-driven enquiry spike Friday-Sunday", "Telehealth interest rising in Tier-2"],
    contentGaps: ["Post-IVF mental health content — gap"],
    opportunities: [
      {
        id: "opp_005",
        title: "Telehealth scale-up across Tier-2 cities",
        channels: ["META_INSTAGRAM"],
        audience: "Tier-2, age 28-38",
        budgetMin: 60000,
        budgetMax: 90000,
        expectedOutcome: "200-300 leads, ₹250-310 CPL",
        confidence: 0.81,
      },
    ],
  },
  {
    id: "res_001",
    title: "Week 17 — Fertility Market Pulse",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    executiveSummary:
      "First baseline report. Identified 6 priority opportunities; 4 actioned and now in production campaigns. Mumbai market saturation noted — diversify to Bangalore + Hyderabad.",
    marketTemperature: ["Establishing baseline metrics for category"],
    competitorMoves: [
      { competitor: "Cloudnine", observation: "Steady posting cadence, no major shifts" },
      { competitor: "Apollo Fertility", observation: "Brand awareness push noted in Bangalore" },
    ],
    audienceSignals: ["Bangalore + Hyderabad audiences under-targeted by category"],
    contentGaps: ["Bangalore-specific creative absent"],
    opportunities: [
      {
        id: "opp_006",
        title: "Bangalore market expansion",
        channels: ["META_INSTAGRAM", "META_FACEBOOK"],
        audience: "Bangalore couples 28-40",
        budgetMin: 50000,
        budgetMax: 80000,
        expectedOutcome: "200-280 leads, ₹220-290 CPL",
        confidence: 0.79,
      },
    ],
  },
];

// Live activity feed events — these stream into dashboard
export type FeedEvent = {
  id: string;
  agent: AgentKey;
  icon: string;
  msg: string;
  ts: Date;
  meta?: { leadId?: string; callId?: string; campaignId?: string; appointmentId?: string };
};

const feedTemplates: Omit<FeedEvent, "id" | "ts">[] = [
  { agent: "calling", icon: "phone-incoming", msg: "Connected with Pooja Sharma · qualifying" },
  { agent: "followup", icon: "send", msg: "Confirmation sent to Anjali Reddy · Andheri 11:30" },
  { agent: "campaign", icon: "user-plus", msg: "New lead from Instagram · Riya Patel, Pune" },
  { agent: "appointment", icon: "calendar-plus", msg: "Booked Meera Desai · Bandra Friday 15:00" },
  { agent: "calling", icon: "phone-x", msg: "No answer · Sneha Gupta · retry +4h queued" },
  { agent: "followup", icon: "check", msg: "Confirmation received · Kavya Nair via WhatsApp" },
  { agent: "calling", icon: "star", msg: "Qualified · Meera Desai · score 84 · 3yr TTC" },
  { agent: "campaign", icon: "image", msg: "Creative approved · Mumbai Spring · live now" },
  { agent: "appointment", icon: "refresh", msg: "Reschedule · Priti Joshi · Friday 16:00" },
  { agent: "followup", icon: "bell", msg: "24h reminders dispatched · 12 patients" },
  { agent: "research", icon: "file-search", msg: "Weekly report ready · 4 new opportunities" },
  { agent: "calling", icon: "voicemail", msg: "Voicemail · Aditi Bose · WA followup queued" },
  { agent: "campaign", icon: "trending-up", msg: "Budget shift · +₹3K/day to top IG ad" },
  { agent: "appointment", icon: "phone", msg: "Hyderabad capacity 92% Friday · fallback Banjara" },
  { agent: "calling", icon: "phone-incoming", msg: "Connected with Tanya Mehta, Delhi · 1:42 elapsed" },
  { agent: "followup", icon: "message", msg: "Inbound WA · Divya Lal · reschedule request" },
];

export function generateInitialFeed(count = 14): FeedEvent[] {
  return feedTemplates.slice(0, count).map((t, i) => ({
    ...t,
    id: `evt_${i}_${Date.now()}`,
    ts: new Date(Date.now() - (i * 90 + Math.floor(Math.random() * 60)) * 1000),
  }));
}

export function nextFeedEvent(): FeedEvent {
  const t = feedTemplates[Math.floor(Math.random() * feedTemplates.length)];
  return {
    ...t,
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date(),
  };
}

// Headline KPIs for the overview page
export const overviewKPIs = {
  research: { reportsThisWeek: 3, reportsThisMonth: 12, opportunitiesActive: 4 },
  campaign: { adsActive: 24, adsByChannel: { instagram: 8, facebook: 7, website: 5, google: 4 }, totalSpendInr: 419230 },
  leads: { total: 1847, today: 247, deltaPct: 18, bySource: { instagram: 612, facebook: 487, website: 386, google: 218, whatsapp: 144 } },
  calls: { dialed: 1623, ringing: 7, received: 892, disconnected: 731, breakdown: { noAnswer: 412, busy: 218, voicemail: 67, failed: 34 }, connectRate: 0.55 },
  qualification: { qualified: 387, qualificationRate: 0.43, avgScore: 67 },
  appointments: { booked: 312, confirmed: 268, attended: 156, noShow: 14, confirmationRate: 0.86, attendanceRate: 0.58 },
};

// Time-series for charts
export function dailyLeadsLast14(): { date: string; instagram: number; facebook: number; website: number; google: number }[] {
  const data: any[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
    const base = 220 + Math.floor(Math.random() * 80);
    data.push({
      date: dateStr,
      instagram: Math.floor(base * (0.32 + Math.random() * 0.06)),
      facebook: Math.floor(base * (0.26 + Math.random() * 0.06)),
      website: Math.floor(base * (0.22 + Math.random() * 0.05)),
      google: Math.floor(base * (0.14 + Math.random() * 0.04)),
    });
  }
  return data;
}

export function callsOutcomeLast7(): { date: string; connected: number; noAnswer: number; busy: number; voicemail: number }[] {
  const data: any[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
    data.push({
      date: dateStr,
      connected: 110 + Math.floor(Math.random() * 50),
      noAnswer: 50 + Math.floor(Math.random() * 30),
      busy: 25 + Math.floor(Math.random() * 15),
      voicemail: 8 + Math.floor(Math.random() * 8),
    });
  }
  return data;
}

export function spendCplLast14(): { date: string; spend: number; cpl: number }[] {
  const data: any[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    data.push({
      date: `${d.getDate()}/${d.getMonth() + 1}`,
      spend: 50000 + Math.floor(Math.random() * 30000),
      cpl: 200 + Math.floor(Math.random() * 80),
    });
  }
  return data;
}

// Sample transcript for a Call detail view
export const sampleTranscript = [
  { speaker: "agent" as const, text: "Namaste, main Indira IVF se Asha bol rahi hoon. Kya aap Meera ji se baat kar rahi hoon?", tMs: 0 },
  { speaker: "lead" as const, text: "Haan, main Meera bol rahi hoon.", tMs: 4200 },
  { speaker: "agent" as const, text: "Aapne hamari fertility consultation ke liye enquiry ki thi. Kya abhi 2 minute baat kar sakti hain?", tMs: 6800 },
  { speaker: "lead" as const, text: "Haan, please bataiye.", tMs: 11500 },
  { speaker: "agent" as const, text: "Bahut shukriya. Pehle, main yeh confirm karna chahti hoon — yeh call recording aur quality ke liye record ho rahi hai. Theek hai?", tMs: 13200 },
  { speaker: "lead" as const, text: "Haan, theek hai.", tMs: 19000 },
  { speaker: "agent" as const, text: "Aap ne form mein bataya tha ki aap 3 saal se try kar rahi hain. Kya aap mujhe thodi aur jaankari de sakti hain?", tMs: 21000 },
  { speaker: "lead" as const, text: "Haan, hum dono 3 saal se try kar rahe hain. Pehle ek IUI bhi karwaya tha but vo successful nahi raha. Ab IVF ke baare mein soch rahe hain.", tMs: 27500 },
  { speaker: "agent" as const, text: "Main samajh sakti hoon, yeh ek emotional journey hoti hai. Aap bilkul sahi step soch rahi hain ki ek specialist se baat karein. Aapka age aur Bangalore mein nearest centre — kya main aapke liye Koramangala centre suggest karoon?", tMs: 36000 },
  { speaker: "lead" as const, text: "Haan, Koramangala theek rahega. Mera ghar Indiranagar mein hai.", tMs: 49000 },
  { speaker: "agent" as const, text: "Perfect. Indiranagar ke paas Koramangala bhi convenient hoga. Kal Friday ko Dr. Aarti Sharma ji available hain — 15:00 ya 17:00. Kaunsa time aapko suit karta hai?", tMs: 55000 },
  { speaker: "lead" as const, text: "15:00 lock kar dijiye please.", tMs: 65000 },
  { speaker: "agent" as const, text: "Bilkul, 15:00 confirm. Aap aur aapke partner — dono aa sakte hain consultation pe?", tMs: 68000 },
  { speaker: "lead" as const, text: "Haan, hum dono aayenge.", tMs: 73000 },
  { speaker: "agent" as const, text: "Bahut accha. Aapko WhatsApp pe confirmation aur location details aa jayengi within 5 minutes. Aapko kal subah ek reminder bhi milegi. Aur kuch poochna hai?", tMs: 75000 },
  { speaker: "lead" as const, text: "Nahi, sab clear hai. Thank you.", tMs: 84500 },
  { speaker: "agent" as const, text: "Thank you Meera ji. Aap pehla step le rahi hain — yeh bahut important hai. Take care.", tMs: 86000 },
];
