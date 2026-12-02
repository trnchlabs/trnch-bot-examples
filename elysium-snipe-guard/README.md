# Check before the buy, for a trading bot on Elysium

The bot reads the on-chain facts of a token, skips it unless the sell test sold within your own loss limit, then asks for the best route across five routers and gets the transaction to sign with its own wallet.

- `GET /elysium/api/bot/v1/check`: free, no key. Facts, never a verdict, so the limit is yours (`MAX_SELL_LOSS_PCT`, default 5).
- `POST /elysium/api/bot/v1/quote`: free, no key. Best router, fee included.
- `POST /elysium/api/bot/v1/build`: needs a key, valid for its own wallet only. Nothing is signed or sent by this script.

```
npm install
TOKEN=0x... npm start
TRNCH_BOT_KEY=trnch_bot_... TOKEN=0x... npm start   # also prints the tx to sign
```

Reference: https://trnch.fun/elysium/bot. Same tools over MCP: https://trnch.fun/elysium/api/mcp
