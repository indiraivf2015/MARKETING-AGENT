import { Module } from "@nestjs/common";
import { ExotelWebhookController } from "./exotel.controller";
import { BlandWebhookController } from "./bland.controller";
import { WhatsappWebhookController } from "./whatsapp.controller";

@Module({
  controllers: [ExotelWebhookController, BlandWebhookController, WhatsappWebhookController],
})
export class WebhooksModule {}
