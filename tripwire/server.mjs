// Tripwire: watch loop plus a one-page view.
//   node --env-file=.env server.mjs        then open http://localhost:8787
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { settle } from "./settle.mjs";
import { account, spentUsd, resetSpent, BUDGET_USD } from "./telegraph.mjs";
import { parseCover } from "./parse.mjs";
import { idOf, totals, disagreements } from "./records.mjs";
import { createPublicClient, http, parseAbi, formatEther } from "viem";
import { sepolia } from "viem/chains";

const GAUGE = process.env.GAUGE_URL ?? "http://localhost:8788";
const MEASURE = process.env.MEASURE_URL ?? "http://localhost:8789";
const USDC = "0xcc194e1a843B658526D0D5C431f670028582Ae17";
const chain = createPublicClient({ chain: sepolia, transport: http("https://ethereum-sepolia-rpc.publicnode.com") });
let bal = { at: 0, value: null };
// Wallet balances for the page, read from the chain at most every 20 seconds. null if the RPC is unreachable.
async function balances() {
  if (Date.now() - bal.at < 20_000) return bal.value;
  try {
    const [usdc, eth] = await Promise.all([
      chain.readContract({ address: USDC, abi: parseAbi(["function balanceOf(address) view returns (uint256)"]), functionName: "balanceOf", args: [account.address] }),
      chain.getBalance({ address: account.address }),
    ]);
    bal = { at: Date.now(), value: { usdc: Number(usdc) / 1e6, eth: Number(formatEther(eth)) } };
  } catch { bal = { at: Date.now() - 15_000, value: bal.value }; } // keep the last good reading, retry in 5 s
  return bal.value;
}
// The page shows the miner and the comparator too. Only these fixed routes are forwarded.
async function forward(res, url, init) {
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
    res.writeHead(r.status, { "Content-Type": "application/json" }).end(await r.text());
  } catch { json(res, 503, { error: "not_running", message: "That service is not running on this machine. Start everything with: node local.mjs" }); }
}

const PORT = Number(process.env.PORT ?? 8787);
const WATCH_MINUTES = Number(process.env.WATCH_MINUTES ?? 10); // 0 turns the watch loop off
const here = (p) => new URL(p, import.meta.url);
const readLines = (p) =>
  existsSync(here(p)) ? readFileSync(here(p), "utf8").trim().split("\n").filter(Boolean).map(JSON.parse) : [];
const covers = () =>
  readdirSync(here("./covers/")).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(here("./covers/" + f), "utf8")));

// The wallet's one-off on-chain acts, newest first — each verified on Sepolia. Per-answer payments and payouts come from the ledger files, not this list.
const ACTS = [
  { at: "2026-12-03T14:33:36Z", what: "Deposited 2.00 test USDC into the network escrow — this funds every one-cent answer", tx: "0x4b2231662680e01718cb7383e8e0af2919c94c8ccad26df94ceeb84805e50d8b" },
  { at: "2026-12-03T14:33:24Z", what: "Approved the escrow contract to take test USDC", tx: "0x53f7c4f808164a7a68971187713a9412474e425c79e3ebd6ee41a0ab29f5a91b" },
  { at: "2026-12-03T13:51:36Z", what: "Claimed Gauge's miner fees from the network (0.60 test USDC)", tx: "0xaddc7f7ad77a0fe513fb89121559b42dac121a5270269d80520a20c976409373" },
  { at: "2026-12-03T12:30:00Z", what: "Deposited 2.00 test USDC into the registration contract's ledger — wrong diamond, withdraw after the deadline", tx: "0x0eed705575dfab6ac7123aa4de57e5efe9f270549a73d7b5447abec911ea0483" },
  { at: "2026-12-03T12:29:36Z", what: "Approved the registration contract to take test USDC", tx: "0x04470bc8ad9967a4ed5b139b11126a5d1402510d5b2c87121d3e4fcc7fde6c3e" },
  { at: "2026-11-30T18:08:12Z", what: "Claimed Gauge's miner fees from the network (0.50 test USDC)", tx: "0x5d3f79e52e915a61e0e220a407ad7a10eb1906f080018925a4478002fd01d3f2" },
  { at: "2026-11-30T17:56:48Z", what: "Registered the Measure comparator WASM on-chain (module 502)", tx: "0xbb27c9e046b2ecb3a87e515d92d50c47127639c31622784c7b2e2bd28902e404" },
  { at: "2026-11-30T17:55:36Z", what: "Swapped 25 test USDC to MACHINA", tx: "0xc45308c82c9bc48b1f71c6784bd3c23a717bb098590cfece218c80347f7fb4b2" },
  { at: "2026-11-30T17:55:00Z", what: "Minted 10 test USDC", tx: "0x2b7a64c506f5cbfd60ea69f829df6facf52f489182b0b37dee21b50c884f8ba8" },
  { at: "2026-11-30T17:54:36Z", what: "Minted 10 test USDC", tx: "0x76f23651e1f8af68e7aeb938fcc786942dd6128d8088640369dc0e2a5abb0a41" },
  { at: "2026-11-30T17:54:24Z", what: "Minted 10 test USDC", tx: "0x70d1345b9f72a7531007568517760b43624e1e55245a0134399d003baaf7d377" },
  { at: "2026-11-30T10:58:12Z", what: "Sent the first cover payout: 0.05 test USDC to the burn address", tx: "0x3a55034d9f0e6a8a8a1f72c8cba9a667b975e75f27f56631e67475d78be7304b" },
  { at: "2026-11-24T12:16:48Z", what: "Deposited 0.50 test USDC into the escrow", tx: "0x3b2c6cb00bba9245f7c38790414f64583f94b34d129d40a6a3e50fd0436ad8dc" },
  { at: "2026-11-24T12:16:36Z", what: "Approved the escrow contract to take test USDC", tx: "0xe8a5fa72323b417173203cc476504c335fb4d46d2a71409f96f35da1385667f2" },
  { at: "2026-11-16T15:24:36Z", what: "Registered Gauge on-chain — registration 5291, the live one", tx: "0xa3002e28ec7d058471c4970df84a8f98f949273b56f7dbecbc8606923ffba907" },
  { at: "2026-11-11T18:17:36Z", what: "Registered Gauge on-chain — first registration, superseded", tx: "0x0c3fba74c1f5fafc67623df706da65661630886191067d2b1844ea7f58f7b16b" },
];

