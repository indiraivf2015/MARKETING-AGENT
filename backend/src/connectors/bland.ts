// Bland AI voice agent connector — initiates voice agent calls with pathway
// Docs: https://docs.bland.ai

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";
import { logger } from "../config/logger";

export interface BlandCallParams {
  phoneNumber: string; // E.164
  language: "hi" | "en";
  pathwayId?: string; // overrides default
  metadata?: Record<string, any>; // attached to call, available in pathway
  webhook?: string; // where call-complete webhook fires
  maxDurationMin?: number;
}

export class BlandConnector extends BaseConnector {
  readonly name = "bland";

  async startCall(params: BlandCallParams): Promise<DispatchResult> {
    this.logDispatch("startCall", params);
    if (this.isDryRun) return { ok: true, dryRun: true, externalId: `bland_dryrun_${Date.now()}` };

    const pathwayId =
      params.pathwayId ||
      (params.language === "hi" ? env.BLAND_PATHWAY_ID_HINDI : env.BLAND_PATHWAY_ID_ENGLISH);

    if (!pathwayId) {
      return { ok: false, dryRun: false, error: `No pathway ID configured for language ${params.language}` };
    }

    const body = {
      phone_number: params.phoneNumber,
      pathway_id: pathwayId,
      metadata: params.metadata || {},
      webhook: params.webhook,
      max_duration: params.maxDurationMin || 10,
      record: true,
    };

    try {
      const res = await fetch("https://api.bland.ai/v1/calls", {
        method: "POST",
        headers: { Authorization: env.BLAND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, dryRun: false, error: data.message || "bland error", rawResponse: data };
      return { ok: true, dryRun: false, externalId: data.call_id, rawResponse: data };
    } catch (e: any) {
      logger.error({ err: e }, "Bland start exception");
      return { ok: false, dryRun: false, error: e.message };
    }
  }

  async getCallStatus(callId: string): Promise<any> {
    if (this.isDryRun) return { status: "completed", _dryRun: true };
    try {
      const res = await fetch(`https://api.bland.ai/v1/calls/${callId}`, {
        headers: { Authorization: env.BLAND_API_KEY },
      });
      return await res.json();
    } catch (e: any) {
      logger.error({ err: e }, "Bland status fetch exception");
      return null;
    }
  }
}

export const blandConnector = new BlandConnector();
