import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { CampaignChannel, OpportunityStatus, Prisma, ReportStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { ANTHROPIC } from "../connectors/connectors.module";
import { AnthropicConnector } from "../connectors/anthropic";
import { env } from "../config/env";

export interface ResearchReportDto {
  id: string;
  title: string;
  createdAt: string;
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
    status?: string;
  }[];
}

const CHANNEL_SET = new Set<string>([
  "META_INSTAGRAM",
  "META_FACEBOOK",
  "GOOGLE_SEARCH",
  "GOOGLE_DISPLAY",
  "WEBSITE",
]);

function mapChannel(raw: string | undefined): CampaignChannel {
  const u = (raw || "").toUpperCase().replace(/\s+/g, "_");
  if (u === "META_IG") return CampaignChannel.META_INSTAGRAM;
  if (CHANNEL_SET.has(u)) return u as CampaignChannel;
  return CampaignChannel.META_INSTAGRAM;
}

function extractJsonObject(text: string): Record<string, unknown> {
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/m, "");
  }
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start >= 0 && end > start) t = t.slice(start, end + 1);
  return JSON.parse(t) as Record<string, unknown>;
}

@Injectable()
export class ResearchService {
  private readonly log = new Logger(ResearchService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(ANTHROPIC) private anthropic: AnthropicConnector,
  ) {}

  toDto(
    r: Prisma.ResearchReportGetPayload<{ include: { opportunities: true } }>,
  ): ResearchReportDto {
    return {
      id: r.id,
      title: r.title,
      createdAt: r.createdAt.toISOString(),
      executiveSummary: r.executiveSummary,
      marketTemperature: Array.isArray(r.marketTemp) ? (r.marketTemp as unknown as string[]) : [],
      competitorMoves: Array.isArray(r.competitorMoves)
        ? (r.competitorMoves as unknown as { competitor: string; observation: string }[])
        : [],
      audienceSignals: Array.isArray(r.audienceSignals)
        ? (r.audienceSignals as unknown as string[])
        : [],
      contentGaps: Array.isArray(r.contentGaps) ? (r.contentGaps as unknown as string[]) : [],
      opportunities: r.opportunities.map((o) => ({
        id: o.id,
        title: o.title,
        channels: o.channels,
        audience: o.audience,
        budgetMin: o.budgetMinInr,
        budgetMax: o.budgetMaxInr,
        expectedOutcome: o.expectedOutcome,
        confidence: o.confidence,
        status: o.status,
      })),
    };
  }

  async list(): Promise<{ reports: ResearchReportDto[] }> {
    const rows = await this.prisma.researchReport.findMany({
      orderBy: { createdAt: "desc" },
      include: { opportunities: { orderBy: { confidence: "desc" } } },
    });
    return { reports: rows.map((r) => this.toDto(r)) };
  }

