import { z } from "zod";

import {
  currencySchema,
  isoDateSchema,
  moneySchema,
  uuidSchema,
} from "./common";

export const productPriceHistoryEntrySchema = z.object({
  id: z.string().min(1),
  basePrice: z.string(),
  basePriceMinor: z.string(),
  baseCurrency: currencySchema,
  changedAt: isoDateSchema,
  rateSnapshot: z.partialRecord(currencySchema, z.string()).optional(),
  rateTimestamp: z.string().optional(),
  updatedBy: z.string().optional(),
  reason: z.string().optional(),
});

export type ProductPriceHistoryEntry = z.infer<
  typeof productPriceHistoryEntrySchema
>;

export const productSchema = z.object({
  id: uuidSchema,
  sellerId: uuidSchema,
  name: z.string().min(1),
  category: z.string().min(1),
  basePrice: z.string(),
  basePriceMinor: z.string(),
  baseCurrency: currencySchema,
  price: z.string(),
  priceMinor: z.string(),
  currency: currencySchema,
  description: z.string().optional(),
  images: z.array(z.string()),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
  priceHistory: z.array(productPriceHistoryEntrySchema),
  convertedPrice: moneySchema.optional(),
  convertedPriceString: z.string().optional(),
  convertedCurrency: currencySchema.optional(),
  conversionRate: moneySchema.optional(),
  displayPrice: z.string().optional(),
});

export type Product = z.infer<typeof productSchema>;

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  offset?: number;
  preferredCurrency?: "XLM" | "USDC" | "USD" | "EUR";
}

export const productFiltersSchema: z.ZodType<ProductFilters> = z.object({
  search: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().nonnegative().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().nonnegative().optional(),
  preferredCurrency: currencySchema.optional(),
});

export const productListSchema = z.object({
  items: z.array(productSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});
