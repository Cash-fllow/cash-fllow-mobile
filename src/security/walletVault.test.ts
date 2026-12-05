import { describe, expect, it } from "vitest";

import {
  createWalletVault,
  WalletStorageError,
  WALLET_STORAGE_KEY,
  type SecureStorageAdapter,
  type StoredWallet,
} from "./walletVault";

const PUBLIC_KEY = `G${"A".repeat(55)}`;
const RAW_SECRET_SEED = `S${"A".repeat(55)}`;

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));

  const adapter: SecureStorageAdapter = {
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      values.set(key, value);
    },
    async deleteItem(key) {
      values.delete(key);
    },
  };

  return { adapter, values };
}

function validWallet(overrides: Partial<StoredWallet> = {}): StoredWallet {
  return {
    publicKey: PUBLIC_KEY,
    encryptedSecret: "ciphertext:iv:authTag",
    network: "testnet",
    createdAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

describe("wallet vault", () => {
  it("round-trips a wallet through secure storage", async () => {
    const { adapter } = memoryStorage();
    const vault = createWalletVault(adapter);
    const wallet = validWallet();

    await vault.save(wallet);
    await expect(vault.load()).resolves.toEqual(wallet);
  });

  it("returns null when no wallet has been stored", async () => {
    const { adapter } = memoryStorage();
    const vault = createWalletVault(adapter);

    await expect(vault.load()).resolves.toBeNull();
  });

  it("clears stored wallet material", async () => {
    const { adapter, values } = memoryStorage();
    const vault = createWalletVault(adapter);

    await vault.save(validWallet());
    await vault.clear();

    expect(values.has(WALLET_STORAGE_KEY)).toBe(false);
    await expect(vault.load()).resolves.toBeNull();
  });

  it("rejects an invalid Stellar public key", async () => {
    const { adapter } = memoryStorage();
    const vault = createWalletVault(adapter);

    await expect(
      vault.save(validWallet({ publicKey: "not-a-public-key" })),
    ).rejects.toBeInstanceOf(WalletStorageError);
  });

  it("refuses to persist a raw Stellar secret seed", async () => {
    const { adapter, values } = memoryStorage();
    const vault = createWalletVault(adapter);

    await expect(
      vault.save(validWallet({ encryptedSecret: RAW_SECRET_SEED })),
    ).rejects.toBeInstanceOf(WalletStorageError);
    expect(values.size).toBe(0);
  });

  it("rejects corrupted JSON instead of returning partial data", async () => {
    const { adapter } = memoryStorage({ [WALLET_STORAGE_KEY]: "{not json" });
    const vault = createWalletVault(adapter);

    await expect(vault.load()).rejects.toBeInstanceOf(WalletStorageError);
  });

  it("rejects wallets with unsupported networks", async () => {
    const { adapter } = memoryStorage();
    const vault = createWalletVault(adapter);

    await expect(
      vault.save(validWallet({ network: "devnet" as StoredWallet["network"] })),
    ).rejects.toBeInstanceOf(WalletStorageError);
  });

  it("wraps storage failures without leaking secret material", async () => {
    const adapter: SecureStorageAdapter = {
      async getItem() {
        return null;
      },
      async setItem() {
        throw new Error("keychain locked");
      },
      async deleteItem() {},
    };
    const vault = createWalletVault(adapter);

    const error = await vault.save(validWallet()).catch((err: unknown) => err);

    expect(error).toBeInstanceOf(WalletStorageError);
    expect((error as WalletStorageError).message).not.toContain(
      validWallet().encryptedSecret,
    );
  });
});