  private async fetchSerpContext(query: string): Promise<string> {
    const key = env.SERPAPI_KEY?.trim();
    if (!key) {
      return "(SerpAPI key not configured — Claude will use general market knowledge only.)";
    }
    try {
      const url = new URL("https://serpapi.com/search.json");
      url.searchParams.set("engine", "google");
      url.searchParams.set("q", query);
      url.searchParams.set("api_key", key);
      url.searchParams.set("num", "10");
      url.searchParams.set("gl", "in");
      url.searchParams.set("hl", "en");
      const res = await fetch(url.toString());
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.log.warn({ status: res.status, data }, "serpapi.request_failed");
        return `(SerpAPI error ${res.status})`;
      }
      const organic = (data.organic_results || []).slice(0, 8) as { title?: string; snippet?: string }[];
      if (!organic.length) return "(No organic results returned.)";
      return organic.map((o) => `- ${o.title ?? ""}: ${o.snippet ?? ""}`).join("\n");
    } catch (e: any) {
      this.log.warn({ err: e?.message }, "serpapi.exception");
      return `(SerpAPI failed: ${e?.message || "unknown"})`;
    }
  }

  private syntheticReport(): Record<string, unknown> {
    const week = `Week ${Math.ceil((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / (7 * 86400000))}`;
    return {
      title: `${week} — Fertility Market Pulse (dry-run)`,
      executiveSummary:
        "DRY_RUN mode: connectors simulated a weekly pulse. Set DRY_RUN=false with valid API keys for live SerpAPI + Claude output.",
      marketTemperature: [
        "Simulated: Tier-2 IVF search interest remains elevated vs last month.",
        "Simulated: Competitors increasing Meta spend on reel formats.",
      ],
      competitorMoves: [
        { competitor: "Example chain A", observation: "Simulated observation — replace with live research." },
        { competitor: "Example chain B", observation: "Simulated observation — replace with live research." },
      ],
      audienceSignals: [
        "Patients asking about pricing transparency in comments and DMs.",
        "Telehealth consultation messaging testing well in ad sets.",
      ],
      contentGaps: [
        "Hindi-first educational shorts for Tier-2 couples.",
        "Male-factor IVF narratives underrepresented.",
      ],
      opportunities: [
        {
          title: "IG Reels — couple stories (Tier-2 Hindi belt)",
          audience: "Couples 28–38, Hindi-speaking Tier-2 cities",
          channels: ["META_INSTAGRAM", "META_FACEBOOK"],
          budgetMin: 60000,
          budgetMax: 120000,
          expectedOutcome: "Estimated 300–450 leads @ ₹200–280 CPL (illustrative)",
          confidence: 0.72,
        },
        {
          title: "Google Search — IVF cost + transparency landing page",
          audience: "High-intent searchers in metros",
          channels: ["GOOGLE_SEARCH", "WEBSITE"],
          budgetMin: 50000,
          budgetMax: 90000,
          expectedOutcome: "Estimated 150–220 qualified clicks/week (illustrative)",
          confidence: 0.68,
        },
      ],
    };
  }

  async run(query?: string): Promise<{ report: ResearchReportDto; dryRun: boolean }> {
    const searchQuery =
      query?.trim() ||
      "IVF fertility clinic India trends IVF cost Tier 2 cities 2025";

    const serpBlock = await this.fetchSerpContext(searchQuery);

    let parsed: Record<string, unknown>;
    let dryRun = false;

    const system = `You are Agent 1 — market intelligence for Indira IVF (India). 
Given web search snippets about the fertility/IVF market, produce a concise weekly research JSON object.
Rules:
- Output ONLY valid JSON (no markdown fences, no commentary).
- Schema:
{
  "title": string,
  "executiveSummary": string (2-4 sentences),
  "marketTemperature": string[] (3-6 bullets),
  "competitorMoves": [{"competitor": string, "observation": string}] (2-5),
  "audienceSignals": string[] (3-6),
  "contentGaps": string[] (3-5),
  "opportunities": [{
    "title": string,
    "audience": string,
    "channels": ("META_INSTAGRAM"|"META_FACEBOOK"|"GOOGLE_SEARCH"|"GOOGLE_DISPLAY"|"WEBSITE")[],
    "budgetMin": number,
    "budgetMax": number,
    "expectedOutcome": string,
    "confidence": number
  }] (3-5 items, confidence 0-1)
}
- Budget numbers are INR (whole rupees).
- Be specific to India; reference Tier-1/Tier-2 where relevant.`;

    const userMsg = `Search theme: "${searchQuery}"

Search snippets (may be partial):
${serpBlock}

Generate this week's market pulse JSON.`;

    const claude = await this.anthropic.chat({
      system,
      messages: [{ role: "user", content: userMsg }],
      maxTokens: 4096,
      temperature: 0.35,
      model: undefined,
    });

    if (!claude.ok || !claude.text) {
      throw new BadGatewayException({
        error: "research_llm_failed",
        details: claude.error || "empty response",
      });
    }

    if (claude.dryRun) {
      dryRun = true;
      parsed = this.syntheticReport();
    } else {
      try {
        parsed = extractJsonObject(claude.text);
      } catch (e: any) {
        this.log.error({ err: e?.message, sample: claude.text?.slice(0, 500) }, "research.json_parse_failed");
        throw new BadGatewayException({
          error: "research_invalid_json",
          details: "Claude did not return parseable JSON. Retry or shorten prompts.",
        });
      }
    }

    const opportunitiesRaw = Array.isArray(parsed.opportunities) ? parsed.opportunities : [];
    const opportunities = opportunitiesRaw.map((o: any) => ({
      title: String(o.title || "Untitled opportunity"),
      audience: String(o.audience || ""),
      channels: (Array.isArray(o.channels) ? o.channels : []).map((c: string) =>
        String(c).toUpperCase().replace(/\s+/g, "_"),
      ).filter((c: string) => CHANNEL_SET.has(c)),
      budgetMinInr: Math.max(0, Math.round(Number(o.budgetMin) || 0)),
      budgetMaxInr: Math.max(0, Math.round(Number(o.budgetMax) || 0)),
      expectedOutcome: String(o.expectedOutcome || ""),
      confidence: Math.min(1, Math.max(0, Number(o.confidence) || 0.5)),
    }));

    if (opportunities.some((o) => o.channels.length === 0)) {
      opportunities.forEach((o) => {
        if (o.channels.length === 0) o.channels.push("META_INSTAGRAM");
      });
    }

    const saved = await this.prisma.researchReport.create({
      data: {
        title: String(parsed.title || "Market pulse"),
        executiveSummary: String(parsed.executiveSummary || ""),
        marketTemp: (parsed.marketTemperature ?? parsed.marketTemp ?? []) as Prisma.InputJsonValue,
        competitorMoves: (parsed.competitorMoves ?? []) as Prisma.InputJsonValue,
        audienceSignals: (parsed.audienceSignals ?? []) as Prisma.InputJsonValue,
        contentGaps: (parsed.contentGaps ?? []) as Prisma.InputJsonValue,
        status: ReportStatus.PUBLISHED,
        publishedAt: new Date(),
        opportunities: {
          create: opportunities.map((o) => ({
            title: o.title,
            audience: o.audience,
            channels: o.channels,
            budgetMinInr: o.budgetMinInr,
            budgetMaxInr: Math.max(o.budgetMaxInr, o.budgetMinInr),
            expectedOutcome: o.expectedOutcome,
            confidence: o.confidence,
          })),
        },
      },
      include: { opportunities: { orderBy: { confidence: "desc" } } },
    });

    return { report: this.toDto(saved), dryRun };
  }

  async promoteOpportunity(opportunityId: string): Promise<{ opportunity: unknown; campaign: unknown }> {
    const opp = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
      include: { report: true },
    });
    if (!opp) throw new NotFoundException({ error: "opportunity_not_found" });
    if (opp.status === OpportunityStatus.PROMOTED) {
      throw new BadRequestException({ error: "already_promoted", campaignId: opp.promotedToCampaignId });
    }

    const channel = mapChannel(opp.channels[0]);
    const budget = opp.budgetMinInr > 0 ? opp.budgetMinInr : Math.max(opp.budgetMaxInr, 50000);

    const campaign = await this.prisma.campaign.create({
      data: {
        name: `${opp.title.slice(0, 120)}`,
        channel,
        budgetInr: budget,
        startDate: new Date(),
        status: "DRAFT",
      },
    });

    const updated = await this.prisma.opportunity.update({
      where: { id: opportunityId },
      data: {
        status: OpportunityStatus.PROMOTED,
        promotedToCampaignId: campaign.id,
      },
    });

    return { opportunity: updated, campaign };
  }
}
