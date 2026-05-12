import { Body, Controller, Logger, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "../common/decorators/public.decorator";
import { PrismaService } from "../prisma/prisma.service";

@ApiTags("webhooks")
@Controller("webhooks/exotel")
export class ExotelWebhookController {
  private readonly log = new Logger(ExotelWebhookController.name);
  constructor(private prisma: PrismaService) {}

  // Exotel sends form-urlencoded; relies on express.urlencoded middleware set in main.ts for this path
  @Public()
  @Post()
  async receive(@Body() payload: Record<string, string>) {
    this.log.log(`exotel.webhook status=${payload.Status} sid=${payload.CallSid}`);

    await this.prisma.webhook.create({
      data: { source: "exotel", eventType: payload.Status || "unknown", payload },
    });

    const callSid = payload.CallSid;
    const status = payload.Status;
    const duration = payload.Duration ? parseInt(payload.Duration, 10) : null;
    const recordingUrl = payload.RecordingUrl;

    if (!callSid) return { ok: true };
    const call = await this.prisma.call.findFirst({ where: { exotelCallSid: callSid } });
    if (!call) return { ok: true };

    const statusMap: Record<string, any> = {
      completed: "COMPLETED",
      "no-answer": "NO_ANSWER",
      busy: "BUSY",
      failed: "FAILED",
      canceled: "CANCELLED",
    };

    await this.prisma.call.update({
      where: { id: call.id },
      data: {
        status: statusMap[status] || call.status,
        durationSec: duration,
        recordingUrl,
        endedAt: new Date(),
      },
    });

    return { ok: true };
  }
}
