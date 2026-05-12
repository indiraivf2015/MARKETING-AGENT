import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { UpdateLeadDto } from "./dto/update-lead.dto";

@Injectable()
export class LeadsService {
  private readonly log = new Logger(LeadsService.name);
  constructor(private prisma: PrismaService) {}

  async list(params: { state?: string; city?: string; limit: number; offset: number }) {
    const where: any = {};
    if (params.state) where.state_ = params.state;
    if (params.city) where.city = params.city;

    const [leads, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        take: params.limit,
        skip: params.offset,
        orderBy: { capturedAt: "desc" },
        include: { campaign: { select: { id: true, name: true } } },
      }),
      this.prisma.lead.count({ where }),
    ]);
    return { leads, total, limit: params.limit, offset: params.offset };
  }

  async create(dto: CreateLeadDto) {
    const existing = await this.prisma.lead.findUnique({ where: { phoneE164: dto.phoneE164 } });
    if (existing) {
      throw new ConflictException({
        error: "Lead with this phone already exists",
        leadId: existing.id,
      });
    }
    const lead = await this.prisma.lead.create({ data: dto as any });
    this.log.log(`lead.created leadId=${lead.id} source=${lead.source}`);
    return { lead };
  }

  async get(id: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: {
        campaign: true,
        calls: { orderBy: { startedAt: "desc" }, take: 10 },
        appointments: { include: { centre: true, doctor: true }, orderBy: { scheduledAt: "desc" } },
        messages: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });
    if (!lead) throw new NotFoundException({ error: "not_found" });
    return { lead };
  }

  async update(id: string, dto: UpdateLeadDto) {
    const lead = await this.prisma.lead.update({ where: { id }, data: dto as any });
    return { lead };
  }
}
