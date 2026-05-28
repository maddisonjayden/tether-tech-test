# Security

## What we protect

- Seed phrases and private keys are managed by **WDK secure storage** (Keychain / Keystore), not stored in Zustand or AsyncStorage.
- `clearSensitiveDataOnBackground` clears in-memory secrets when the app backgrounds.
- Seed screens use `SecureScreen` wrapper (screenshot protection intent on Android).
- Clipboard copy for addresses auto-clears after 60 seconds.

## What we do not store

- Mnemonics in plain AsyncStorage
- Private keys in logs or crash reports

## Send safety

- Send flow requires fee estimation before confirmation
- Offline state blocks send (NetInfo)

## Threat model (brief)

| Threat | Mitigation |
|--------|------------|
| Device theft | Biometric unlock + lock on background |
| Clipboard sniffing | Timed clipboard clear |
| Screenshot of seed | FLAG_SECURE on seed screens |
| Malicious RPC | Failover RPC list in WDK config |

## Configuration

- All runtime config (chain id, indexer URL + key, RPC list) is loaded from `.env` via `react-native-config`.
- `src/config/env.ts` throws on missing required vars rather than falling back to in-code defaults, so misconfiguration fails loudly at startup.
- `.env` is gitignored; `.env.example` documents the required keys for onboarding.

## Known limitations

- Testnet-only configuration (Sepolia)
- Indexer API key required for transaction history
- No hardware wallet support in this build
