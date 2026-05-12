import { Body, Controller, ForbiddenException, Get, Headers, Logger, Post, Query, Req, UnauthorizedException } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { Public } from "../common/decorators/public.decorator";
import { PrismaService } from "../prisma/prisma.service";
import { WHATSAPP, ANTHROPIC } from "../connectors/connectors.module";
import { Inject } from "@nestjs/common";
import { WhatsAppConnector } from "../connectors/whatsapp";
import { AnthropicConnector } from "../connectors/anthropic";

@ApiTags("webhooks")
@Controller("webhooks/whatsapp")
export class WhatsappWebhookController {
  private readonly log = new Logger(WhatsappWebhookController.name);
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    @Inject(WHATSAPP) private wa: WhatsAppConnector,
    @Inject(ANTHROPIC) private claude: AnthropicConnector,
  ) {}

  @Public()
  @Get()
  verify(
    @Query("hub.mode") mode: string,
    @Query("hub.verify_token") token: string,
    @Query("hub.challenge") challenge: string,
  ) {
    const expected = this.config.get<string>("WHATSAPP_VERIFY_TOKEN");
    if (mode === "subscribe" && token === expected) {
      return challenge;
    }
    throw new ForbiddenException("forbidden");
  }

  @Public()
  @Post()
  async receive(@Req() req: Request, @Headers("x-hub-signature-256") signature: string, @Body() body: any) {
    // Raw body parser configured in main.ts puts raw text on req.rawBody (set up below)
    const rawBody = (req as any).rawBody || JSON.stringify(body);

    if (!this.wa.verifyWebhookSignature(rawBody, signature || "")) {
      this.log.warn("whatsapp.webhook.invalid_signature");
      throw new UnauthorizedException({ error: "invalid_signature" });
    }

    const payload = typeof body === "string" ? JSON.parse(body) : body;
    await this.prisma.webhook.create({
      data: { source: "whatsapp", eventType: "message", payload },
    });

    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;

        // Delivery status updates
        for (const status of value.statuses || []) {
          const msg = await this.prisma.message.findFirst({ where: { externalId: status.id } });
          if (msg) {
            const statusMap: Record<string, any> = {
              sent: "SENT", delivered: "DELIVERED", read: "READ", failed: "FAILED",
            };
            await this.prisma.message.update({
              where: { id: msg.id },
              data: {
                status: statusMap[status.status] || msg.status,
                deliveredAt: status.status === "delivered" ? new Date() : undefined,
                readAt: status.status === "read" ? new Date() : undefined,
              },
            });
          }
        }

        // Inbound messages
        for (const msg of value.messages || []) {
          const fromPhone = "+" + msg.from;
          const text = msg.text?.body || msg.button?.text || "[media message]";
          const lead = await this.prisma.lead.findUnique({ where: { phoneE164: fromPhone } });
          if (!lead) continue;

          const { intent, suggestion } = await this.claude.classifyIntent(text);

          await this.prisma.message.create({
            data: {
              leadId: lead.id,
              direction: "INBOUND",
              channel: "WHATSAPP",
              body: text,
              status: "DELIVERED",
              externalId: msg.id,
              intent: intent as any,
              aiSuggestion: suggestion,
            },
          });
        }
      }
    }

    return { ok: true };
  }
}