let halted = null; // set when the agent stops itself, e.g. budget exhausted
// The budget is per day, so a public demo that hits its cap comes back by itself.
setInterval(() => { resetSpent(); halted = null; }, 86_400_000).unref();

// "$BTC_TIP" in a cover's params means "the newest Bitcoin block at the time of the check".
async function resolveParams(params) {
  const out = { ...params };
  for (const [k, v] of Object.entries(out))
    if (v === "$BTC_TIP") out[k] = Number(await (await fetch("https://blockstream.info/api/blocks/tip/height")).text());
  return out;
}

function validate(c) {
  const t = c?.trigger;
  if (typeof c?.intent !== "string" || !/^[A-Z0-9_]{3,80}$/.test(c.intent)) return "intent must be an intent name";
  if (!c.params || typeof c.params !== "object") return "params must be an object";
  if (!t || typeof t.field !== "string") return "trigger.field is required";
  if (t.op !== "<" && t.op !== ">") return 'trigger.op must be "<" or ">"';
  if (!Number.isFinite(t.threshold)) return "trigger.threshold must be a number";
  if (t.abs_tolerance != null ? !(t.abs_tolerance >= 0) : !(t.tolerance >= 0 && t.tolerance <= 1)) return "set trigger.tolerance (0 to 1) or trigger.abs_tolerance (0 or more)";
  if (!Array.isArray(c.corroborators) || !c.corroborators.length || c.corroborators.length > 5) return "corroborators must list 1 to 5 miner ids";
  if (![c.primary ?? 0, ...c.corroborators].every((id) => /^\d+$/.test(String(id)))) return "miner ids must be numbers";
  if (c.payout != null && !(/^0x[0-9a-fA-F]{40}$/.test(c.payout.to) && c.payout.usd > 0 && c.payout.usd <= 1)) return "payout needs an address in 'to' and 'usd' above 0, at most 1";
  return null;
}

// A payout is honoured only for a cover exactly as it is on file. A pasted or edited cover settles, but moves no money:
// otherwise anyone could post a cover that pays the wallet's balance to themselves.
function onFile(cover) {
  const { by, ...posted } = cover;
  if (!covers().some((c) => JSON.stringify(c) === JSON.stringify(posted))) delete posted.payout;
  return posted;
}

async function run(cover, on) {
  if (halted) throw new Error(halted);
  try {
    return await settle({ ...cover, name: String(cover.name ?? "unnamed cover").slice(0, 200), params: await resolveParams(cover.params) }, on);
  } catch (e) {
    if (/budget exhausted/.test(e.message)) halted = e.message;
    throw e;
  }
}

// The autonomous part: check every open cover on a timer, with no human in the loop.
async function watch() {
  const paid = new Set(readLines("./decisions.jsonl").filter((d) => d.decision === "PAY").map((d) => d.cover));
  for (const cover of covers()) {
    if (!cover.watch || paid.has(cover.name) || halted) continue;
    try {
      const d = await run({ ...cover, by: "schedule" });
      console.log(new Date().toISOString(), d.decision, cover.name, `$${d.cost_usd}`);
    } catch (e) {
      console.error("watch:", e.message);
    }
  }
}
if (WATCH_MINUTES > 0) { setInterval(watch, WATCH_MINUTES * 60_000); watch(); }

