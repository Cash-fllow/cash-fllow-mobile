import type { ReactElement } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import type { Product } from "../../api/contracts";
import { Card } from "../components/Card";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusPill } from "../components/StatusPill";
import { DEMO_PRODUCTS } from "../demoData";
import { colors, spacing } from "../theme";

function priceLabel(product: Product): string {
  return product.displayPrice ?? `${product.currency} ${product.price}`;
}

export function MarketplaceScreen(): ReactElement {
  return (
    <ScreenContainer
      title="Marketplace"
      subtitle="Escrow-backed listings from sellers across the network."
    >
      <FlatList
        data={DEMO_PRODUCTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.summary}>
            <Text style={styles.summaryValue}>{DEMO_PRODUCTS.length}</Text>
            <Text style={styles.summaryLabel}>sample listings ready to browse</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No listings yet.</Text>}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              <StatusPill label={item.category} tone="info" />
            </View>
            <Text style={styles.description} numberOfLines={2}>
              {item.description ?? "No description provided."}
            </Text>
            <View style={styles.row}>
              <Text style={styles.price}>{priceLabel(item)}</Text>
              <StatusPill label="Escrow protected" tone="success" />
            </View>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  summary: {
    backgroundColor: colors.primaryMuted,
    borderRadius: 20,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  summaryValue: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: "700",
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  price: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
});
