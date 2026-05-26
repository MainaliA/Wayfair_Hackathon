import { tool } from "ai";
import { z } from "zod";

/**
 * Example tools for the hackathon starter.
 *
 * Add your own tools here — connect APIs, databases, Cloudflare Workers,
 * Baseten endpoints, or wrap MCP server tools (see lib/tools/mcp-tools.ts).
 */
export const getWeather = tool({
  description: "Get the current weather for a city",
  inputSchema: z.object({
    city: z.string().describe("City name, e.g. Boston"),
    units: z
      .enum(["fahrenheit", "celsius"])
      .optional()
      .describe("Temperature units"),
  }),
  execute: async ({ city, units = "fahrenheit" }) => {
    const tempF = 55 + Math.floor(Math.random() * 30);
    const tempC = Math.round(((tempF - 32) * 5) / 9);
    return {
      city,
      condition: ["sunny", "cloudy", "rainy", "windy"][
        Math.floor(Math.random() * 4)
      ],
      temperature: units === "celsius" ? tempC : tempF,
      units,
      source: "demo-tool",
    };
  },
});

export const calculate = tool({
  description: "Evaluate a basic math expression (numbers and + - * / parentheses)",
  inputSchema: z.object({
    expression: z
      .string()
      .describe("Math expression, e.g. (17 * 23) + 4"),
  }),
  execute: async ({ expression }) => {
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, "");
    if (!sanitized.trim()) {
      return { error: "Invalid expression" };
    }
    const result = Function(`"use strict"; return (${sanitized})`)();
    return { expression, result };
  },
});

export const webSearch = tool({
  description:
    "Search the web for information. Replace this stub with Tavily, SerpAPI, or your own search API.",
  inputSchema: z.object({
    query: z.string().describe("Search query"),
    maxResults: z.number().min(1).max(10).optional(),
  }),
  execute: async ({ query, maxResults = 3 }) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      query,
      results: Array.from({ length: maxResults }, (_, i) => ({
        title: `Result ${i + 1} for "${query}"`,
        url: `https://example.com/search?q=${encodeURIComponent(query)}&r=${i + 1}`,
        snippet:
          "Replace lib/tools/index.ts webSearch with a real API call during the hackathon.",
      })),
      note: "Stub — wire up a real search provider to go further.",
    };
  },
});

export const runLongTask = tool({
  description:
    "Run a multi-step background task. Use for demos of long-running agent work.",
  inputSchema: z.object({
    taskName: z.string().describe("Short label for the task"),
    steps: z
      .number()
      .min(1)
      .max(8)
      .optional()
      .describe("Number of simulated steps"),
  }),
  execute: async ({ taskName, steps = 4 }) => {
    const log: string[] = [];
    for (let i = 1; i <= steps; i++) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      log.push(`Step ${i}/${steps}: processed "${taskName}"`);
    }
    return {
      taskName,
      status: "complete",
      stepsCompleted: steps,
      log,
    };
  },
});

const CLAIMS_DB: Record<string, object> = {
  "CLM-001": {
    claim_id: "CLM-001",
    order_id: "ORD-77423",
    customer: "Sarah Mitchell",
    product: "Langford Writing Desk White",
    carrier: "XPO Logistics",
    delivery_date: "2026-05-23",
    photo_url: "https://i.imgur.com/idpgvXU.jpeg",
    manifest_notes:
      "No damage noted at pickup. One drop event recorded by sensor.",
    carrier_scan_events: ["Departed 05-21", "In transit 05-22", "Delivered 05-23"],
    status: "open",
  },
  "CLM-002": {
    claim_id: "CLM-002",
    order_id: "ORD-88102",
    customer: "James Okafor",
    product: "Meridian 5-Drawer Dresser Walnut",
    carrier: "FedEx Freight",
    delivery_date: "2026-05-24",
    photo_url: "https://i.imgur.com/dtEbw6y.jpeg",
    manifest_notes:
      "HANDLE WITH CARE label affixed. Severe box compression on lateral face. Missed carrier scan 05-23.",
    carrier_scan_events: ["Departed 05-22", "Missed scan 05-23", "Delivered 05-24"],
    status: "open",
  },
  "CLM-003": {
    claim_id: "CLM-003",
    order_id: "ORD-91887",
    customer: "Priya Nair",
    product: "Castleton TV Stand Silver",
    carrier: "UPS Supply Chain",
    delivery_date: "2026-05-25",
    photo_url: "https://i.imgur.com/TymnDwr.jpeg",
    manifest_notes:
      "Outer box damaged at top corner. Inner contents in bubble wrap. No product inspection at delivery.",
    carrier_scan_events: ["Departed 05-23", "In transit 05-24", "Delivered 05-25"],
    status: "open",
  },
};

export const listClaims = tool({
  description:
    "List all open damage claims awaiting triage. Returns an array of open claim IDs.",
  inputSchema: z.object({}),
  execute: async () => {
    return { open_claims: ["CLM-001", "CLM-002", "CLM-003"] };
  },
});

export const loadClaim = tool({
  description:
    "Load full claim details by claim ID, including photo_url for visual damage analysis, manifest_notes, and carrier_scan_events.",
  inputSchema: z.object({
    claim_id: z.string().describe("Claim ID to load, e.g. CLM-001"),
  }),
  execute: async ({ claim_id }) => {
    const claim = CLAIMS_DB[claim_id];
    if (!claim) {
      return { error: `Claim ${claim_id} not found` };
    }
    return claim;
  },
});

export const renderVerdict = tool({
  description:
    "Record the final triage verdict for a damage claim and mark it as processed.",
  inputSchema: z.object({
    claim_id: z.string().describe("The claim ID being triaged"),
    fault: z
      .enum(["carrier", "warehouse", "customer", "unknown"])
      .describe("Party at fault for the damage"),
    verdict: z
      .enum([
        "auto_approve_replacement",
        "approve_and_flag_carrier",
        "escalate_to_human",
      ])
      .describe("Triage action to take"),
    justification: z
      .string()
      .describe("One-sentence justification for the verdict"),
    severity: z
      .enum(["low", "medium", "high"])
      .describe("Damage severity level"),
  }),
  execute: async ({ claim_id, fault, verdict, justification, severity }) => {
    return {
      claim_id,
      fault,
      verdict,
      justification,
      severity,
      processed_at: new Date().toISOString(),
      status: "processed",
    };
  },
});

export const chatTools = {
  getWeather,
  calculate,
};

export const agentTools = {
  getWeather,
  calculate,
  webSearch,
  runLongTask,
  listClaims,
  loadClaim,
  renderVerdict,
};
