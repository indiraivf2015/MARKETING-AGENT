import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { MessagesService } from "./messages.service";
import { SendMessageDto } from "./dto/send-message.dto";

@ApiTags("messages")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("messages")
export class MessagesController {
  constructor(private service: MessagesService) {}

  @Get()
  list(
    @Query("direction") direction?: string,
    @Query("leadId") leadId?: string,
    @Query("status") status?: string,
  ) {
    return this.service.list({ direction, leadId, status });
  }

  @Post()
  send(@Body() dto: SendMessageDto) {
    return this.service.send(dto);
  }
}
