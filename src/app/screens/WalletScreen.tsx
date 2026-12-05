import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

import { isSecureStoreAvailable } from "../../security/expoSecureStorage";
import { Card } from "../components/Card";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusPill } from "../components/StatusPill";
import { colors, spacing } from "../theme";

const POLICY_POINTS = [
  "Stellar secret keys are only ever written to the iOS Keychain or Android Keystore through expo-secure-store.",
  "Secrets are never stored in AsyncStorage, global state, logs, analytics or crash reports.",
  "The device-bound keychain accessibility level prevents secrets from migrating in backups.",
  "Only the public key is safe to display; signing happens on-device after biometric or passcode unlock.",
];

export function WalletScreen(): ReactElement {
  const available = isSecureStoreAvailable();

  return (
    <ScreenContainer
      title="Wallet"
      subtitle="Connect a Stellar wallet and keep signing keys on the device."
      scroll
    >
      <Card>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Secure storage</Text>
          <StatusPill
            label={available ? "Available" : "Unavailable"}
            tone={available ? "success" : "warning"}
          />
        </View>
        <Text style={styles.body}>
          {available
            ? "This device can protect wallet material with hardware-backed storage."
            : "Secure storage is only available in iOS and Android builds. The web preview cannot hold signing keys."}
        </Text>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Storage policy</Text>
        {POLICY_POINTS.map((point) => (
          <View key={point} style={styles.point}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.body}>{point}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Connect a wallet</Text>
        <Text style={styles.body}>
          Wallet connection lands in the next milestone. Until then, the app
          ships without any embedded keys and the vault module is ready for the
          signing flow.
        </Text>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  body: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  point: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start",
  },
  bullet: {
    color: colors.primary,
    fontSize: 16,
    lineHeight: 20,
  },
});
