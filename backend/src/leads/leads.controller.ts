import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Public } from "../common/decorators/public.decorator";
import { LeadsService } from "./leads.service";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { UpdateLeadDto } from "./dto/update-lead.dto";

@ApiTags("leads")
@ApiBearerAuth()
@Controller("leads")
export class LeadsController {
  constructor(private leads: LeadsService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  list(
    @Query("state") state?: string,
    @Query("city") city?: string,
    @Query("limit") limit = "50",
    @Query("offset") offset = "0",
  ) {
    return this.leads.list({
      state, city,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });
  }

  // Public — to allow form submissions from website without auth
  @Public()
  @Post()
  create(@Body() dto: CreateLeadDto) {
    return this.leads.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  get(@Param("id") id: string) {
    return this.leads.get(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateLeadDto) {
    return this.leads.update(id, dto);
  }
}
