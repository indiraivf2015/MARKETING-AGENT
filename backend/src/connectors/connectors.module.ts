import { Global, Module } from "@nestjs/common";
import { anthropicConnector } from "./anthropic";
import { blandConnector } from "./bland";
import { bookingAdapter } from "./booking";
import { exotelConnector } from "./exotel";
import { metaConnector } from "./meta";
import { msg91Connector } from "./msg91";
import { resendConnector } from "./resend";
import { whatsappConnector } from "./whatsapp";

export const ANTHROPIC = "ANTHROPIC_CONNECTOR";
export const BLAND = "BLAND_CONNECTOR";
export const BOOKING = "BOOKING_ADAPTER";
export const EXOTEL = "EXOTEL_CONNECTOR";
export const META = "META_CONNECTOR";
export const MSG91 = "MSG91_CONNECTOR";
export const RESEND = "RESEND_CONNECTOR";
export const WHATSAPP = "WHATSAPP_CONNECTOR";

@Global()
@Module({
  providers: [
    { provide: ANTHROPIC, useValue: anthropicConnector },
    { provide: BLAND, useValue: blandConnector },
    { provide: BOOKING, useValue: bookingAdapter },
    { provide: EXOTEL, useValue: exotelConnector },
    { provide: META, useValue: metaConnector },
    { provide: MSG91, useValue: msg91Connector },
    { provide: RESEND, useValue: resendConnector },
    { provide: WHATSAPP, useValue: whatsappConnector },
  ],
  exports: [ANTHROPIC, BLAND, BOOKING, EXOTEL, META, MSG91, RESEND, WHATSAPP],
})
export class ConnectorsModule {}
