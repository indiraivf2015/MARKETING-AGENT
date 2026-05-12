import { Body, Controller, Logger, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "../common/decorators/public.decorator";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("webhooks")
@Controller("webhooks/bland")
export class BlandWebhookController {
  private readonly log = new Logger(BlandWebhookController.name);
  constructor(private prisma: PrismaService) {}

  @Public()
  @Post()
  async receive(@Body() payload: any) {
    this.log.log(`bland.webhook callId=${payload.call_id} status=${payload.status}`);

    await this.prisma.webhook.create({
      data: { source: "bland", eventType: payload.status || "unknown", payload },
    });

    const blandCallId = payload.call_id;
    if (!blandCallId) return { ok: true };

    const call = await this.prisma.call.findFirst({ where: { blandCallId } });
    if (!call) return { ok: true };

    const capturedVars = payload.variables || {};
    const score = capturedVars.qualification_score
      ? parseInt(capturedVars.qualification_score, 10)
      : payload.qualification_score
        ? parseInt(payload.qualification_score, 10)
        : null;

    const outcome =
      score && score >= 60 ? "CONNECTED_QUALIFIED"
      : score ? "CONNECTED_UNQUALIFIED"
      : payload.status === "completed" ? "CONNECTED_UNQUALIFIED"
      : "NOT_CONNECTED";

    await this.prisma.call.update({
      where: { id: call.id },
      data: {
        status: payload.status === "completed" ? "COMPLETED" : "FAILED",
        outcome: outcome as any,
        durationSec: payload.duration || null,
        qualificationScore: score,
        qualificationReason: capturedVars.qualification_reason || payload.summary,
        sentiment: payload.sentiment,
        capturedVariables: capturedVars,
        transcript: payload.transcript || null,
        summary: payload.summary,
        recordingUrl: payload.recording_url,
        costInr: payload.cost ? parseFloat(payload.cost) * 85 : null,
        endedAt: new Date(),
      },
    });

    if (outcome === "CONNECTED_QUALIFIED") {
      await this.prisma.lead.update({
        where: { id: call.leadId },
        data: { state_: "QUALIFIED", score },
      });
    } else if (outcome === "CONNECTED_UNQUALIFIED") {
      await this.prisma.lead.update({
        where: { id: call.leadId },
        data: { state_: "UNQUALIFIED", score },
      });
    }

    return { ok: true };
  }
}
