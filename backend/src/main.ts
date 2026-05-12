import "reflect-metadata";
import "./config/bootstrap-database-url";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Logger as PinoLogger } from "nestjs-pino";
import helmet from "helmet";
import { json, urlencoded } from "express";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(PinoLogger));
  app.use(helmet({ contentSecurityPolicy: false }));

  // CORS — allow comma-separated frontend origins
  const frontend = process.env.FRONTEND_URL || "http://localhost:3000";
  app.enableCors({
    origin: frontend.split(",").map((s) => s.trim()),
    credentials: true,
  });

  app.setGlobalPrefix("api");

  // Body parsers — capture raw body for WA signature verification
  app.use(json({
    limit: "2mb",
    verify: (req: any, _res, buf) => { req.rawBody = buf.toString("utf8"); },
  }));
  app.use(urlencoded({ extended: true }));

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: false,
  }));

  // Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle("MarketingManager API")
    .setDescription("Indira IVF · 5-agent lead funnel automation")
    .setVersion("0.1.0")
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, doc);

  const port = parseInt(process.env.PORT || "3001", 10);
  await app.listen(port);

  const dryRun = process.env.DRY_RUN !== "false";
  console.log(`🚀 MM backend listening on http://localhost:${port}  (DRY_RUN=${dryRun})`);
  console.log(`📘 Swagger docs at http://localhost:${port}/docs`);
}

bootstrap();
