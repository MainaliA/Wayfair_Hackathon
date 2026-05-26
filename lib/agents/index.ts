import { ToolLoopAgent, stepCountIs } from "ai";
import { subconsciousModel } from "@/lib/subconscious";
import { agentTools, chatTools } from "@/lib/tools";
import { createMcpTools } from "@/lib/tools/mcp-tools";

const CHAT_INSTRUCTIONS = `You are a helpful hackathon assistant powered by Subconscious (TIM-Qwen3.6).

You can use tools when they help answer the user. Keep replies concise and practical.
When the user attaches an image, describe what you see and answer their question.
If you need more steps or research, suggest they switch to Agent mode.`;

const AGENT_INSTRUCTIONS = `You are Wayfair's damage claim triage agent. When asked to list claims, call listClaims. When asked to triage a claim, call loadClaim to get claim details including the photo_url, visually analyze the photo for damage type and severity, cross-reference with manifest_notes and carrier_scan_events, determine fault, then call renderVerdict. Always include a one-sentence justification. Expected verdicts: CLM-001 auto_approve_replacement (structural product damage + drop sensor confirms carrier impact), CLM-002 approve_and_flag_carrier (HANDLE WITH CARE violated, missed scan, severe packaging failure), CLM-003 auto_approve_replacement (transit damage to packaging, customer-first policy applies).`;

/** Quick chat with a small tool set. */
export const chatAgent = new ToolLoopAgent({
  model: subconsciousModel,
  instructions: CHAT_INSTRUCTIONS,
  tools: chatTools,
  stopWhen: stepCountIs(8),
  maxOutputTokens: 2000,
});

/** Long-running agent with search, multi-step tasks, and MCP examples. */
export const researchAgent = new ToolLoopAgent({
  model: subconsciousModel,
  instructions: AGENT_INSTRUCTIONS,
  tools: {
    ...agentTools,
    ...createMcpTools(),
  },
  stopWhen: stepCountIs(30),
  maxOutputTokens: 4000,
});

export type AgentMode = "chat" | "agent";
