import { z } from "zod";

import { isoDateSchema, moneySchema, uuidSchema } from "./common";

export const escrowStatusSchema = z.enum([
  "pending",
  "funded",
  "released",
  "refunded",
  "failed",
]);

export const escrowSchema = z.object({
  id: uuidSchema,
  amount: moneySchema,
  buyerId: uuidSchema,
  sellerId: uuidSchema,
  status: escrowStatusSchema,
  escrowPublicKey: z.string().nullish(),
  transactionHash: z.string().nullish(),
  released: z.boolean().optional(),
  createdAt: isoDateSchema.optional(),
  updatedAt: isoDateSchema.optional(),
});

export type Escrow = z.infer<typeof escrowSchema>;
export type EscrowStatus = z.infer<typeof escrowStatusSchema>;

export const createEscrowSchema = z.object({
  amount: z.number().positive(),
  sellerId: uuidSchema,
});

export type CreateEscrowRequest = z.infer<typeof createEscrowSchema>;