const json = (res, code, body) => res.writeHead(code, { "Content-Type": "application/json" }).end(JSON.stringify(body));

createServer(async (req, res) => {
  try {
    const u = new URL(req.url, "http://x"); // pathname-based so query strings (?noguide) never 404 the pages
    if (req.method === "GET" && u.pathname === "/")
      return res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(readFileSync(here("./index.html")));
    if (req.method === "GET" && (u.pathname === "/landing" || u.pathname === "/home")) // the project showcase page
      return res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(readFileSync(here("./landing.html")));
    if (req.method === "GET" && u.pathname === "/wallet") // every transaction the agent wallet ever sent, linked
      return res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(readFileSync(here("./wallet.html")));
    if (req.method === "GET" && req.url === "/api/state") {
      const all = readLines("./decisions.jsonl");
      return json(res, 200, {
        wallet: account.address, network: "Ethereum Sepolia testnet",
        balances: await balances(), usdc_contract: USDC,
        spent_usd: spentUsd(), budget_usd: BUDGET_USD, halted, watch_minutes: WATCH_MINUTES,
        payouts_on: process.env.PAYOUTS === "on",
        covers: covers(), totals: totals(all), disagreements: disagreements(all),
        decisions: all.slice(-50).reverse().map((d) => ({ ...d, id: idOf(d) })),
      });
    }
    if (req.method === "GET" && req.url === "/api/wallet") { // the wallet's whole on-chain history for the wallet page
      const seen = new Set(), payments = [];
      for (const r of readLines("./ledger.jsonl")) { // x402-rail answers each settled with their own on-chain payment
        const t = r.receipt?.tx_hash;
        if (!t || seen.has(t)) continue;
        seen.add(t);
        payments.push({ at: r.at, miner: r.body?.miner_name ?? (r.body?.miner_id != null ? "miner " + r.body.miner_id : null), amount_usd: (Number(r.receipt.amount_uusdc) || 0) / 1e6, tx_hash: t });
      }
      const payouts = [];
      for (const d of readLines("./decisions.jsonl")) { // cover payouts are plain transfers
        const t = d.payout?.tx_hash;
        if (!t || seen.has(t)) continue;
        seen.add(t);
        payouts.push({ at: d.at, cover: d.cover, to: d.payout.to, usd: d.payout.usd, tx_hash: t });
      }
      return json(res, 200, { wallet: account.address, acts: ACTS, payments, payouts });
    }
    if (req.method === "GET" && req.url.startsWith("/api/decision/")) { // the permanent link of one decision
      const d = readLines("./decisions.jsonl").find((d) => idOf(d) === req.url.slice(14));
      return d ? json(res, 200, { ...d, id: idOf(d) }) : json(res, 404, { error: "no decision with that id" });
    }
    if (req.method === "GET" && ["/api/gauge/hashprice", "/api/gauge/port-congestion", "/api/gauge/temperature", "/api/gauge/crypto-price", "/api/gauge/fx"].includes(u.pathname))
      return forward(res, GAUGE + u.pathname.slice(10) + u.search);
    if (req.method === "GET" && req.url === "/api/benchmark")
      return res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(readFileSync(here("../measure/benchmark.md")));
    if (req.method === "POST" && req.url === "/api/measure") {
      let body = "";
      for await (const chunk of req) { body += chunk; if (body.length > 10_000) return json(res, 413, { error: "too large" }); }
      return forward(res, MEASURE + "/runnable", { method: "POST", body });
    }
    if (req.method === "POST" && (req.url === "/api/settle" || req.url === "/api/parse")) {
      let body = "";
      for await (const chunk of req) { body += chunk; if (body.length > 10_000) return json(res, 413, { error: "too large" }); }
      if (req.url === "/api/parse") { // free: reads cover wording into a cover, buys nothing
        const parsed = parseCover(body);
        return json(res, parsed.error ? 400 : 200, parsed);
      }
      let cover;
      try { cover = JSON.parse(body); } catch { return json(res, 400, { error: "body is not JSON" }); }
      const problem = validate(cover);
      if (problem) return json(res, 400, { error: problem });
      // One JSON object per line: each stage as it happens, then {stage:"done", record} or {stage:"error"}.
      res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache" });
      const send = (e) => res.write(JSON.stringify(e) + "\n");
      try { const record = await run(onFile(cover), send); send({ stage: "done", record: { ...record, id: idOf(record) } }); } catch (e) { send({ stage: "error", error: e.message }); }
      return res.end();
    }
    json(res, 404, { error: "not found" });
  } catch (e) {
    json(res, /budget exhausted/.test(e.message) ? 429 : 500, { error: e.message });
  }
}).listen(PORT, () => console.log(`Tripwire on http://localhost:${PORT}, wallet ${account.address}, watch every ${WATCH_MINUTES} min`));
