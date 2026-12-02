# Compare a stock token swap across routers

Prices a stock token to USDG swap across the routers and prints each route, so the execution of a swap (or of the swap leg of a short) can be compared with the best available price. Read-only: nothing is signed or sent.

- `POST /api/bot/v1/quote`: free, no key. Body: `tokenIn`, `tokenOut`, `amountIn` (smallest unit), `decimalsIn`, `decimalsOut`, `slippageBps`. The Trnch fee is already in the amounts.
- Optional `REFERENCE_USDG`: the amount your own route gives, to see the difference in basis points.

```
npm install
STOCK=0x... AMOUNT=1 npm start
```

Reference: https://trnch.fun/bot. Same tools over MCP: https://trnch.fun/api/mcp
