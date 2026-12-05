import type { ProductFilters } from "./products";

const encode = (value: string | number) => encodeURIComponent(String(value));

/** Backend routes shared by every mobile screen and the web client. */
export const endpoints = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    logoutAll: "/auth/logout-all",
  },
  users: {
    me: "/users/me",
  },
  categories: {
    tree: "/categories",
    products: (id: number) => `/categories/${encode(id)}/products`,
  },
  products: {
    list: "/products",
    byId: (id: string) => `/products/${encode(id)}`,
    price: (id: string) => `/products/${encode(id)}/price`,
    priceHistory: (id: string) => `/products/${encode(id)}/price-history`,
  },
  orders: {
    list: "/orders",
    byId: (id: string) => `/orders/${encode(id)}`,
    status: (id: string) => `/orders/${encode(id)}/status`,
    cancel: (id: string) => `/orders/${encode(id)}/cancel`,
    dispute: (id: string) => `/orders/${encode(id)}/dispute`,
    export: "/orders/export",
  },
  escrow: {
    create: "/escrow",
    byId: (id: string) => `/escrow/${encode(id)}`,
    release: (id: string) => `/escrow/${encode(id)}/release`,
  },
  disputes: {
    list: "/disputes",
    resolve: (id: string) => `/disputes/${encode(id)}/resolve`,
  },
} as const;

/**
 * Serialise product filters into a query string. Empty and undefined values are
 * omitted so cache keys and URLs stay stable.
 */
export function buildProductQuery(filters: ProductFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.category?.trim()) params.set("category", filters.category.trim());
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined) params.set("offset", String(filters.offset));
  if (filters.preferredCurrency) {
    params.set("preferredCurrency", filters.preferredCurrency);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}
