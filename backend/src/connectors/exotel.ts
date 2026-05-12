// Exotel telephony connector — outbound calls + status webhooks
// Docs: https://developer.exotel.com/api

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";
import { logger } from "../config/logger";

export interface ExotelDialParams {
  to: string; // E.164 phone number of lead
  callerId?: string; // override default caller ID
  callbackUrl: string; // where Exotel sends status callbacks
  customField?: string; // attach our internal call ID
  blandPathwayId?: string; // if using Bland for the conversation
}

export class ExotelConnector extends BaseConnector {
  readonly name = "exotel";

  async dialOutbound(params: ExotelDialParams): Promise<DispatchResult> {
    this.logDispatch("dialOutbound", params);

    if (this.isDryRun) {
      return { ok: true, dryRun: true, externalId: `exotel_dryrun_${Date.now()}` };
    }

    const url = `https://api.exotel.com/v1/Accounts/${env.EXOTEL_SID}/Calls/connect.json`;
    const formData = new URLSearchParams({
      From: env.EXOTEL_CALLER_ID,
      To: params.to,
      CallerId: params.callerId || env.EXOTEL_CALLER_ID,
      StatusCallback: params.callbackUrl,
      StatusCallbackEvents: "completed,terminal",
      CustomField: params.customField || "",
      Record: "true",
    });

    try {
      const auth = Buffer.from(`${env.EXOTEL_API_KEY}:${env.EXOTEL_API_TOKEN}`).toString("base64");
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, dryRun: false, error: data.RestException?.Message, rawResponse: data };
      return { ok: true, dryRun: false, externalId: data.Call?.Sid, rawResponse: data };
    } catch (e: any) {
      logger.error({ err: e }, "Exotel dial exception");
      return { ok: false, dryRun: false, error: e.message };
    }
  }

  // Hang up an in-progress call
  async hangupCall(callSid: string): Promise<DispatchResult> {
    this.logDispatch("hangupCall", { callSid });
    if (this.isDryRun) return { ok: true, dryRun: true };

    const url = `https://api.exotel.com/v1/Accounts/${env.EXOTEL_SID}/Calls/${callSid}.json`;
    try {
      const auth = Buffer.from(`${env.EXOTEL_API_KEY}:${env.EXOTEL_API_TOKEN}`).toString("base64");
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ Status: "completed" }),
      });
      return { ok: res.ok, dryRun: false };
    } catch (e: any) {
      return { ok: false, dryRun: false, error: e.message };
    }
  }
}

export const exotelConnector = new ExotelConnector();
