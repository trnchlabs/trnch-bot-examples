# Buy rule for an agent policy

A function that answers allow or deny for a buy, from the trnch check of the token. Use it as a rule in an agent firewall or spending policy, in front of the signer.

- `GET /check`: free, no key. Deny on `kept_out`, rugged, dumped or any category. `unknown` means not seen by Trnch, not a pass, so it is denied too. If the check cannot be reached, the rule fails closed.
- Nothing is signed or sent.

```
npm install
TOKEN=0x... npm start
```

```ts
import { allowBuy } from "./policy-rule.ts";
const { allow, reason } = await allowBuy(tokenAddress);
```

Reference: https://trnch.fun/bot. Same check over MCP: https://trnch.fun/api/mcp
