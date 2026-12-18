# List new Stock Tokens

Prints the Stock Tokens on Robinhood Chain (chain ID 4663) that joined the official Robinhood list in the last 7 days, newest first: symbol, company, address and listing time. Read-only: nothing is signed or sent.

- `GET https://trnch.fun/api/stock-tokens?newDays=7`: free, no key, in the OpenAPI spec. `newDays` (integer 1 to 30) keeps only tokens listed within that many days, filtered on the server. Returns `{ tokens: [{ address, symbol, company, decimals, firstSeenAt }] }`. `firstSeenAt` is the ISO time Trnch first saw the token in the official list; with `newDays`, a token with no `firstSeenAt` is left out.
- Optional `DAYS`: the window in days, 1 to 30 (default 7).

```
npm install
npm start
DAYS=30 npm start
```

To be called instead of polling, subscribe a webhook to `stock.listed` with `POST /api/bot/v1/events` (key needed).

Reference: https://trnch.fun/bot. Same data over MCP: https://trnch.fun/api/mcp
