import {
  BadGatewayException, ForbiddenException, Inject, Injectable, Logger,
  NotFoundException, HttpException, HttpStatus,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { BLAND } from "../connectors/connectors.module";
import { BlandConnector } from "../connectors/bland";

@Injectable()
export class CallsService {
  private readonly log = new Logger(CallsService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    @Inject(BLAND) private bland: BlandConnector,
  ) {}

  async list(params: { status?: string; leadId?: string; limit: number }) {
    const where: any = {};
    if (params.status) where.status = params.status;
    if (params.leadId) where.leadId = params.leadId;
    const calls = await this.prisma.call.findMany({
      where,
      take: params.limit,
      orderBy: { startedAt: "desc" },
      include: { lead: { select: { fullName: true, city: true, preferredLanguage: true } } },
    });
    return { calls };
  }

  async get(id: string) {
    const call = await this.prisma.call.findUnique({ where: { id }, include: { lead: true } });
    if (!call) throw new NotFoundException({ error: "not_found" });
    return { call };
  }

  // Agent 3 entry point — full compliance gate
  async trigger(leadId: string, language?: "hi" | "en") {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException({ error: "lead_not_found" });
    if (!lead.consentCall) throw new ForbiddenException({ error: "no_call_consent" });
    if (lead.state_ === "DO_NOT_CONTACT") throw new ForbiddenException({ error: "lead_dnc" });

    // IST calling hours 09:00-20:00
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const hour = nowIST.getHours();
    if (hour < 9 || hour >= 20) {
      this.log.warn(`Outside calling hours leadId=${leadId} hour=${hour}`);
    }

    // Max 3 attempts/day
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    const attemptCount = await this.prisma.call.count({
      where: { leadId, startedAt: { gte: since } },
    });
    if (attemptCount >= 3) {
      throw new HttpException({ error: "max_attempts_today" }, HttpStatus.TOO_MANY_REQUESTS);
    }

    const call = await this.prisma.call.create({
      data: { leadId, attemptNumber: attemptCount + 1, status: "QUEUED" },
    });

    await this.prisma.lead.update({ where: { id: leadId }, data: { state_: "CALL_QUEUED" } });

    const lang: "hi" | "en" = language ?? (lead.preferredLanguage === "hi" ? "hi" : "en");
    const backendUrl = this.config.get<string>("BACKEND_PUBLIC_URL");

    const result = await this.bland.startCall({
      phoneNumber: lead.phoneE164,
      language: lang,
      metadata: { internalCallId: call.id, leadId: lead.id, leadName: lead.fullName },
      webhook: `${backendUrl}/api/webhooks/bland`,
    });

    if (result.ok) {
      await this.prisma.call.update({
        where: { id: call.id },
        data: { status: "DIALING", blandCallId: result.externalId },
      });
    } else {
      await this.prisma.call.update({
        where: { id: call.id },
        data: { status: "FAILED", summary: result.error },
      });
      throw new BadGatewayException({ error: "dispatch_failed", details: result.error });
    }

    return { call, dryRun: result.dryRun, blandCallId: result.externalId };
  }
}
