// Anthropic Claude connector — used by Agents 1, 3, 5 for AI tasks
// Agent 1: research synthesis
// Agent 3: post-call qualification summary
// Agent 5: inbound message intent + suggested reply

import { BaseConnector } from "./base";
import { env } from "../config/env";
import { logger } from "../config/logger";

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClaudeCallParams {
  system?: string;
  messages: ClaudeMessage[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export class AnthropicConnector extends BaseConnector {
  readonly name = "anthropic";

  async chat(params: ClaudeCallParams): Promise<{ ok: boolean; text?: string; dryRun?: boolean; error?: string }> {
    this.logDispatch("chat", { model: params.model, msgCount: params.messages.length });
    if (this.isDryRun) {
      return {
        ok: true,
        dryRun: true,
        text: "[DRY-RUN] Simulated Claude response. Configure ANTHROPIC_API_KEY for real output.",
      };
    }

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: params.model || "claude-opus-4-7",
          max_tokens: params.maxTokens || 1024,
          temperature: params.temperature ?? 0.3,
          system: params.system,
          messages: params.messages,
        }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error?.message || "anthropic error" };
      const text = data.content?.find((c: any) => c.type === "text")?.text || "";
      return { ok: true, text };
    } catch (e: any) {
      logger.error({ err: e }, "Anthropic exception");
      return { ok: false, error: e.message };
    }
  }

  // Convenience: classify inbound message intent
  async classifyIntent(message: string): Promise<{ intent: string; confidence: number; suggestion: string }> {
    const result = await this.chat({
      system:
        "You classify inbound WhatsApp/SMS messages from IVF clinic patients. Return JSON only: { intent: 'CONFIRMATION'|'RESCHEDULE'|'QUESTION'|'CANCELLATION'|'COMPLAINT'|'OTHER', confidence: 0-1, suggestion: 'brief suggested reply in Hindi or English' }",
      messages: [{ role: "user", content: message }],
      maxTokens: 300,
      temperature: 0.1,
    });
    if (!result.ok || !result.text) return { intent: "OTHER", confidence: 0, suggestion: "" };
    try {
      const cleaned = result.text.replace(/```json|```/g, "").trim();
      return JSON.parse(cleaned);
    } catch {
      return { intent: "OTHER", confidence: 0, suggestion: result.text };
    }
  }
}

export const anthropicConnector = new AnthropicConnector();
