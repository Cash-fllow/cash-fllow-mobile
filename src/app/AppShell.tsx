import { useState, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomTabBar } from "./navigation/BottomTabBar";
import { DEFAULT_TAB, type TabId } from "./navigation/tabs";
import { MarketplaceScreen } from "./screens/MarketplaceScreen";
import { OrdersScreen } from "./screens/OrdersScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { WalletScreen } from "./screens/WalletScreen";
import { colors } from "./theme";

const SCREENS: Record<TabId, () => ReactElement> = {
  marketplace: MarketplaceScreen,
  orders: OrdersScreen,
  wallet: WalletScreen,
  profile: ProfileScreen,
};

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabId>(DEFAULT_TAB);
  const insets = useSafeAreaInsets();
  const Screen = SCREENS[activeTab];

  return (
    <View style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top }]}>
        <Screen />
      </View>
      <View style={{ paddingBottom: insets.bottom }}>
        <BottomTabBar activeTab={activeTab} onSelect={setActiveTab} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});
