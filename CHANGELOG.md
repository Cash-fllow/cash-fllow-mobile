# Changelog

All notable changes to the cash-fllow mobile client are documented here. The
format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the
project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-05

First release note. This version publishes the mobile roadmap and the foundation
the next milestones build on.

### Added

- Expo + React Native + TypeScript application shell with a four-tab navigation
  model: Browse, Orders, Wallet and Profile.
- Runtime-validated data contracts for auth, users, categories, products, orders,
  escrow, disputes and transactions, aligned with the backend API.
- Typed API client that unwraps the backend envelope, validates payloads and
  normalises errors into `ApiError`.
- Device-bound wallet vault built on `expo-secure-store`, with validation that
  refuses raw Stellar secret seeds and corrupted payloads.
- Secret scanner (`npm run check:secrets`) and a CI job that runs type checking,
  the unit suite and the scan on every push and pull request.
- Documentation for local setup, shared data contracts and the security and
  wallet-storage policy.

### Roadmap

- **0.2.0** - Wallet connection, account management and on-device signing.
- **0.3.0** - Listing creation and marketplace browsing backed by live API data.
- **0.4.0** - Escrow funding, delivery confirmation and payout tracking.
- **0.5.0** - Order history, disputes and push notifications.
- **1.0.0** - Store release for iOS and Android after a security review.

[0.1.0]: https://github.com/Cash-fllow/cash-fllow-mobile/releases/tag/v0.1.0
