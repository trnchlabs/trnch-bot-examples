# Guarded buy for an agent

Before each buy, the agent checks the token with Trnch, refuses it if it is kept out, then asks for the best route across the routers and gets back the transaction to sign with its own wallet.

- `GET /check`: free, no key. Refuses `kept_out`, rugged, dumped or categorized tokens.
- `POST /quote`: free, no key. Best router, fee included.
- `POST /build`: needs a key (the key works for its own wallet only). Returns `approval` (or `null`) and `tx`. Nothing is signed or sent by this script.

```
npm install
TOKEN=0x... npm start                          # check + quote, read-only
TRNCH_BOT_KEY=trnch_bot_... TOKEN=0x... npm start   # also prints the tx to sign
```

Optional: `AMOUNT_IN` (USDG, 6 decimals, default `5000000`), `DECIMALS_OUT` (default `18`).

Get a key by signing a message with the agent wallet: https://trnch.fun/bot. Same tools over MCP: https://trnch.fun/api/mcp
