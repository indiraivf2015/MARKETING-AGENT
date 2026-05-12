// Base connector contract. Every connector must support dry-run mode for pilot safety.
// When DRY_RUN=true (default) or credentials are missing, dispatch() logs intent without making real API calls.

import { env, isConnectorConfigured } from "../config/env";
import { logger } from "../config/logger";

export interface DispatchResult {
  ok: boolean;
  dryRun: boolean;
  externalId?: string;
  error?: string;
  rawResponse?: any;
}

export abstract class BaseConnector {
  abstract readonly name: string;

  protected get isDryRun(): boolean {
    return env.DRY_RUN || !isConnectorConfigured(this.name);
  }

  protected logDispatch(action: string, payload: any): void {
    if (this.isDryRun) {
      logger.info(
        { connector: this.name, action, payload, mode: "DRY_RUN" },
        `[${this.name}:DRY_RUN] ${action} — would dispatch`
      );
    } else {
      logger.info({ connector: this.name, action, mode: "LIVE" }, `[${this.name}:LIVE] ${action}`);
    }
  }
}
