# Best route on Robinhood Chain

Asks for the best swap route across the routers (KyberSwap, LI.FI, Uniswap, 0x, SushiSwap, 1inch, Velora, Nordstern and more). The Trnch fee is already in the amounts. Read-only: nothing is signed or sent.

- `POST /api/bot/v1/quote`: free, no key. Body: `tokenIn`, `tokenOut`, `amountIn` (smallest unit), `decimalsIn`, `decimalsOut`, `slippageBps`.
- To get the transaction to sign, `POST /api/bot/v1/build` with the same body plus `router` (key needed).

```
npm install
TOKEN_OUT=0x... npm start
```

Reference: https://trnch.fun/bot. Same tools over MCP: https://trnch.fun/api/mcp
