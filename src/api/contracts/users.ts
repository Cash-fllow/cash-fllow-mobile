import { z } from "zod";

import { isoDateSchema } from "./common";

export const verificationStatusSchema = z.enum([
  "pending",
  "verified",
  "rejected",
  "expired",
]);

export const verificationLevelSchema = z.enum(["basic", "enhanced", "full"]);

export const subscriptionTierSchema = z.enum([
  "free",
  "basic",
  "premium",
  "enterprise",
]);

export const subscriptionStatusSchema = z.enum([
  "active",
  "inactive",
  "cancelled",
  "expired",
]);

export const userSchema = z.object({
  id: z.number().int().positive(),
  email: z.email(),
  name: z.string().min(1),
  bio: z.string().nullish(),
  avatarUrl: z.string().nullish(),
  role: z.string().min(1),
  language: z.string().min(2).max(5).optional(),
  isActive: z.boolean().optional(),
  isBanned: z.boolean().optional(),
  verificationStatus: verificationStatusSchema.nullish(),
  verificationLevel: verificationLevelSchema.optional(),
  isVerifiedSeller: z.boolean().optional(),
  trustScore: z.number().int().optional(),
  subscriptionTier: subscriptionTierSchema.optional(),
  subscriptionStatus: subscriptionStatusSchema.nullish(),
  createdAt: isoDateSchema.optional(),
  updatedAt: isoDateSchema.optional(),
});

export type User = z.infer<typeof userSchema>;
