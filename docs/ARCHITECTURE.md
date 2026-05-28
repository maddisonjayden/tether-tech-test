# Architecture

## Overview

The app uses **WDK React Native Core** as the wallet engine (worklet + hooks) and a thin UI layer for onboarding, send/receive, and activity.

```mermaid
flowchart TD
  UI[React Native UI] --> Zustand[Zustand stores]
  UI --> Query[TanStack Query]
  UI --> WDK[WdkAppProvider / hooks]
  WDK --> Worklet[Bare worklet bundle]
  Query --> Indexer[WDK Indexer REST API]
  Worklet --> RPC[Sepolia RPC failover]
```

## State split

| Layer | Tool | Responsibility |
|-------|------|----------------|
| Session / prefs | Zustand + AsyncStorage | Theme, pending txs metadata |
| Wallet secrets | WDK secure storage | Seed, keys (never in Zustand) |
| Balances / send | WDK hooks | `useBalance`, `useAccount` |
| Tx history | TanStack Query | Indexer API pagination |

## Key files

- `src/app/AppProviders.tsx` — `WdkAppProvider`, theme, error boundary
- `src/app/AppNavigation.tsx` — routes from `useWdkApp` state
- `src/config/env.ts` — strict env loader (throws on missing vars, no in-code fallbacks)
- `src/wdk/config.ts` — Sepolia network + failover RPC URLs
- `src/indexer/client.ts` — typed Indexer client with Zod parsing
- `.env.example` — committed template of required env vars
- `.wdk/wdk-worklet.bundle.js` — generated Bare worklet bundle

## Navigation flow

1. `NO_WALLET` → onboarding (create / import)
2. `LOCKED` → biometric unlock
3. `READY` → main tabs (Home, Activity, Settings) + stack modals (Send, Receive, Scan)
