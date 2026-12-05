import { z } from "zod";

/** Canonical UUID accepted by the backend for ids and foreign keys. */
export const uuidSchema = z.uuid();

/** ISO-8601 timestamp as serialised by the backend JSON responses. */
export const isoDateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Expected an ISO-8601 timestamp",
  });

/** Currencies understood by the pricing service. */
export const currencySchema = z.enum(["XLM", "USDC", "USD", "EUR"]);

/** Three-letter currency code used by ledger and transaction records. */
export const currencyCodeSchema = z.string().length(3);

/** Monetary values are validated as numbers, accepting numeric strings from Postgres. */
export const moneySchema = z.coerce.number().nonnegative();

export const paginationSchema = z.object({
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});

export type Currency = z.infer<typeof currencySchema>;
export type Pagination = z.infer<typeof paginationSchema>;

export const paginatedSchema = <T extends z.ZodTypeAny>(item: T) =>
  paginationSchema.extend({ items: z.array(item) });

export type Paginated<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
};

/**
 * JSON:API-style resource envelope emitted by the backend response interceptor.
 */
export const resourceEnvelopeSchema = <T extends z.ZodTypeAny>(attributes: T) =>
  z.object({
    data: z.object({
      type: z.string(),
      id: z.union([z.string(), z.number()]).nullable(),
      attributes,
    }),
  });

export const collectionEnvelopeSchema = <T extends z.ZodTypeAny>(
  attributes: T,
) =>
  z.object({
    data: z.array(
      z.object({
        type: z.string(),
        id: z.union([z.string(), z.number()]).nullable(),
        attributes,
      }),
    ),
  });

/** Error body produced by the backend HTTP exception filter. */
export const apiErrorSchema = z.object({
  statusCode: z.number().int().optional(),
  message: z.union([z.string(), z.array(z.string())]),
  error: z.string().optional(),
  details: z.unknown().optional(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
