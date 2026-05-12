// Env reader — used by connector classes outside Nest DI scope.
// Inside Nest controllers/services, use ConfigService instead.

import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

/** Inline JSON, or load from GOOGLE_SERVICE_ACCOUNT_JSON_PATH (relative to cwd). Sets GOOGLE_APPLICATION_CREDENTIALS when using a file. */
function loadGoogleServiceAccountJson(): string {
  const inline = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) return inline;

  const p = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_PATH?.trim();
  if (!p) return "";

  const absolute = resolve(process.cwd(), p);
  if (!existsSync(absolute)) return "";

  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = absolute;
  }

  return readFileSync(absolute, "utf8");
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  DRY_RUN: process.env.DRY_RUN !== "false",
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "change-me-in-production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  BACKEND_PUBLIC_URL: process.env.BACKEND_PUBLIC_URL || "http://localhost:3001",
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || "admin@indiraivf.in",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "changeme",
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || "",
  APIFY_API_TOKEN: process.env.APIFY_API_TOKEN || "",
  GA4_PROPERTY_ID: process.env.GA4_PROPERTY_ID || "",
  GOOGLE_SERVICE_ACCOUNT_JSON: loadGoogleServiceAccountJson(),
  SERPAPI_KEY: process.env.SERPAPI_KEY || "",
  META_APP_ID: process.env.META_APP_ID || "",
  META_APP_SECRET: process.env.META_APP_SECRET || "",
  META_ACCESS_TOKEN: process.env.META_ACCESS_TOKEN || "",
  META_AD_ACCOUNT_IDS: process.env.META_AD_ACCOUNT_IDS || "",
  GOOGLE_ADS_DEVELOPER_TOKEN: process.env.GOOGLE_ADS_DEVELOPER_TOKEN || "",
  GOOGLE_ADS_CLIENT_ID: process.env.GOOGLE_ADS_CLIENT_ID || "",
  GOOGLE_ADS_CLIENT_SECRET: process.env.GOOGLE_ADS_CLIENT_SECRET || "",
  GOOGLE_ADS_REFRESH_TOKEN: process.env.GOOGLE_ADS_REFRESH_TOKEN || "",
  GOOGLE_ADS_CUSTOMER_ID: process.env.GOOGLE_ADS_CUSTOMER_ID || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  EXOTEL_SID: process.env.EXOTEL_SID || "",
  EXOTEL_API_KEY: process.env.EXOTEL_API_KEY || "",
  EXOTEL_API_TOKEN: process.env.EXOTEL_API_TOKEN || "",
  EXOTEL_CALLER_ID: process.env.EXOTEL_CALLER_ID || "",
  EXOTEL_WEBHOOK_SECRET: process.env.EXOTEL_WEBHOOK_SECRET || "",
  BLAND_API_KEY: process.env.BLAND_API_KEY || "",
  BLAND_PATHWAY_ID_HINDI: process.env.BLAND_PATHWAY_ID_HINDI || "",
  BLAND_PATHWAY_ID_ENGLISH: process.env.BLAND_PATHWAY_ID_ENGLISH || "",
  BLAND_WEBHOOK_SECRET: process.env.BLAND_WEBHOOK_SECRET || "",
  WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  WHATSAPP_BUSINESS_ACCOUNT_ID: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
  WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN || "",
  WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN || "indira-pilot",
  WHATSAPP_APP_SECRET: process.env.WHATSAPP_APP_SECRET || "",
  MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY || "",
  MSG91_SENDER_ID: process.env.MSG91_SENDER_ID || "INDIRA",
  MSG91_DLT_TE_ID: process.env.MSG91_DLT_TE_ID || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL || "noreply@mail.indiraivf.in",
};

export function isConnectorConfigured(connector: string): boolean {
  switch (connector) {
    case "exotel": return !!(env.EXOTEL_SID && env.EXOTEL_API_KEY && env.EXOTEL_API_TOKEN);
    case "bland": return !!(env.BLAND_API_KEY && (env.BLAND_PATHWAY_ID_HINDI || env.BLAND_PATHWAY_ID_ENGLISH));
    case "whatsapp": return !!(env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_ACCESS_TOKEN);
    case "msg91": return !!(env.MSG91_AUTH_KEY && env.MSG91_SENDER_ID);
    case "resend": return !!env.RESEND_API_KEY;
    case "meta": return !!(env.META_APP_ID && env.META_ACCESS_TOKEN);
    case "google_ads": return !!(env.GOOGLE_ADS_DEVELOPER_TOKEN && env.GOOGLE_ADS_REFRESH_TOKEN);
    case "anthropic": return !!env.ANTHROPIC_API_KEY;
    case "apify": return !!env.APIFY_API_TOKEN;
    default: return false;
  }
}
