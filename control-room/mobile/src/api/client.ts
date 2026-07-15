import Constants from "expo-constants";
import type { ApiResult } from "@control-room/shared";

/**
 * Where the API lives. Set EXPO_PUBLIC_API_URL in mobile/.env (or your build
 * config) to point at your DigitalOcean server. Falls back to localhost for
 * development.
 */
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  "http://localhost:4000";

/**
 * One place that knows how to talk to the server: it attaches the household
 * password header and unwraps the standard { ok, data | error } envelope.
 */
export function createApiClient(getPassword: () => string | null) {
  async function request<T>(
    path: string,
    options: { method?: string; body?: unknown } = {}
  ): Promise<T> {
    const password = getPassword();
    const res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(password ? { "x-household-password": password } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    let json: ApiResult<T>;
    try {
      json = (await res.json()) as ApiResult<T>;
    } catch {
      throw new Error(`Server error (${res.status})`);
    }

    if (!res.ok || !json.ok) {
      throw new Error(json.ok === false ? json.error : `Request failed (${res.status})`);
    }
    return json.data;
  }

  return {
    apiUrl: API_URL,
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
    patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
    del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
