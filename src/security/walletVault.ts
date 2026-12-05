export type WalletNetwork = "testnet" | "mainnet";

export interface StoredWallet {
  publicKey: string;
  /** Envelope-encrypted secret material. Never a raw Stellar seed. */
  encryptedSecret: string;
  network: WalletNetwork;
  createdAt: string;
}

export interface SecureStorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  deleteItem(key: string): Promise<void>;
}

export const WALLET_STORAGE_KEY = "cashfllow.wallet.v1";

const PUBLIC_KEY_PATTERN = /^G[A-Z2-7]{55}$/;
const SECRET_SEED_PATTERN = /^S[A-Z2-7]{55}$/;
const NETWORKS: readonly WalletNetwork[] = ["testnet", "mainnet"];

export class WalletStorageError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "WalletStorageError";
    this.cause = cause;
  }
}

export function isStellarPublicKey(value: string): boolean {
  return PUBLIC_KEY_PATTERN.test(value);
}

function isWalletNetwork(value: unknown): value is WalletNetwork {
  return typeof value === "string" && NETWORKS.includes(value as WalletNetwork);
}

function assertWallet(value: unknown): StoredWallet {
  if (typeof value !== "object" || value === null) {
    throw new WalletStorageError("Stored wallet payload must be an object");
  }

  const record = value as Record<string, unknown>;
  const { publicKey, encryptedSecret, network, createdAt } = record;

  if (typeof publicKey !== "string" || !isStellarPublicKey(publicKey)) {
    throw new WalletStorageError("Stored wallet has an invalid Stellar public key");
  }

  if (typeof encryptedSecret !== "string" || encryptedSecret.trim().length === 0) {
    throw new WalletStorageError("Stored wallet is missing encrypted secret material");
  }

  if (SECRET_SEED_PATTERN.test(encryptedSecret)) {
    throw new WalletStorageError(
      "Refusing to read an unencrypted Stellar secret seed from storage",
    );
  }

  if (!isWalletNetwork(network)) {
    throw new WalletStorageError("Stored wallet has an unsupported network");
  }

  if (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt))) {
    throw new WalletStorageError("Stored wallet has an invalid creation timestamp");
  }

  return { publicKey, encryptedSecret, network, createdAt };
}

export interface WalletVault {
  save(wallet: StoredWallet): Promise<void>;
  load(): Promise<StoredWallet | null>;
  clear(): Promise<void>;
}

/**
 * Thin, testable wrapper around a secure key/value store. It deliberately has
 * no logging: wallet material must never reach console, analytics or crash
 * reporters.
 */
export function createWalletVault(storage: SecureStorageAdapter): WalletVault {
  return {
    async save(wallet) {
      const validated = assertWallet(wallet);

      try {
        await storage.setItem(WALLET_STORAGE_KEY, JSON.stringify(validated));
      } catch (error) {
        throw new WalletStorageError("Unable to write wallet to secure storage", error);
      }
    },

    async load() {
      let raw: string | null;

      try {
        raw = await storage.getItem(WALLET_STORAGE_KEY);
      } catch (error) {
        throw new WalletStorageError("Unable to read wallet from secure storage", error);
      }

      if (raw === null) return null;

      let parsed: unknown;

      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        throw new WalletStorageError("Stored wallet payload is not valid JSON", error);
      }

      return assertWallet(parsed);
    },

    async clear() {
      try {
        await storage.deleteItem(WALLET_STORAGE_KEY);
      } catch (error) {
        throw new WalletStorageError("Unable to clear wallet from secure storage", error);
      }
    },
  };
}
