import { Controller, Get, Injectable, Module, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { PrismaService } from "../prisma/prisma.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Injectable()
class CampaignsService {
  constructor(private prisma: PrismaService) {}
  async list() {
    const campaigns = await this.prisma.campaign.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { leads: true, creatives: true } } },
    });
    return { campaigns };
  }
}

@ApiTags("campaigns")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("campaigns")
class CampaignsController {
  constructor(private service: CampaignsService) {}
  @Get() list() { return this.service.list(); }
}

@Module({
  controllers: [CampaignsController],
  providers: [CampaignsService],
})
export class CampaignsModule {}
