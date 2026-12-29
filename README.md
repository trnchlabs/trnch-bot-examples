# trnch-bot-examples

[![Trnch on HEY Research Lab](https://heyresearch.xyz/api/badge/trnch)](https://heyresearch.xyz/project/trnch?utm_source=badge&utm_medium=readme)

Minimal Node.js examples for the TRNCH bot API.

TRNCH is the trading terminal for Robinhood Chain (chain ID 4663).

- **Heat**: every new pool on Robinhood Chain gets a live momentum score, screened by Trnch.
- **Trade**: every swap is quoted across nine routers (KyberSwap, LI.FI, Uniswap, 0x, SushiSwap, 1inch, Velora, Nordstern, FlowRouter), and the best route wins. It is non-custodial: users sign in their own wallet.
- **Free open bot API**: free rug check, wallet scan and quotes without a key; with a key, the live Heat feed, buy/sell at the best route in one call, and wallet alerts. Your keys stay with your bot.

## What the API does

Base URL: `https://trnch.fun/api/bot/v1`

Calls marked "key" need your API key in this header (check, scan, top, stats and quote need none):

```
Authorization: Bearer trnch_bot_YOUR_KEY
```

| Method and path | Key | What it does |
| --- | --- | --- |
| `GET /check?token=0x...` | no | Rug and honeypot check of a token: `status`, `category`, `rugged`, `dumped`, `copyOf`. `unknown` means not seen by Trnch, not a pass. |
| `GET /scan?wallet=0x...` | no | Checks every ERC-20 a wallet holds, flagged tokens first, with `canSell` and a sell hint. |
| `GET /top`, `GET /stats` | no | Best new tokens of the last 24 hours, and live public numbers. |
| `POST /quote` | no | Best route across nine routers. Body: `tokenIn`, `tokenOut`, `amountIn` (smallest unit), optional `decimalsIn`, `decimalsOut`, `slippage` (a fraction, `0.01` is 1%). Net of the Trnch fee (`feeBps`). |
| `GET /heat[?since=<epoch ms or ISO date>]` | key | The live Heat race. With `since`, only tokens that entered Heat after it; pass the `nextSince` of each response to your next call. |
| `POST /buy` | key | One call to buy. Body: `token` plus `amountUsd` (paid in USDG) or `amountIn` (+ optional `tokenIn`); optional `slippageBps`. Returns `{ router, feeBps, quote, approval, tx, chainId, from }`. |
| `POST /sell` | key | One call to sell for USDG. Body: `token` plus `percent` or `amount`; optional `slippageBps`. Same response as `/buy`. |
| `POST /build` | key | A transaction ready to sign for the quote body plus a `router` (from `/quote`). |
| `POST /confirm` | key | Tell us the hash of the transaction your bot sent: `{ "txHash": "0x..." }`. |
| `POST /alerts`, `GET /alerts`, `DELETE /alerts?id=` | key | A signed webhook when a token a wallet holds is newly flagged. Body: `wallet`, `webhookUrl`. |

Swap fee: 0.25% standard, 0.10% between major assets, 0.05% between a Stock Token and a major asset, 0.50% for tokens under 24 h old or with no known launch time. A token Trnch keeps out is refused on `/buy` (409); selling one is allowed. Earn (lend and borrow USDG on Morpho) is available through the MCP server: https://github.com/trnchlabs/trnch-mcp

Heat webhook: give an https URL to a key in your profile (API section). When a token enters Heat we send a JSON `POST` with an `X-TRNCH-Signature: t=<unix seconds>,v1=<hex>` header, where `v1` is the HMAC-SHA256 of `<t>.<raw body>` with your `whsec_...` secret. Answer 2xx within 3 seconds. The URL must be https on port 443 with a public domain name (no IP address), so to receive webhooks locally you need a public https endpoint in front of the example (a reverse proxy or tunnel of your choice).

See https://trnch.fun/bot for the full reference and limits.

## Get started in 2 minutes

1. Get a key: connect your wallet on [trnch.fun](https://trnch.fun), open your profile and create a key in the API section, or sign a message with your wallet through `GET` then `POST /register`. It is shown once: copy it then.
2. `cp .env.example .env` and set `TRNCH_BOT_KEY`.
3. Run an example (Node.js 18+, no dependencies; `--env-file` needs Node 20.6+):

```
node --env-file=.env examples/heat-feed.mjs
TOKEN_OUT=0xTOKEN_ADDRESS node --env-file=.env examples/best-route-quote.mjs
node --env-file=.env examples/heat-webhook.mjs
```

| Example | What it does |
| --- | --- |
| `examples/heat-feed.mjs` | Polls `/heat` with `since`/`nextSince` and prints tokens as they enter Heat. |
| `examples/heat-webhook.mjs` | Tiny `node:http` server that verifies `X-TRNCH-Signature` and prints `heat.entry` events. Needs `TRNCH_WEBHOOK_SECRET`. |
| `examples/best-route-quote.mjs` | Asks `/quote` for the best route and prints the answer. Does not sign or send anything. |
| `examples/top-volume.mjs` | Prints the 24-hour top volume ranking of Robinhood Chain from `/api/bot/v1/top-volume` (stablecoins and Stock Tokens left out), with the `cta` line of each token. No key. `LIMIT=10 node examples/top-volume.mjs` |
| `examples/buy-errors.mjs` | Builds a buy on `/buy`. When the call is refused it prints `error` and `fix`, corrects the call once and retries, never above `MAX_USD`. Returns an unsigned transaction, signs nothing. `TOKEN=0x... AMOUNT_USD=0.5 node --env-file=.env examples/buy-errors.mjs` |
| `examples/elysium-check.mjs` | Prints the sell test of an Elysium token pool by pool, and the pool that decides the result (the worst of those tested). No key, no package. `TOKEN=0x... node examples/elysium-check.mjs` |
| `examples/check-list.mjs` | Checks 1 to 20 tokens in one call to `/check/batch` and prints the summary of each, with the buy link when the token passed the buy screen. No key, no package. `node examples/check-list.mjs 0xTOKEN_A 0xTOKEN_B` |
| `examples/registry-check.mjs` | Reads `categoryOf(token)` on the on-chain exclusion registry ([0x4eB7...229D](https://robinhoodchain.blockscout.com/address/0x4eB7399C64780c1026bBEA809FA3f59FCEc6229D)) with one `eth_call`. No key, no package. `TOKEN=0x... node examples/registry-check.mjs` |

## Check a token on chain, no API

Every token trnch keeps out of the Heat is recorded since Nov 27, 2026 in `TrnchExclusionRegistry` on Robinhood Chain, with a public category: `categoryOf(token)` returns 0 (not flagged) or 1-9 (scam contract, linked to a past rug, heavy sell tax, cannot sell, coordinated launch, copycat, liquidity pulled, dumped, other risk). Warn before a buy rather than blocking, so holders can still sell. See `examples/registry-check.mjs` and https://trnch.fun/registry.

## Safety

- Never paste a private key into any example, and never commit your `.env`.
- These examples never need a private key: they only read data or ask for a quote.
- `/buy`, `/sell` and `/build` return an unsigned transaction. If you add that step, your bot signs locally with its own key, and that key stays in the bot's environment. TRNCH never holds your funds and never sees your keys.
- Use a dedicated wallet with a small balance. Nothing here is financial advice.

## Links

- Site: https://trnch.fun
- Bot API: https://trnch.fun/bot
- Agents: https://trnch.fun/agents
- Docs: https://docs.trnch.fun
- Contracts: https://github.com/trnchlabs/trnch-contracts
- MCP server: https://github.com/trnchlabs/trnch-mcp
- OpenAPI: https://trnch.fun/openapi.json
- X: [@trnchfun](https://x.com/trnchfun)
- Telegram: https://t.me/trnchfun
- Alerts: https://t.me/trnchalerts
- Telegram bot: @TrnchBot

MIT licensed.
