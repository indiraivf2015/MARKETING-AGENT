import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CallsService } from "./calls.service";
import { TriggerCallDto } from "./dto/trigger-call.dto";

@ApiTags("calls")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("calls")
export class CallsController {
  constructor(private calls: CallsService) {}

  @Get()
  list(
    @Query("status") status?: string,
    @Query("leadId") leadId?: string,
    @Query("limit") limit = "50",
  ) {
    return this.calls.list({ status, leadId, limit: parseInt(limit, 10) });
  }

  @Post()
  trigger(@Body() dto: TriggerCallDto) {
    return this.calls.trigger(dto.leadId, dto.language);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.calls.get(id);
  }
}
