import { describe, expect, it } from "vitest";

import { DEFAULT_TAB, getTab, isTabId, resolveTab, TABS } from "./tabs";

describe("tab navigation", () => {
  it("exposes a unique id for every tab", () => {
    const ids = TABS.map((tab) => tab.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("defaults to a tab that exists", () => {
    expect(TABS.some((tab) => tab.id === DEFAULT_TAB)).toBe(true);
  });

  it("recognises known tab ids and rejects unknown ones", () => {
    expect(isTabId("marketplace")).toBe(true);
    expect(isTabId("orders")).toBe(true);
    expect(isTabId("checkout")).toBe(false);
  });

  it("falls back to the default tab for missing or unknown deep links", () => {
    expect(resolveTab(undefined)).toBe(DEFAULT_TAB);
    expect(resolveTab(null)).toBe(DEFAULT_TAB);
    expect(resolveTab("")).toBe(DEFAULT_TAB);
    expect(resolveTab("unknown")).toBe(DEFAULT_TAB);
    expect(resolveTab("wallet")).toBe("wallet");
  });

  it("returns the definition for a tab", () => {
    expect(getTab("orders").label).toBe("Orders");
    expect(getTab("wallet").glyph).toBeTruthy();
  });
});
