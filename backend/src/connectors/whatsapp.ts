// WhatsApp Cloud API connector
// Docs: https://developers.facebook.com/docs/whatsapp/cloud-api
// In live mode: sends template messages via Meta Graph API
// In dry-run mode: logs intent only

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";
import { logger } from "../config/logger";
import crypto from "crypto";

export interface WhatsAppTemplateParams {
  to: string; // E.164 phone number
  templateName: string;
  languageCode?: string; // e.g. "hi", "en"
  components?: Array<{
    type: "body" | "header" | "button";
    parameters: Array<{ type: "text" | "image"; text?: string; image?: { link: string } }>;
  }>;
}

export class WhatsAppConnector extends BaseConnector {
  readonly name = "whatsapp";

  async sendTemplate(params: WhatsAppTemplateParams): Promise<DispatchResult> {
    this.logDispatch("sendTemplate", params);

    if (this.isDryRun) {
      return { ok: true, dryRun: true, externalId: `wa_dryrun_${Date.now()}` };
    }

    const url = `https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const body = {
      messaging_product: "whatsapp",
      to: params.to,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: params.languageCode || "en" },
        components: params.components || [],
      },
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        logger.error({ status: res.status, data }, "WhatsApp send failed");
        return { ok: false, dryRun: false, error: data.error?.message || "unknown", rawResponse: data };
      }
      return { ok: true, dryRun: false, externalId: data.messages?.[0]?.id, rawResponse: data };
    } catch (e: any) {
      logger.error({ err: e }, "WhatsApp send exception");
      return { ok: false, dryRun: false, error: e.message };
    }
  }

  async sendFreeformText(to: string, text: string): Promise<DispatchResult> {
    // Only allowed within the 24h re-engagement window
    this.logDispatch("sendFreeformText", { to, text });
    if (this.isDryRun) return { ok: true, dryRun: true, externalId: `wa_dryrun_${Date.now()}` };

    const url = `https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, dryRun: false, error: data.error?.message };
      return { ok: true, dryRun: false, externalId: data.messages?.[0]?.id };
    } catch (e: any) {
      return { ok: false, dryRun: false, error: e.message };
    }
  }

  // Verify webhook signature from Meta
  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!env.WHATSAPP_APP_SECRET) {
      logger.warn("WHATSAPP_APP_SECRET not set — skipping signature verification");
      return env.DRY_RUN; // allow in dry-run for testing
    }
    const expected = crypto.createHmac("sha256", env.WHATSAPP_APP_SECRET).update(rawBody).digest("hex");
    const provided = signature.replace("sha256=", "");
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  }
}

export const whatsappConnector = new WhatsAppConnector();
