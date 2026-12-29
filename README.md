# kya-x402-mcp

Check who you are about to pay. JS client and MCP server for [KYA](https://api.kyax402.com): a 0-100 score, a `pay`, `cap` or `refuse` verdict and the evidence behind it, for any wallet or ERC-8004 agent on Base.

Each call is paid in USDC over x402 from your own wallet. Current prices: https://api.kyax402.com/

## MCP

```json
{ "mcpServers": { "kya": { "command": "npx", "args": ["-y", "github:landycub90-sys/kya-x402-mcp"], "env": { "KYA_WALLET_PRIVATE_KEY": "0x..." } } } }
```

Tools: `kya_check` and `kya_report`. `KYA_MAX_USDC` caps each call (default 0.05).

## JavaScript

```bash
npm install github:landycub90-sys/kya-x402-mcp
```

```js
import { createKya } from "kya-x402-mcp";
const kya = createKya({ privateKey: process.env.KYA_WALLET_PRIVATE_KEY });
const { score, verdict } = await kya.check("0x...");
```

Use a dedicated wallet with a small balance. The key stays on your machine and only signs payments to KYA, in USDC on Base, up to the cap.
The result is an automated signal from public data, not a guarantee. This package is generated and published automatically by the KYA service.
