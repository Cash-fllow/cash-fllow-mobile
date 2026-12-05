import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../components/Card";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusPill } from "../components/StatusPill";
import { colors, spacing } from "../theme";

const ROADMAP = [
  "Wallet connection and account management",
  "Listing creation and marketplace browsing",
  "Escrow funding, delivery confirmation and payouts",
  "Order history, disputes and notifications",
];

export function ProfileScreen(): ReactElement {
  return (
    <ScreenContainer
      title="Profile"
      subtitle="Account, verification and the mobile roadmap."
      scroll
    >
      <Card>
        <View style={styles.row}>
          <Text style={styles.name}>Guest account</Text>
          <StatusPill label="Not signed in" tone="neutral" />
        </View>
        <Text style={styles.body}>
          Sign-in, seller verification and trust badges arrive with the auth
          milestone. The API contracts for these flows are already defined.
        </Text>
      </Card>

      <Card>
        <Text style={styles.name}>Roadmap</Text>
        {ROADMAP.map((item, index) => (
          <View key={item} style={styles.item}>
            <Text style={styles.index}>{String(index + 1).padStart(2, "0")}</Text>
            <Text style={styles.body}>{item}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.name}>cash-fllow mobile 0.1.0</Text>
        <Text style={styles.body}>
          Built on Expo and React Native. Shared data contracts mirror the
          backend API so listing, order and escrow screens stay in sync.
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
  name: {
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
  item: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  index: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
    paddingTop: 3,
  },
});
