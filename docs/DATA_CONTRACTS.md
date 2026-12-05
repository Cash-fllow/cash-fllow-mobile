# Shared data contracts

The mobile app talks to the same NestJS API as the web client. Every payload is
described once in `src/api/contracts` with [Zod](https://zod.dev) schemas and
validated at runtime, so a backend change that breaks the app fails in a test
rather than on a user's device.

## Response envelope

The backend response interceptor wraps successful responses in a JSON:API-style
envelope:

```json
{
  "data": {
    "type": "resource",
    "id": "product-uuid",
    "attributes": { "...": "resource fields" }
  }
}
```

List endpoints return `data` as an array of the same resource objects. Paginated
list endpoints (products) put `items`, `total`, `limit` and `offset` inside
`attributes`.

`src/api/client.ts` provides helpers for each shape:

- `getResource(path, schema)` unwraps `data.attributes`.
- `getCollection(path, schema)` unwraps an array of `attributes`.
- `getPage(path, schema)` unwraps paginated `attributes`.
- `postResource` and `patchResource` send JSON and validate the returned resource.

Errors are normalised into `ApiError` with the HTTP status, a human-readable
message and the original body. Validation errors from the API can be a string or
an array of strings; both are supported.

## Endpoints

| Method | Path | Request schema | Response schema |
| --- | --- | --- | --- |
| POST | `/auth/register` | `registerSchema` | `authTokensSchema` |
| POST | `/auth/login` | `loginSchema` | `authTokensSchema` |
| POST | `/auth/refresh` | `{ email }` | `authTokensSchema` |
| POST | `/auth/logout` | `{ refreshToken }` | empty |
| GET | `/categories` | none | `categorySchema[]` (nested tree) |
| GET | `/categories/:id/products` | none | `productSchema[]` |
| GET | `/products` | `ProductFilters` query | paginated `productSchema` |
| GET | `/products/:id` | none | `productSchema` |
| GET | `/products/:id/price-history` | none | `productPriceHistoryEntrySchema[]` |
| POST | `/orders` | `createOrderSchema` | `orderSchema` |
| GET | `/orders` | none | `orderSchema[]` |
| GET | `/orders/:id` | none | `orderSchema` |
| PATCH | `/orders/:id/status` | `updateOrderStatusSchema` | `orderSchema` |
| PATCH | `/orders/:id/cancel` | none | `orderSchema` |
| POST | `/orders/:id/dispute` | `raiseDisputeSchema` | `disputeSchema` |
| POST | `/escrow` | `createEscrowSchema` | `escrowSchema` |
| POST | `/escrow/:id/release` | none | `escrowSchema` |
| GET | `/escrow/:id` | none | `escrowSchema` |
| GET | `/disputes` | none | `disputeSchema[]` |
| PATCH | `/disputes/:id/resolve` | `resolveDisputeSchema` | `disputeSchema` |

Route helpers live in `src/api/contracts/endpoints.ts`. `buildProductQuery`
serialises filters and omits empty values so URLs and cache keys stay stable.

## Domain schemas

| Schema | Mirrors | Notes |
| --- | --- | --- |
| `productSchema` | `src/products/interfaces/product.interface.ts` | Prices are decimal strings; converted prices are numbers. |
| `productPriceHistoryEntrySchema` | Product price history entity | `rateSnapshot` is a partial currency map. |
| `orderSchema` | `src/entities/order.entity.ts` | Monetary values accept numeric strings from Postgres. |
| `escrowSchema` | `src/entities/escrow.entity.ts` | `escrowSecretKey` is never part of a response and is stripped if present. |
| `disputeSchema` | `src/dispute/disputes.entity.ts` | Status values are upper-case enums. |
| `transactionSchema` | `src/entities/transaction.entity.ts` | Ledger currency uses a three-letter code. |
| `userSchema` | `src/users/users.entity.ts` | Verification, subscription and trust fields are optional. |
| `categorySchema` | `src/categories/entities/category.entity.ts` | Recursive adjacency list via `children`. |

## Error shape

```json
{
  "statusCode": 400,
  "message": ["sellerId must be a UUID", "amount must be positive"],
  "error": "Bad Request"
}
```

## Compatibility rules

1. Additive backend fields are safe; the schemas ignore unknown keys.
2. Removing or renaming a required field, or changing an enum value, is a breaking
   change. Update the schema and its fixtures in the same pull request.
3. Keep money fields as numbers or numeric strings; never parse currency into a
   float for display logic.
4. Never add secret material to a response schema. Escrow secret keys stay on the
   backend and are excluded from queries.

## Running the contract tests

```bash
npm run test -- src/api
```

The suite validates representative payloads, rejects malformed enums and money,
covers the response envelope, and asserts that escrow secret material is never
returned to the client.
