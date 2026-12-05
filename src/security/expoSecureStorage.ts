import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import type { SecureStorageAdapter } from "./walletVault";

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/**
 * Device-bound secure storage. On iOS this is the Keychain; on Android it is
 * the Keystore-backed encrypted shared preferences. Values never leave the
 * device and are excluded from device migrations.
 */
export const expoSecureStorage: SecureStorageAdapter = {
  getItem(key) {
    return SecureStore.getItemAsync(key, OPTIONS);
  },
  async setItem(key, value) {
    await SecureStore.setItemAsync(key, value, OPTIONS);
  },
  async deleteItem(key) {
    await SecureStore.deleteItemAsync(key, OPTIONS);
  },
};

export function isSecureStoreAvailable(): boolean {
  return Platform.OS === "ios" || Platform.OS === "android";
}
