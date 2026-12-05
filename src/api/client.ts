import { z } from "zod";

import { apiErrorSchema, paginatedSchema } from "./contracts/common";

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export interface ApiClientOptions {
  baseUrl: string;
  getAccessToken?: () => string | null | undefined;
  fetchImpl?: (url: string, init?: RequestInit) => Promise<Response>;
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface ApiClient {
  request<T = unknown>(path: string, init?: RequestInit): Promise<T>;
  getResource<S extends z.ZodTypeAny>(path: string, schema: S): Promise<z.infer<S>>;
  getCollection<S extends z.ZodTypeAny>(
    path: string,
    schema: S,
  ): Promise<Array<z.infer<S>>>;
  getPage<S extends z.ZodTypeAny>(path: string, schema: S): Promise<Page<z.infer<S>>>;
  postResource<S extends z.ZodTypeAny>(
    path: string,
    payload: unknown,
    schema: S,
  ): Promise<z.infer<S>>;
  patchResource<S extends z.ZodTypeAny>(
    path: string,
    payload: unknown,
    schema: S,
  ): Promise<z.infer<S>>;
  deleteResource(path: string): Promise<void>;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function messageFrom(value: string | string[]): string {
  return Array.isArray(value) ? value.join("; ") : value;
}

const resourceBodySchema = z.object({
  data: z.object({
    type: z.string(),
    id: z.union([z.string(), z.number()]).nullable(),
    attributes: z.unknown(),
  }),
});

const collectionBodySchema = z.object({
  data: z.array(
    z.object({
      type: z.string(),
      id: z.union([z.string(), z.number()]).nullable(),
      attributes: z.unknown(),
    }),
  ),
});

function parseResource<S extends z.ZodTypeAny>(body: unknown, schema: S): z.infer<S> {
  return schema.parse(resourceBodySchema.parse(body).data.attributes);
}

function parseCollection<S extends z.ZodTypeAny>(
  body: unknown,
  schema: S,
): Array<z.infer<S>> {
  return collectionBodySchema
    .parse(body)
    .data.map((entry) => schema.parse(entry.attributes));
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  const baseUrl = options.baseUrl.replace(/\/+$/, "");
  const fetchImpl =
    options.fetchImpl ?? ((url: string, init?: RequestInit) => fetch(url, init));

  async function request<T = unknown>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");

    if (init.body !== undefined && init.body !== null && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const token = options.getAccessToken?.();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetchImpl(`${baseUrl}${path}`, { ...init, headers });

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    const body: unknown = text ? parseJson(text) : null;

    if (!response.ok) {
      const parsed = apiErrorSchema.safeParse(body);
      const message = parsed.success
        ? messageFrom(parsed.data.message)
        : `Request failed with status ${response.status}`;
      throw new ApiError(response.status, message, body);
    }

    return body as T;
  }

  return {
    request,
    async getResource(path, schema) {
      return parseResource(await request(path), schema);
    },
    async getCollection(path, schema) {
      return parseCollection(await request(path), schema);
    },
    async getPage(path, schema) {
      const attributes = resourceBodySchema.parse(await request(path)).data
        .attributes;
      return paginatedSchema(schema).parse(attributes);
    },
    async postResource(path, payload, schema) {
      return parseResource(
        await request(path, {
          method: "POST",
          body: JSON.stringify(payload),
        }),
        schema,
      );
    },
    async patchResource(path, payload, schema) {
      return parseResource(
        await request(path, {
          method: "PATCH",
          body: JSON.stringify(payload),
        }),
        schema,
      );
    },
    async deleteResource(path) {
      await request(path, { method: "DELETE" });
    },
  };
}

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

let accessToken: string | null = null;

export const authTokenStore = {
  get(): string | null {
    return accessToken;
  },
  set(token: string | null): void {
    accessToken = token;
  },
  clear(): void {
    accessToken = null;
  },
};

export const api = createApiClient({
  baseUrl: API_BASE_URL,
  getAccessToken: () => authTokenStore.get(),
});
