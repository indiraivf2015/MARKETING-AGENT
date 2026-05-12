import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";

import { envValidationSchema } from "./config/validation";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";

import { PrismaModule } from "./prisma/prisma.module";
import { ConnectorsModule } from "./connectors/connectors.module";

import { AuthModule } from "./auth/auth.module";
import { LeadsModule } from "./leads/leads.module";
import { CallsModule } from "./calls/calls.module";
import { AppointmentsModule } from "./appointments/appointments.module";
import { MessagesModule } from "./messages/messages.module";
import { CampaignsModule } from "./campaigns/campaigns.module";
import { ResearchModule } from "./research/research.module";
import { WebhooksModule } from "./webhooks/webhooks.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: true, allowUnknown: true },
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || "info",
        transport: process.env.NODE_ENV === "development"
          ? { target: "pino-pretty", options: { colorize: true, ignore: "pid,hostname,req,res", translateTime: "SYS:HH:MM:ss" } }
          : undefined,
        customLogLevel: (_req, res, err) =>
          err || res.statusCode >= 500 ? "error" :
          res.statusCode >= 400 ? "warn" : "info",
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 200 }]),
    PrismaModule,
    ConnectorsModule,
    AuthModule,
    LeadsModule,
    CallsModule,
    AppointmentsModule,
    MessagesModule,
    CampaignsModule,
    ResearchModule,
    WebhooksModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
