# AI Process

## Tools used

- **Cursor** (Claude) — scaffolding, WDK integration, screen implementation, docs
- **WDK docs** (`docs.wdk.tether.io` / `llms-full.txt`) — API reference for hooks, Indexer, worklet bundler

## Approach

1. Broke requirements into onboarding → unlock → core wallet → send/receive → activity → polish.
2. Chose **bare React Native** + `@tetherto/wdk-react-native-core` per test appendix.
3. Used **Zustand** for local prefs/pending txs and **TanStack Query** for Indexer history.
4. Generated a custom worklet bundle with `@tetherto/wdk-worklet-bundler` (EVM-only for 48h scope).

## Implementation order

1. RN project init
2. WDK worklet bundle + provider
3. Navigation + Zustand stores
4. Onboarding / unlock
5. Home balances, receive, send, activity
6. CI, tests, documentation

## WDK feedback

- `wdk-react-native-core` hooks map cleanly to wallet lifecycle (`useWdkApp`, `useWalletManager`, `useAccount`).
- Worklet bundler needs correct `targets` array format and optional deps like `bufferutil`.
- Indexer API is straightforward; testnet token naming may differ from mainnet docs.

## Challenges

1. **Worklet bundle path** — bundler output vs `.wdk/index.js` import; resolved by copying bundle into `.wdk/` and requiring from `src/wdk/bundle.ts`.
2. **TypeScript + WDK** — needed `@types/node` for Buffer in WDK transitive sources.
3. **Received transactions from the Indexer** — see below.

### Received transactions

The WDK Indexer is the source of truth for transaction history, and two
surprises came up integrating it:

1. **Field naming.** The API returns `transactionHash`, while earlier
   snippets / older examples reference `hash`. The Zod schema in
   `src/schemas/forms.ts` now accepts both, and the normaliser in
   `src/indexer/client.ts` reads whichever is present so the UI sees a
   single `hash` field.
2. **No reliable `direction` field on incoming transfers.** The
   `/api/v1/{chain}/{token}/{address}/token-transfers` response doesn't
   consistently tag transfers as `in` / `out`, so received transactions
   either disappeared or got rendered as outgoing. Direction has to be
   inferred client-side by comparing `to` against the wallet address.

**Attempted fix:** I built a parallel `eth_getLogs` scan against the USDT
Sepolia contract (Transfer topic, both `from` and `to` filters) and
merged the results into the activity list. It worked, but it pulled a
lot of low-level work into the front-end — ABI topic encoding, BigInt
decimal math, RPC failover, log dedup — for what is really an
**API-shape problem**.

**Decision:** the on-chain workaround has been removed. The proper fix
belongs on the Indexer side: a stable `direction` field and consistent
hash naming so clients don't have to guess. Inferring direction from
addresses is good enough for a demo, but it shouldn't be the
front-end's job in a production wallet.

## Video walkthrough outline

1. Architecture doc + folder tour (`src/wdk`, `src/queries`, `src/store`)
2. Demo: create wallet → unlock → balances → receive QR → send with fee estimate → activity
