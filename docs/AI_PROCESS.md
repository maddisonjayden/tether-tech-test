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

## Video walkthrough outline

1. Architecture doc + folder tour (`src/wdk`, `src/queries`, `src/store`)
2. Demo: create wallet → unlock → balances → receive QR → send with fee estimate → activity
