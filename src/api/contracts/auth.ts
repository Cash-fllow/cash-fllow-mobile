import { z } from "zod";

export const authTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type AuthTokens = z.infer<typeof authTokensSchema>;

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginSchema>;

export const accountRoleSchema = z.enum(["BUYER", "SELLER"]);

export const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  role: accountRoleSchema.optional(),
});

export type RegisterRequest = z.infer<typeof registerSchema>;

/** Claims returned inside access tokens; the signature is verified server-side. */
export const jwtClaimsSchema = z
  .object({
    sub: z.union([z.string(), z.number()]).optional(),
    email: z.email().optional(),
    role: z.string().optional(),
    iat: z.number().optional(),
    exp: z.number().optional(),
  })
  .passthrough();

export type JwtClaims = z.infer<typeof jwtClaimsSchema>;
