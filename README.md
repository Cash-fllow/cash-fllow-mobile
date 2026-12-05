# cash-fllow Mobile

[![CI](https://github.com/Cash-fllow/cash-fllow-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/Cash-fllow/cash-fllow-mobile/actions/workflows/ci.yml)

Mobile client for the cash-fllow peer-to-peer marketplace. The app is built with
Expo and React Native so iOS and Android users can browse listings, manage escrow
payments and track orders with the same guarantees as the web client.

## What is in this repository

- An Expo application shell with four-tab navigation: Browse, Orders, Wallet and
  Profile.
- Shared, runtime-validated data contracts for every backend resource the app
  consumes (auth, users, categories, products, orders, escrow, disputes and
  transactions).
- A typed API client that unwraps the backend response envelope and rejects
  malformed payloads before they reach a screen.
- A device-bound wallet vault built on `expo-secure-store`, plus a secret scanner
  that runs in CI.
- Unit tests for contracts, the API client, navigation and wallet storage.

## Requirements

- Node.js 22.13 or newer (the Expo SDK 58 toolchain requires it).
- npm 10 or newer.
- Xcode with an iOS simulator, Android Studio with an emulator, or the Expo Go
  app on a physical device.

## Local setup

```bash
git clone https://github.com/Cash-fllow/cash-fllow-mobile.git
cd cash-fllow-mobile
npm install
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL` in `.env` to the running backend, for example
`http://localhost:3000`. Then start the development server:

```bash
npm start          # interactive Expo CLI
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # browser preview (secure storage is unavailable)
```

`EXPO_PUBLIC_*` values are inlined into the client bundle. Never place secrets,
private keys or service credentials in `.env`; see [SECURITY.md](./SECURITY.md).

## Quality checks

Run the same checks CI runs before opening a pull request:

```bash
npm run typecheck     # strict TypeScript, no emit
npm run test          # Vitest unit suite
npm run check:secrets # fails on committed secrets, keys or env files
npm run check         # all of the above
```

## Project structure

```text
App.tsx                     Root component: safe area + status bar + shell
src/app/
  AppShell.tsx              Tab state and screen composition
  navigation/               Tab definitions and the bottom tab bar
  screens/                  Browse, Orders, Wallet and Profile screens
  components/               Shared cards, pills and screen containers
  demoData.ts               Typed sample listings and orders
  theme.ts                  Colors, spacing and radii
src/api/
  client.ts                 Envelope-aware, schema-validated API client
  contracts/                Zod schemas mirroring the backend API
src/security/
  walletVault.ts            Pure wallet storage logic and validation
  expoSecureStorage.ts      Keychain/Keystore adapter
scripts/check-secrets.mjs   CI secret scanner
docs/DATA_CONTRACTS.md      Endpoint and schema reference
```

## Shared data contracts

Mobile and web must agree on the shape of every payload the backend returns. The
contracts in `src/api/contracts` are the single source of truth for the mobile
app and are validated at runtime with Zod. See
[docs/DATA_CONTRACTS.md](./docs/DATA_CONTRACTS.md) for the endpoint map, envelope
format and compatibility rules.

## Security

Wallet secrets are only written to the iOS Keychain or Android Keystore through
`expo-secure-store`, are bound to the device, and are never logged or stored in
plain application state. The full policy, threat model and reviewer checklist are
in [SECURITY.md](./SECURITY.md).

## Release notes

Version history and the published roadmap live in [CHANGELOG.md](./CHANGELOG.md).

## Repositories

| Repository | Purpose |
| --- | --- |
| [cash-fllow-backend](https://github.com/Cash-fllow/cash-fllow-backend) | API and domain services |
| [cash-fllow-contract](https://github.com/Cash-fllow/cash-fllow-contract) | Soroban escrow contracts |
| [cash-fllow-frontend](https://github.com/Cash-fllow/cash-fllow-frontend) | Web client |
| [cash-fllow-mobile](https://github.com/Cash-fllow/cash-fllow-mobile) | Mobile client |

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.
Keep changes focused, run `npm run check`, and never commit secrets or generated
artifacts.

## License

MIT. See [LICENSE](./LICENSE). Maintained by gbengaeben.
