import { z } from "zod";

import { currencyCodeSchema, isoDateSchema, moneySchema, uuidSchema } from "./common";

export const transactionStatusSchema = z.enum([
  "pending",
  "processing",
  "completed",
  "failed",
  "cancelled",
  "reversed",
]);

export const transactionTypeSchema = z.enum([
  "transfer",
  "payment",
  "refund",
  "purchase",
  "withdrawal",
  "deposit",
  "fee",
]);

export const paymentMethodSchema = z.enum([
  "stellar",
  "credit_card",
  "bank_transfer",
  "wallet",
]);

export const transactionSchema = z.object({
  id: uuidSchema,
  amount: moneySchema,
  currency: currencyCodeSchema,
  description: z.string().nullish(),
  status: transactionStatusSchema,
  type: transactionTypeSchema,
  paymentMethod: paymentMethodSchema,
  senderId: z.number().int(),
  receiverId: z.number().int(),
  orderId: uuidSchema.nullish(),
  metadata: z.record(z.string(), z.unknown()).nullish(),
  referenceId: z.string().nullish(),
  externalReference: z.string().nullish(),
  stellarHash: z.string().nullish(),
  feeAmount: moneySchema,
  feeCurrency: currencyCodeSchema,
  failureReason: z.string().nullish(),
  createdAt: isoDateSchema.optional(),
  updatedAt: isoDateSchema.optional(),
  processedAt: isoDateSchema.nullish(),
  completedAt: isoDateSchema.nullish(),
  failedAt: isoDateSchema.nullish(),
  reversedAt: isoDateSchema.nullish(),
});

export type Transaction = z.infer<typeof transactionSchema>;
export type TransactionStatus = z.infer<typeof transactionStatusSchema>;
export type TransactionType = z.infer<typeof transactionTypeSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
