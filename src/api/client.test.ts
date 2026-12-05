import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ApiError, createApiClient } from "./client";

const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function emptyResponse(status = 204): Response {
  return new Response(null, { status });
}

function makeClient(response: Response, token?: string) {
  const fetchImpl = vi.fn(
    async (_url: string, _init?: RequestInit) => response,
  );

  const client = createApiClient({
    baseUrl: "https://api.cash-fllow.test/",
    fetchImpl,
    getAccessToken: () => token,
  });

  return { client, fetchImpl };
}

describe("createApiClient", () => {
  it("unwraps a single resource envelope and validates attributes", async () => {
    const { client } = makeClient(
      jsonResponse({
        data: {
          type: "resource",
          id: "p1",
          attributes: { id: "p1", name: "Reclaimed desk" },
        },
      }),
    );

    await expect(client.getResource("/products/p1", itemSchema)).resolves.toEqual({
      id: "p1",
      name: "Reclaimed desk",
    });
  });

  it("unwraps a collection envelope", async () => {
    const { client } = makeClient(
      jsonResponse({
        data: [
          { type: "resource", id: "p1", attributes: { id: "p1", name: "Desk" } },
          { type: "resource", id: "p2", attributes: { id: "p2", name: "Lamp" } },
        ],
      }),
    );

    await expect(
      client.getCollection("/products", itemSchema),
    ).resolves.toEqual([
      { id: "p1", name: "Desk" },
      { id: "p2", name: "Lamp" },
    ]);
  });

  it("unwraps paginated attributes returned for list endpoints", async () => {
    const { client } = makeClient(
      jsonResponse({
        data: {
          type: "resource",
          id: null,
          attributes: {
            items: [{ id: "p1", name: "Desk" }],
            total: 1,
            limit: 20,
            offset: 0,
          },
        },
      }),
    );

    await expect(client.getPage("/products", itemSchema)).resolves.toEqual({
      items: [{ id: "p1", name: "Desk" }],
      total: 1,
      limit: 20,
      offset: 0,
    });
  });

  it("sends the bearer token and JSON content type for writes", async () => {
    const { client, fetchImpl } = makeClient(
      jsonResponse({
        data: {
          type: "resource",
          id: "p1",
          attributes: { id: "p1", name: "Desk" },
        },
      }),
      "access-token",
    );

    await client.postResource("/products", { name: "Desk" }, itemSchema);

    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("https://api.cash-fllow.test/products");
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe("Bearer access-token");
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("returns undefined for empty responses", async () => {
    const { client } = makeClient(emptyResponse());
    await expect(client.deleteResource("/products/p1")).resolves.toBeUndefined();
  });

  it("turns backend error envelopes into ApiError instances", async () => {
    const { client } = makeClient(
      jsonResponse(
        {
          statusCode: 400,
          message: ["sellerId must be a UUID", "amount must be positive"],
          error: "Bad Request",
        },
        400,
      ),
    );

    await expect(
      client.postResource("/escrow", {}, itemSchema),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "sellerId must be a UUID; amount must be positive",
    });
  });

  it("falls back to a status message when the error body is not JSON", async () => {
    const { client } = makeClient(
      new Response("upstream unavailable", { status: 503 }),
    );

    await expect(client.getResource("/products/p1", itemSchema)).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        status: 503,
        message: "Request failed with status 503",
      }),
    );
  });

  it("surfaces contract violations instead of returning malformed data", async () => {
    const { client } = makeClient(
      jsonResponse({
        data: {
          type: "resource",
          id: "p1",
          attributes: { id: "p1", name: 42 },
        },
      }),
    );

    await expect(client.getResource("/products/p1", itemSchema)).rejects.toBeDefined();
  });

  it("exposes a typed error for callers to branch on", () => {
    const error = new ApiError(401, "Unauthorized");
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(401);
  });
});
