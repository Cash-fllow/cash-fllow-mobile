import { describe, expect, it } from "vitest";

import { orderSchema, productSchema } from "../api/contracts";
import { DEMO_ORDERS, DEMO_PRODUCTS } from "./demoData";

describe("demo data", () => {
  it("keeps sample listings compatible with the product contract", () => {
    for (const product of DEMO_PRODUCTS) {
      expect(() => productSchema.parse(product)).not.toThrow();
    }
  });

  it("keeps sample orders compatible with the order contract", () => {
    for (const order of DEMO_ORDERS) {
      expect(() => orderSchema.parse(order)).not.toThrow();
    }
  });

  it("uses unique ids so list keys stay stable", () => {
    const productIds = DEMO_PRODUCTS.map((product) => product.id);
    const orderIds = DEMO_ORDERS.map((order) => order.id);

    expect(new Set(productIds).size).toBe(productIds.length);
    expect(new Set(orderIds).size).toBe(orderIds.length);
  });
});
