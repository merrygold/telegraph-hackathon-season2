# Benchmark: MINING_HASHPRICE_VERIFY_GENERAL

Truth: the Gauge reference endpoint (two chain indexers that must agree). Comparator: `tripwire_measure.wasm`, RelTol, tolerance 50 bps (assumed).
Miner answers are real paid requests on Ethereum Sepolia testnet, taken from Tripwire's ledger. Generated 2026-11-30T11:01:52.045Z.

## Baseline: the network's own routing

The family has no champion comparator, so the live ranking comes from a generic fallback scorer. These are the 15 requests where we let the network choose the miner. Our measurement scores 9 of them 0.

| When (UTC) | Block | Miner the network chose | Its answer | Truth | Score here (bps) |
|---|---|---|---|---|---|
| 2026-11-10 20:16 | 975340 | 302 | 46871 | 42706.575305 | 0 |
| 2026-11-10 20:18 | 975340 | 302 | 46871 | 42706.575305 | 0 |
| 2026-11-10 20:18 | 975340 | 302 | 46870 | 42706.575305 | 0 |
| 2026-11-10 22:48 | 974000 | 67010 | no number | 42650.912185 | 0 |
| 2026-11-10 22:49 | 972500 | 9002 | 44772 | 44771.709813 | 10000 |
| 2026-11-10 22:50 | 970000 | 9002 | 47433 | 47433.367562 | 10000 |
| 2026-11-11 11:41 | 975340 | 9002 | 42707 | 42706.575305 | 10000 |
| 2026-11-11 17:08 | 975340 | 9002 | 42707 | 42706.575305 | 10000 |
| 2026-11-16 15:39 | 975340 | 20260828 | 55046.699791 | 42706.575305 | 0 |
| 2026-11-11 17:11 | 975340 | 9002 | 42707 | 42706.575305 | 10000 |
| 2026-11-11 18:32 | 975340 | 9002 | 42707 | 42706.575305 | 10000 |
| 2026-11-10 20:16 | 975340 | 302 | 46871 | 42706.575305 | 0 |
| 2026-11-10 20:18 | 975340 | 302 | 46871 | 42706.575305 | 0 |
| 2026-11-10 20:18 | 975340 | 302 | 46870 | 42706.575305 | 0 |
| 2026-11-16 16:04 | 975340 | 20260828 | 55046.699791 | 42706.575305 | 0 |

## Mean score per miner

| Miner | Answers | Mean score (bps) |
|---|---|---|
| Bitcoin Block Hashprice (71083) | 7 | 10000 |
| Bitcoin Coinbase-Proven Hashprice (74183) | 1 | 10000 |
| MetricWire Mining Hashprice Verify (1900999013) | 1 | 10000 |
| TxLens (9002) | 12 | 9167 |
| Mempool Pools 1m (67010) | 1 | 0 |
| Blockchain.info Ticker (67007) | 1 | 0 |
| ChainSight (302) | 1 | 0 |
| PREFLIGHT Infrastructure Signals (20260828) | 1 | 0 |

## Every answer

| Block | Miner | Miner value | Truth | Off by | Score (bps) | Receipt |
|---|---|---|---|---|---|---|
| 970000 | Bitcoin Block Hashprice (71083) | 47433.367562 | 47433.367562 | 0.0000% | 10000 | `0xbe548a8e169fb03eΓÇª` |
| 970000 | TxLens (9002) | 47433 | 47433.367562 | -0.0008% | 10000 | `0x3edfb2698c322cddΓÇª` |
| 972500 | Bitcoin Block Hashprice (71083) | 44771.709813 | 44771.709813 | 0.0000% | 10000 | `0x96bad6d68d762ceeΓÇª` |
| 972500 | TxLens (9002) | 44772 | 44771.709813 | 0.0006% | 10000 | `0x23ce3b30ccb8b2f1ΓÇª` |
| 974000 | Bitcoin Block Hashprice (71083) | 42650.912185 | 42650.912185 | 0.0000% | 10000 | `0x88536d821d403789ΓÇª` |
| 974000 | Mempool Pools 1m (67010) | no number | 42650.912185 | n/a | 0 | `0xb337aeeefaf6ffffΓÇª` |
| 974000 | TxLens (9002) | 42651 | 42650.912185 | 0.0002% | 10000 | `0xd1c24692d2385597ΓÇª` |
| 975000 | Bitcoin Block Hashprice (71083) | 42835.64686 | 42835.64686 | 0.0000% | 10000 | `0x878e4175bfc9bbf8ΓÇª` |
| 975000 | TxLens (9002) | 42836 | 42835.64686 | 0.0008% | 10000 | `0x7aed6eb0d462d576ΓÇª` |
| 975340 | Bitcoin Block Hashprice (71083) | 42706.575305 | 42706.575305 | 0.0000% | 10000 | `0xdb69ddbd7c80276eΓÇª` |
| 975340 | Bitcoin Coinbase-Proven Hashprice (74183) | 42706.575305 | 42706.575305 | 0.0000% | 10000 | `0x96264c61e00dcf1eΓÇª` |
| 975340 | Blockchain.info Ticker (67007) | no number | 42706.575305 | n/a | 0 | `0xb0b15873251382b0ΓÇª` |
| 975340 | ChainSight (302) | 46870 | 42706.575305 | 9.7489% | 0 | `0xe15b584b224d9db1ΓÇª` |
| 975340 | MetricWire Mining Hashprice Verify (1900999013) | 42706.575305 | 42706.575305 | 0.0000% | 10000 | `0x594cb904da2e4dbfΓÇª` |
| 975340 | PREFLIGHT Infrastructure Signals (20260828) | 55046.699791 | 42706.575305 | 28.8951% | 0 | `0x7d59f8d264f66f7eΓÇª` |
| 975340 | TxLens (9002) | 42707 | 42706.575305 | 0.0010% | 10000 | `0xc9ac0fe442269450ΓÇª` |
| 975343 | TxLens (9002) | 42425 | 42424.954457 | 0.0001% | 10000 | `0xb9484384f8874b1eΓÇª` |
| 975436 | TxLens (9002) | 42907 | 42906.836792 | 0.0004% | 10000 | `0x6c931fa0421fccc2ΓÇª` |
| 975453 | Bitcoin Block Hashprice (71083) | 43100.063664 | 43100.063664 | 0.0000% | 10000 | `0x4b6eb2e0aaeda6e3ΓÇª` |
| 975453 | TxLens (9002) | 43100 | 43100.063664 | -0.0001% | 10000 | `0xad01fc7c8f6855fcΓÇª` |
| 975455 | TxLens (9002) | 43086 | 43085.790099 | 0.0005% | 10000 | `0xe772ffc925bd381fΓÇª` |
| 975458 | TxLens (9002) | no number | 42948.470543 | n/a | 0 | `0x99ab3dbd659d4a87ΓÇª` |
| 975460 | TxLens (9002) | 42697 | 42697.462113 | -0.0011% | 10000 | `0x62ac89e40cada7acΓÇª` |
| 975463 | TxLens (9002) | 42975 | 42975.492842 | -0.0011% | 10000 | `0x6fb2ad9c860b5211ΓÇª` |
| 976146 | Bitcoin Block Hashprice (71083) | 46760.040832 | 46760.040832 | 0.0000% | 10000 | `0x5bc106bc115d1e6eΓÇª` |
