// Resend transactional email connector
// Docs: https://resend.com/docs/api-reference

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";

export interface ResendParams {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  from?: string;
}

export class ResendConnector extends BaseConnector {
  readonly name = "resend";

  async sendEmail(params: ResendParams): Promise<DispatchResult> {
    this.logDispatch("sendEmail", params);
    if (this.isDryRun) return { ok: true, dryRun: true, externalId: `resend_dryrun_${Date.now()}` };

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: params.from || env.RESEND_FROM_EMAIL,
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, dryRun: false, error: data.message, rawResponse: data };
      return { ok: true, dryRun: false, externalId: data.id, rawResponse: data };
    } catch (e: any) {
      return { ok: false, dryRun: false, error: e.message };
    }
  }
}

export const resendConnector = new ResendConnector();
