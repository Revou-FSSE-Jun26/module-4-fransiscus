import { ApiError } from "./errors";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
}

function resolveBaseUrl(): string {
  if (typeof window === "undefined") {
    return (
      process.env.API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://127.0.0.1:5000/api"
    ).replace(/\/+$/, "");
  }
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:5000/api"
  ).replace(/\/+$/, "");
}

function resolveAuthToken(explicitToken?: string | null): string | null {
  if (explicitToken) return explicitToken;
  if (typeof window !== "undefined") {
    return localStorage.getItem("revotask_token");
  }
  return null;
}

export async function apiClient<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, token, headers, ...rest } = options;
  const baseUrl = resolveBaseUrl();
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${normalizedPath}`;

  const authToken = resolveAuthToken(token);
  const reqHeaders = new Headers(headers);
  if (!reqHeaders.has("Content-Type") && body !== undefined) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (authToken && !reqHeaders.has("Authorization")) {
    reqHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(url, {
    ...rest,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload: Record<string, unknown> | null = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errMsg =
      (payload && typeof payload.error === "string" && payload.error) ||
      `Request gagal (${response.status})`;
    throw new ApiError(errMsg, response.status, payload);
  }

  if (payload && "data" in payload) {
    return payload.data as T;
  }
  return payload as T;
}