@AGENTS.md

# Wayfair Damage Claim Triage Agent

Built for the Wayfair × Subconscious hackathon (Supply Chain / FinOps & Customer Service track).

## What was built

An AI agent that automatically triages furniture damage claims end-to-end — no human in the loop. Given a claim, the agent loads carrier manifest data, reasons about the damage photo, determines fault, and issues a structured verdict in seconds.

**Demo prompt:** `List all open claims then triage each one.`

The agent calls `listClaims`, then for each claim: `loadClaim` → visual + manifest analysis → `renderVerdict`.

## Stack

- **Model:** Subconscious TIM-Qwen3.6-27B (multimodal, via Vercel AI SDK)
- **Framework:** Next.js 16 + Vercel AI SDK `ToolLoopAgent`
- **UI:** `components/chat-app.tsx` — switch to **Agent** mode for the triage demo

## File structure

```
lib/
  subconscious.ts       model provider (Subconscious via @ai-sdk/openai)
  tools/
    index.ts            all tools — listClaims, loadClaim, renderVerdict + starters
    mcp-tools.ts        MCP bridge template (unused in triage demo)
  agents/
    index.ts            chatAgent (chat mode) + researchAgent (agent mode, triage)
app/
  api/chat/route.ts     streaming POST — routes chat vs agent mode
  page.tsx              root page
components/
  chat-app.tsx          chat UI with mode toggle
```

## Triage tools (lib/tools/index.ts)

| Tool | Input | Output |
|---|---|---|
| `listClaims` | — | `{ open_claims: ["CLM-001", "CLM-002", "CLM-003"] }` |
| `loadClaim` | `claim_id` | Full claim object with photo_url, manifest_notes, carrier_scan_events |
| `renderVerdict` | claim_id, fault, verdict, justification, severity | Verdict object with processed_at timestamp |

## Mock claims

| Claim | Customer | Product | Carrier | Expected verdict |
|---|---|---|---|---|
| CLM-001 | Sarah Mitchell | Langford Writing Desk White | XPO Logistics | `auto_approve_replacement` — drop sensor confirms carrier impact |
| CLM-002 | James Okafor | Meridian 5-Drawer Dresser Walnut | FedEx Freight | `approve_and_flag_carrier` — HANDLE WITH CARE violated, missed scan |
| CLM-003 | Priya Nair | Castleton TV Stand Silver | UPS Supply Chain | `auto_approve_replacement` — transit damage, customer-first policy |

## Running locally

```bash
cd hack-webapp-starter
echo "SUBCONSCIOUS_API_KEY=sky_..." > .env.local
pnpm install
pnpm dev
```

Open http://localhost:3000, switch to **Agent** mode, and type the demo prompt.
