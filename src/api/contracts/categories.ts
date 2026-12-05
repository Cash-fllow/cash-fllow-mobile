import { z } from "zod";

import { isoDateSchema } from "./common";

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  isActive: boolean;
  parentId?: number | null;
  children?: Category[];
  createdAt?: string;
  updatedAt?: string;
}

/** Categories are returned as an adjacency list, so children recurse. */
export const categorySchema: z.ZodType<Category> = z.lazy(() =>
  z.object({
    id: z.number().int().positive(),
    name: z.string().min(1),
    description: z.string().nullish(),
    icon: z.string().nullish(),
    isActive: z.boolean(),
    parentId: z.number().int().nullable().optional(),
    children: z.array(categorySchema).optional(),
    createdAt: isoDateSchema.optional(),
    updatedAt: isoDateSchema.optional(),
  }),
);
