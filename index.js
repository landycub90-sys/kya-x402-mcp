import { x402Client, wrapFetchWithPayment } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const BASE = "https://api.kyax402.com", PAY_TO = "0x5624f6d0279313b093eb43d98ea4abade3aa3679", USDC = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";

/** maxUsdc is a hard cap per call. Payments to any other recipient, token or network are refused before signing. */
export function createKya({ privateKey, maxUsdc = 0.05, fetch: f = globalThis.fetch } = {}) {
  if (!/^0x[0-9a-fA-F]{64}$/.test(privateKey ?? "")) throw new Error("privateKey is required: use a dedicated wallet with a small USDC balance on Base");
  const cap = BigInt(Math.round(maxUsdc * 1e6)), account = privateKeyToAccount(privateKey), client = new x402Client();
  client.register("eip155:8453", new ExactEvmScheme(account));
  client.registerPolicy((_v, reqs) => reqs.filter((r) => r.scheme === "exact" && r.network === "eip155:8453" && r.payTo.toLowerCase() === PAY_TO && r.asset.toLowerCase() === USDC && BigInt(r.amount) <= cap));
  const paid = wrapFetchWithPayment(f, client);
  const get = async (kind, target) => {
    const res = await paid(`${BASE}/v1/${kind}/${encodeURIComponent(target)}?buyer=${account.address}&ref=npm`);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`KYA ${res.status}: ${body.error ?? "request failed"}`);
    return body;
  };
  return { check: (target) => get("check", target), report: (target) => get("report", target) };
}
