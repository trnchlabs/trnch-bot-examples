# Best route on Elysium

Asks for the best swap route across Uniswap, KyberSwap, LI.FI, Nordstern and 0x. The Trnch fee is already in the amounts. Read-only: nothing is signed or sent.

- `POST /elysium/api/bot/v1/quote`: free, no key. Body: `tokenIn`, `tokenOut`, `amountIn` (smallest unit), `decimalsIn`, `decimalsOut`, `slippageBps`. HYPE is the zero address.
- To get the transaction to sign, `POST /elysium/api/bot/v1/build` with the same body plus `router` (key needed).

```
npm install
TOKEN_OUT=0x... npm start
```

Reference: https://trnch.fun/elysium/bot. Same tools over MCP: https://trnch.fun/elysium/api/mcp
