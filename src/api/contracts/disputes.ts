import { z } from "zod";

import { isoDateSchema, uuidSchema } from "./common";

export const disputeStatusSchema = z.enum([
  "OPEN",
  "UNDER_REVIEW",
  "RESOLVED",
]);

export const resolutionActionSchema = z.enum([
  "REFUND_TO_BUYER",
  "RELEASE_TO_SELLER",
]);

export const disputeSchema = z.object({
  id: uuidSchema,
  orderId: uuidSchema,
  raisedBy: z.number().int(),
  reason: z.string().min(1),
  status: disputeStatusSchema,
  resolution: z.string().nullish(),
  resolutionAction: resolutionActionSchema.nullish(),
  createdAt: isoDateSchema.optional(),
  updatedAt: isoDateSchema.optional(),
});

export type Dispute = z.infer<typeof disputeSchema>;
export type DisputeStatus = z.infer<typeof disputeStatusSchema>;
export type ResolutionAction = z.infer<typeof resolutionActionSchema>;

export const raiseDisputeSchema = z.object({
  reason: z.string().trim().min(1),
});

export type RaiseDisputeRequest = z.infer<typeof raiseDisputeSchema>;

export const resolveDisputeSchema = z.object({
  resolution: z.string().trim().min(1),
  action: resolutionActionSchema,
});

export type ResolveDisputeRequest = z.infer<typeof resolveDisputeSchema>;
