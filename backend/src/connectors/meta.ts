// Meta Marketing API connector — Instagram + Facebook campaigns
// Docs: https://developers.facebook.com/docs/marketing-apis/
// IMPORTANT: requires App Review approval for ads_management permission before going live

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";

export class MetaMarketingConnector extends BaseConnector {
  readonly name = "meta";

  async listCampaigns(): Promise<{ ok: boolean; campaigns?: any[]; dryRun?: boolean; error?: string }> {
    this.logDispatch("listCampaigns", {});
    if (this.isDryRun) {
      return {
        ok: true,
        dryRun: true,
        campaigns: [
          { id: "meta_dryrun_1", name: "[DRY-RUN] Mumbai Spring IG Reels", status: "ACTIVE" },
        ],
      };
    }

    const accountIds = env.META_AD_ACCOUNT_IDS.split(",").filter(Boolean);
    const results: any[] = [];
    for (const accId of accountIds) {
      try {
        const res = await fetch(
          `https://graph.facebook.com/v21.0/act_${accId}/campaigns?fields=id,name,status,daily_budget,objective&access_token=${env.META_ACCESS_TOKEN}`
        );
        const data = await res.json();
        if (data.data) results.push(...data.data);
      } catch (e) {
        // continue
      }
    }
    return { ok: true, campaigns: results };
  }

  async getInsights(campaignId: string): Promise<DispatchResult> {
    this.logDispatch("getInsights", { campaignId });
    if (this.isDryRun) return { ok: true, dryRun: true };

    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${campaignId}/insights?fields=impressions,clicks,spend,actions&access_token=${env.META_ACCESS_TOKEN}`
      );
      const data = await res.json();
      return { ok: res.ok, dryRun: false, rawResponse: data };
    } catch (e: any) {
      return { ok: false, dryRun: false, error: e.message };
    }
  }

  // Pause a campaign — production-critical safety operation
  async pauseCampaign(campaignId: string): Promise<DispatchResult> {
    this.logDispatch("pauseCampaign", { campaignId });
    if (this.isDryRun) return { ok: true, dryRun: true };

    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${campaignId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PAUSED", access_token: env.META_ACCESS_TOKEN }),
      });
      return { ok: res.ok, dryRun: false };
    } catch (e: any) {
      return { ok: false, dryRun: false, error: e.message };
    }
  }
}

export const metaConnector = new MetaMarketingConnector();
