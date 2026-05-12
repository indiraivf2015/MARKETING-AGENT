import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ResearchService } from "./research.service";
import { RunResearchDto } from "./dto/run-research.dto";

@ApiTags("research")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("research")
export class ResearchController {
  constructor(private readonly research: ResearchService) {}

  @Get()
  @ApiOperation({ summary: "List research reports and opportunities" })
  list() {
    return this.research.list();
  }

  @Post("run")
  @ApiOperation({ summary: "Run Agent 1 — SerpAPI + Claude, persist report" })
  run(@Body() body: RunResearchDto) {
    return this.research.run(body.query);
  }

  @Post("opportunities/:id/promote")
  @ApiOperation({ summary: "Promote opportunity to a draft campaign" })
  promote(@Param("id") id: string) {
    return this.research.promoteOpportunity(id);
  }
}
