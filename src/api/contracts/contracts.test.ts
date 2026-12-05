import { describe, expect, it } from "vitest";

import {
  authTokensSchema,
  buildProductQuery,
  categorySchema,
  disputeSchema,
  endpoints,
  escrowSchema,
  loginSchema,
  orderSchema,
  productFiltersSchema,
  productListSchema,
  productSchema,
  registerSchema,
  transactionSchema,
} from "./index";

const sellerId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const buyerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const productId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const orderId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

const product = {
  id: productId,
  sellerId,
  name: "Reclaimed oak desk",
  category: "Home & Living",
  basePrice: "180.00",
  basePriceMinor: "18000",
  baseCurrency: "USD",
  price: "180.00",
  priceMinor: "18000",
  currency: "USD",
  description: "Solid oak desk with a light refinish.",
  images: ["https://cdn.cash-fllow.test/desk.jpg"],
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
  priceHistory: [
    {
      id: "history-1",
      basePrice: "180.00",
      basePriceMinor: "18000",
      baseCurrency: "USD",
      changedAt: "2026-12-01T10:00:00.000Z",
    },
  ],
  displayPrice: "USD 180.00",
};

const order = {
  id: orderId,
  totalAmount: 180,
  taxAmount: 0,
  shippingCost: 12,
  discountAmount: 0,
  status: "shipped",
  paymentStatus: "paid",
  items: [
    {
      productId,
      productName: "Reclaimed oak desk",
      quantity: 1,
      price: 180,
      subtotal: 180,
      priceCurrency: "USD",
    },
  ],
  currency: "USD",
  releasedAmount: 0,
  remainingAmount: 180,
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-02T10:00:00.000Z",
  buyerId,
  sellerId,
};

describe("auth contracts", () => {
  it("accepts valid login payloads and rejects malformed emails", () => {
    expect(loginSchema.parse({ email: "buyer@cash-fllow.test", password: "x" })).toEqual({
      email: "buyer@cash-fllow.test",
      password: "x",
    });
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(
      false,
    );
  });

  it("requires a strong-enough password when registering", () => {
    expect(
      registerSchema.safeParse({ email: "buyer@cash-fllow.test", password: "short" })
        .success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        email: "buyer@cash-fllow.test",
        password: "long-enough-password",
        role: "BUYER",
      }).success,
    ).toBe(true);
  });

  it("requires both access and refresh tokens", () => {
    expect(authTokensSchema.safeParse({ accessToken: "a" }).success).toBe(false);
    expect(
      authTokensSchema.safeParse({ accessToken: "a", refreshToken: "b" }).success,
    ).toBe(true);
  });
});

describe("product contracts", () => {
  it("validates a product payload from the pricing service", () => {
    expect(productSchema.parse(product)).toMatchObject({
      id: productId,
      name: "Reclaimed oak desk",
      currency: "USD",
    });
  });

  it("rejects unsupported currencies and negative prices", () => {
    expect(
      productSchema.safeParse({ ...product, currency: "GBP" }).success,
    ).toBe(false);
    expect(
      productSchema.safeParse({ ...product, convertedPrice: -1 }).success,
    ).toBe(false);
  });

  it("validates paginated product responses", () => {
    const page = { items: [product], total: 1, limit: 20, offset: 0 };
    expect(productListSchema.parse(page).items).toHaveLength(1);
  });

  it("validates filter input and omits empty query values", () => {
    expect(
      productFiltersSchema.safeParse({
        search: "desk",
        minPrice: 10,
        preferredCurrency: "XLM",
      }).success,
    ).toBe(true);

    expect(
      buildProductQuery({
        search: "  desk ",
        category: "",
        minPrice: 10,
        limit: 20,
        offset: 0,
      }),
    ).toBe("?search=desk&minPrice=10&limit=20&offset=0");
  });

  it("returns no query string for empty filters", () => {
    expect(buildProductQuery()).toBe("");
    expect(buildProductQuery({ search: "   " })).toBe("");
  });
});

describe("order contracts", () => {
  it("validates an order with its line items", () => {
    expect(orderSchema.parse(order)).toMatchObject({
      id: orderId,
      status: "shipped",
      paymentStatus: "paid",
    });
  });

  it("rejects unknown order and payment statuses", () => {
    expect(
      orderSchema.safeParse({ ...order, status: "teleported" }).success,
    ).toBe(false);
    expect(
      orderSchema.safeParse({ ...order, paymentStatus: "almost_paid" }).success,
    ).toBe(false);
  });

  it("encodes resource ids in endpoint paths", () => {
    expect(endpoints.products.byId("a/b c")).toBe("/products/a%2Fb%20c");
    expect(endpoints.orders.dispute(orderId)).toBe(`/orders/${orderId}/dispute`);
  });
});

describe("escrow and dispute contracts", () => {
  it("never exposes escrow secret material to callers", () => {
    const parsed = escrowSchema.parse({
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
      amount: 100,
      buyerId,
      sellerId,
      status: "funded",
      escrowSecretKey: "SDFGHSECRETSHOULDNEVERLEAVETHESERVER",
    });

    expect(parsed).not.toHaveProperty("escrowSecretKey");
  });

  it("rejects invalid escrow statuses", () => {
    expect(
      escrowSchema.safeParse({
        id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        amount: 100,
        buyerId,
        sellerId,
        status: "held",
      }).success,
    ).toBe(false);
  });

  it("validates dispute status and resolution actions", () => {
    const dispute = {
      id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
      orderId,
      raisedBy: 7,
      reason: "Item arrived damaged.",
      status: "OPEN",
    };

    expect(disputeSchema.parse(dispute).status).toBe("OPEN");
    expect(
      disputeSchema.safeParse({ ...dispute, status: "PENDING" }).success,
    ).toBe(false);
  });
});

describe("category and transaction contracts", () => {
  it("validates nested category trees", () => {
    const tree = {
      id: 1,
      name: "Electronics",
      isActive: true,
      children: [
        {
          id: 2,
          name: "Phones",
          isActive: true,
          parentId: 1,
        },
      ],
    };

    expect(categorySchema.parse(tree).children).toHaveLength(1);
  });

  it("validates ledger transaction records", () => {
    const transaction = {
      id: "99999999-9999-4999-8999-999999999999",
      amount: 180,
      currency: "USD",
      status: "completed",
      type: "purchase",
      paymentMethod: "stellar",
      senderId: 1,
      receiverId: 2,
      feeAmount: 0.5,
      feeCurrency: "USD",
    };

    expect(transactionSchema.parse(transaction)).toMatchObject({
      status: "completed",
      type: "purchase",
    });
  });
});
