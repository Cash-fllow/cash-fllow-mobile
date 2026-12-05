import { z } from "zod";

import { currencySchema, isoDateSchema, moneySchema, uuidSchema } from "./common";

export const orderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "processing",
  "paid",
  "shipped",
  "delivered",
  "completed",
  "cancelled",
  "refunded",
  "manual_review",
]);

export const paymentStatusSchema = z.enum([
  "unpaid",
  "paid",
  "partially_paid",
  "refunded",
  "failed",
]);

export const orderItemSchema = z.object({
  productId: uuidSchema,
  variantId: z.string().optional(),
  productName: z.string().min(1),
  quantity: z.number().int().positive(),
  price: moneySchema,
  subtotal: moneySchema,
  priceCurrency: currencySchema,
});

export type OrderItem = z.infer<typeof orderItemSchema>;

export const orderSchema = z.object({
  id: uuidSchema,
  totalAmount: moneySchema,
  taxAmount: moneySchema,
  shippingCost: moneySchema,
  discountAmount: moneySchema,
  status: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  items: z.array(orderItemSchema).min(1),
  shippingAddress: z.string().nullish(),
  trackingNumber: z.string().nullish(),
  notes: z.string().nullish(),
  cancellationReason: z.string().nullish(),
  expectedDeliveryDate: isoDateSchema.nullish(),
  currency: currencySchema,
  releasedAmount: moneySchema,
  remainingAmount: moneySchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
  confirmedAt: isoDateSchema.nullish(),
  shippedAt: isoDateSchema.nullish(),
  deliveredAt: isoDateSchema.nullish(),
  completedAt: isoDateSchema.nullish(),
  cancelledAt: isoDateSchema.nullish(),
  refundedAt: isoDateSchema.nullish(),
  buyerId: uuidSchema,
  sellerId: uuidSchema.nullish(),
});

export type Order = z.infer<typeof orderSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const createOrderItemSchema = z.object({
  productId: uuidSchema,
  quantity: z.number().int().min(1),
});

export const createOrderSchema = z.object({
  items: z.array(createOrderItemSchema).min(1),
  buyerId: z.string().min(1),
  shippingAddress: z.string().trim().min(1).optional(),
  paymentCurrency: currencySchema.optional(),
});

export type CreateOrderRequest = z.infer<typeof createOrderSchema>;

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export type UpdateOrderStatusRequest = z.infer<
  typeof updateOrderStatusSchema
>;
