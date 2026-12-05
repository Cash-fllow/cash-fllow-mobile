import type { ReactElement } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import type { Order, OrderStatus } from "../../api/contracts";
import { Card } from "../components/Card";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusPill, type StatusTone } from "../components/StatusPill";
import { DEMO_ORDERS } from "../demoData";
import { colors, spacing } from "../theme";

const STATUS_TONES: Record<OrderStatus, StatusTone> = {
  pending: "neutral",
  confirmed: "info",
  processing: "info",
  paid: "success",
  shipped: "info",
  delivered: "success",
  completed: "success",
  cancelled: "danger",
  refunded: "warning",
  manual_review: "warning",
};

function shortId(id: string): string {
  return `CF-${id.slice(0, 8).toUpperCase()}`;
}

function itemCount(order: Order): number {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

export function OrdersScreen(): ReactElement {
  return (
    <ScreenContainer
      title="Orders"
      subtitle="Track escrow, delivery and seller payouts in one place."
    >
      <FlatList
        data={DEMO_ORDERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
        renderItem={({ item }) => (
          <Card>
            <View style={styles.row}>
              <Text style={styles.reference}>{shortId(item.id)}</Text>
              <StatusPill
                label={item.status.replace("_", " ")}
                tone={STATUS_TONES[item.status]}
              />
            </View>
            <Text style={styles.items}>
              {itemCount(item)} item{itemCount(item) === 1 ? "" : "s"} ·{" "}
              {item.currency} {item.totalAmount.toFixed(2)}
            </Text>
            <Text style={styles.meta}>
              {item.trackingNumber
                ? `Tracking ${item.trackingNumber}`
                : "Awaiting fulfilment"}
            </Text>
            <View style={styles.row}>
              <StatusPill label={`Payment ${item.paymentStatus}`} tone="neutral" />
              <Text style={styles.remaining}>
                Held in escrow: {item.currency} {item.remainingAmount.toFixed(2)}
              </Text>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  reference: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  items: {
    color: colors.text,
    fontSize: 14,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  remaining: {
    color: colors.textMuted,
    fontSize: 12,
  },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: spacing.xl,
  },
});
