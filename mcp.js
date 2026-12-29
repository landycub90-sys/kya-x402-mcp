#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { createKya } from "./index.js";

const server = new McpServer({ name: "kya-x402", version: "0.1.0" });
let kya;
const run = (kind) => async ({ target }) => {
  try {
    kya ??= createKya({ privateKey: process.env.KYA_WALLET_PRIVATE_KEY, maxUsdc: Number(process.env.KYA_MAX_USDC ?? 0.05) });
    return { content: [{ type: "text", text: JSON.stringify(await kya[kind](target)) }] };
  } catch (e) { return { isError: true, content: [{ type: "text", text: e.message }] }; }
};
const inputSchema = { target: z.string().describe("0x wallet on Base or ERC-8004 agent ID") };
server.registerTool("kya_check", { description: "Paid. Trust check of a counterparty on Base before paying it: 0-100 score, pay/cap/refuse verdict and evidence.", inputSchema }, run("check"));
server.registerTool("kya_report", { description: "Paid. Same as kya_check plus a written summary of the evidence.", inputSchema }, run("report"));
await server.connect(new StdioServerTransport());
