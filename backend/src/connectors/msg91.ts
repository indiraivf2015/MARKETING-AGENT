// MSG91 SMS connector — DLT-compliant transactional SMS for India
// Docs: https://docs.msg91.com

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";
import { logger } from "../config/logger";

export interface MSG91Params {
  to: string; // E.164 without "+"
  templateId: string; // DLT-approved template ID (NOT the same as DLT_TE_ID)
  variables?: Record<string, string>; // {{var1}}, {{var2}} etc.
}

export class MSG91Connector extends BaseConnector {
  readonly name = "msg91";

  async sendSms(params: MSG91Params): Promise<DispatchResult> {
    this.logDispatch("sendSms", params);
    if (this.isDryRun) return { ok: true, dryRun: true, externalId: `msg91_dryrun_${Date.now()}` };

    const url = "https://control.msg91.com/api/v5/flow/";
    const body = {
      template_id: params.templateId,
      sender: env.MSG91_SENDER_ID,
      short_url: "0",
      recipients: [{ mobiles: params.to.replace("+", ""), ...params.variables }],
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { authkey: env.MSG91_AUTH_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.type !== "success") return { ok: false, dryRun: false, error: data.message, rawResponse: data };
      return { ok: true, dryRun: false, externalId: data.request_id, rawResponse: data };
    } catch (e: any) {
      logger.error({ err: e }, "MSG91 send exception");
      return { ok: false, dryRun: false, error: e.message };
    }
  }
}

export const msg91Connector = new MSG91Connector();
