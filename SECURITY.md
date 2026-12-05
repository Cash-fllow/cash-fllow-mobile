# Security policy

cash-fllow Mobile holds wallet signing material on user devices, so secret
handling is a first-class product requirement rather than an implementation
detail.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x | Yes |

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use GitHub's private
security advisory flow on this repository so the maintainers can coordinate a
fix and disclosure. Include the affected version, reproduction steps and impact.

## Secret handling policy

1. No secret, private key, access token or signing seed is ever committed to this
   repository. `.env`, native signing files and generated build output are
   ignored by `.gitignore`.
2. Only `EXPO_PUBLIC_*` variables are allowed in the app environment. These values
   are inlined into the client bundle and are public by definition. Service keys,
   database credentials and JWT signing secrets stay on the backend.
3. `.env.example` documents variable names with safe placeholders only.
4. CI runs `npm run check:secrets` on every pull request. The scan fails on
   committed environment files, private key blocks, Stellar secret seeds, cloud
   access keys, payment provider live keys and bearer JWTs.
5. Secrets must never be written to logs, analytics events, crash reports,
   screenshots, clipboard payloads or test snapshots.

## Wallet storage policy

| Location | Allowed | Notes |
| --- | --- | --- |
| iOS Keychain via `expo-secure-store` | Yes | `WHEN_UNLOCKED_THIS_DEVICE_ONLY` accessibility; excluded from backups that migrate to another device. |
| Android Keystore via `expo-secure-store` | Yes | Hardware-backed where the device supports it. |
| AsyncStorage or other plain key/value stores | No | Not encrypted and readable by rooted or backed-up devices. |
| Redux/Zustand/React state, module globals | No | Ephemeral plaintext only; never persisted. |
| Console, analytics, crash reporting | No | Never include key material or derived secrets. |
| Repository, CI logs, ticket attachments | No | The CI secret scanner blocks the most common forms. |

`src/security/walletVault.ts` enforces these rules:

- Public keys must match the Stellar public-key format.
- The stored secret must be envelope-encrypted; a raw Stellar secret seed is
  rejected before it is written.
- Corrupted or unexpected payloads raise `WalletStorageError` instead of returning
  partial data.
- Errors never include the encrypted secret or plaintext key material.

## Key lifecycle

1. Generate the key pair on-device; the secret never leaves the device in plaintext.
2. Encrypt the secret with a device-provided key before persistence.
3. Persist only through `createWalletVault(expoSecureStorage)`.
4. Require biometric or passcode unlock before signing; do not cache an unlocked
   secret in memory longer than the signing flow.
5. Delete key material with `vault.clear()` on sign-out or account removal.

## Environment variables

| Variable | Scope | Example |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | Public, inlined in the bundle | `http://localhost:3000` |

If a value must remain confidential, it belongs on the backend, not in the app
environment.

## Reviewer checklist

- No secrets, tokens or key material in the diff or commit history.
- New storage of sensitive values goes through the wallet vault.
- New environment variables are documented in `.env.example` and are safe to ship.
- `npm run check` passes, including `npm run check:secrets`.
- Error paths do not echo secrets or full request bodies.
