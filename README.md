# Tether Wallet (Tech Test)

A Sepolia EVM wallet built with React Native and [Tether WDK](https://docs.wallet.tether.io/).

## Features

- Biometric unlock (via WDK secure storage)
- Create wallet / import seed phrase
- Multiple wallets with switching
- ETH + USDT balances (Sepolia)
- Receive QR + copy address
- Scan QR / paste address to send
- Fee estimation before send
- Transaction history via WDK Indexer API
- Pending transaction tracking after send
- Offline banner + cached balance states
- Dark-themed UI using WDK React Native UI Kit components

## Prerequisites

- Node.js 22+
- Android SDK API 29+
- [WDK Indexer API key](https://wdk-api.tether.io/register)

## Setup

```bash
npm install
cp .env.example .env
# Add your WDK_INDEXER_API_KEY to .env
```

Regenerate the worklet bundle after changing networks:

```bash
npx wdk-worklet-bundler generate
```

## Run

```bash
npm start
npm run android
```

## Build release APK

```bash
cd android
./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../release/app-release.apk
```

## Testnet faucet

Fund your Sepolia wallet via a public faucet, then send test USDT using the Pimlico or Candide faucets listed in the WDK docs.

## Project structure

- `src/app` — navigation and providers
- `src/wdk` — WDK config, assets, worklet bundle import
- `src/store` — Zustand (settings, pending txs)
- `src/queries` — TanStack Query (indexer transactions)
- `src/screens` — UI screens
- `.wdk` — generated worklet bundle

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/SECURITY.md](docs/SECURITY.md)
- [docs/AI_PROCESS.md](docs/AI_PROCESS.md)
