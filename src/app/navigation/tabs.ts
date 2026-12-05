export type TabId = "marketplace" | "orders" | "wallet" | "profile";

export interface TabDefinition {
  id: TabId;
  label: string;
  glyph: string;
  description: string;
}

const MARKETPLACE_TAB: TabDefinition = {
  id: "marketplace",
  label: "Browse",
  glyph: "◈",
  description: "Discover listings from verified sellers.",
};

export const TABS: readonly TabDefinition[] = [
  MARKETPLACE_TAB,
  {
    id: "orders",
    label: "Orders",
    glyph: "≡",
    description: "Track escrow, delivery and payouts.",
  },
  {
    id: "wallet",
    label: "Wallet",
    glyph: "◐",
    description: "Connect a wallet and review balances.",
  },
  {
    id: "profile",
    label: "Profile",
    glyph: "○",
    description: "Account, verification and settings.",
  },
] as const;

export const DEFAULT_TAB: TabId = "marketplace";

const TAB_IDS = TABS.map((tab) => tab.id);

export function isTabId(value: string): value is TabId {
  return (TAB_IDS as readonly string[]).includes(value);
}

export function resolveTab(value: string | null | undefined): TabId {
  return value && isTabId(value) ? value : DEFAULT_TAB;
}

export function getTab(id: TabId): TabDefinition {
  return TABS.find((tab) => tab.id === id) ?? MARKETPLACE_TAB;
}
