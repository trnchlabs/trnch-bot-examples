# Token page check and badge for an Elysium launchpad

Reads the on-chain facts of a token on Elysium (chain ID 99901) and prints the HTML for a badge to show on a token page.

- `GET /elysium/api/bot/v1/check`: free, no key, 20 calls per minute per IP. Facts, never a verdict: sell test, launch hook, liquidity, creator launches.
- `GET /elysium/api/badge/token/<address>.svg`: the badge, `?theme=light|dark`. Free to display with the link to the token page. Cached 5 minutes.
- `GET /elysium/embed/token/<address>`: the full card, for an iframe.

```
npm install
TOKEN=0x... LAUNCHPAD="My Launchpad" npm start
```

Reference: https://trnch.fun/elysium/bot. Same data over MCP: https://trnch.fun/elysium/api/mcp
