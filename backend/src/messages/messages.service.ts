import { BadRequestException, ForbiddenException, Inject, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { WHATSAPP, MSG91, RESEND } from "../connectors/connectors.module";
import { WhatsAppConnector } from "../connectors/whatsapp";
import { MSG91Connector } from "../connectors/msg91";
import { ResendConnector } from "../connectors/resend";
import { SendMessageDto } from "./dto/send-message.dto";

@Injectable()
export class MessagesService {
  private readonly log = new Logger(MessagesService.name);

  constructor(
    private prisma: PrismaService,
    @Inject(WHATSAPP) private wa: WhatsAppConnector,
    @Inject(MSG91) private msg91: MSG91Connector,
    @Inject(RESEND) private resend: ResendConnector,
  ) {}

  async list(params: { direction?: string; leadId?: string; status?: string }) {
    const where: any = {};
    if (params.direction) where.direction = params.direction;
    if (params.leadId) where.leadId = params.leadId;
    if (params.status) where.status = params.status;
    const messages = await this.prisma.message.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { lead: { select: { fullName: true, phoneE164: true, city: true } } },
    });
    return { messages };
  }

  async send(dto: SendMessageDto) {
    const lead = await this.prisma.lead.findUnique({ where: { id: dto.leadId } });
    if (!lead) throw new NotFoundException({ error: "lead_not_found" });

    const consentMap: Record<string, boolean> = {
      WHATSAPP: lead.consentWhatsapp,
      SMS: lead.consentSms,
      EMAIL: lead.consentEmail,
    };
    if (!consentMap[dto.channel]) {
      throw new ForbiddenException({ error: "no_consent_for_channel" });
    }

    const msg = await this.prisma.message.create({
      data: {
        leadId: dto.leadId,
        direction: "OUTBOUND",
        channel: dto.channel as any,
        templateName: dto.templateName,
        body: dto.body,
        status: "SENDING",
      },
    });

    let result;
    if (dto.channel === "WHATSAPP") {
      result = dto.templateName
        ? await this.wa.sendTemplate({
            to: lead.phoneE164,
            templateName: dto.templateName,
            languageCode: dto.languageCode || lead.preferredLanguage,
          })
        : await this.wa.sendFreeformText(lead.phoneE164, dto.body);
    } else if (dto.channel === "SMS") {
      if (!dto.dltTemplateId) throw new BadRequestException({ error: "dlt_template_required" });
      result = await this.msg91.sendSms({
        to: lead.phoneE164,
        templateId: dto.dltTemplateId,
        variables: dto.variables,
      });
    } else {
      if (!lead.email) throw new BadRequestException({ error: "no_email_for_lead" });
      result = await this.resend.sendEmail({
        to: lead.email,
        subject: dto.subject || "From Indira IVF",
        html: dto.body,
      });
    }

    await this.prisma.message.update({
      where: { id: msg.id },
      data: {
        status: result.ok ? "SENT" : "FAILED",
        externalId: result.externalId,
        errorMessage: result.error,
        sentAt: result.ok ? new Date() : null,
      },
    });

    return { message: msg, dryRun: result.dryRun, externalId: result.externalId };
  }
}
