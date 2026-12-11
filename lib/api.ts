import { clearToken, getToken } from "./auth";

const DEFAULT_API_PROTOCOL = "http:";
const DEFAULT_API_PORT = "8000";

function resolveDefaultApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return "http://localhost:8000/api";
  }

  const { hostname, protocol } = window.location;
  const apiProtocol = protocol === "https:" ? protocol : DEFAULT_API_PROTOCOL;

  return `${apiProtocol}//${hostname}:${DEFAULT_API_PORT}/api`;
}

function isLocalHostname(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

function resolveConfiguredApiBaseUrl(): string {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!configuredApiUrl || typeof window === "undefined") {
    return configuredApiUrl || resolveDefaultApiBaseUrl();
  }

  const frontendHostname = window.location.hostname;

  if (isLocalHostname(frontendHostname)) {
    return configuredApiUrl;
  }

  try {
    const configuredUrl = new URL(configuredApiUrl);

    if (isLocalHostname(configuredUrl.hostname)) {
      configuredUrl.hostname = frontendHostname;
      return configuredUrl.toString().replace(/\/$/, "");
    }
  } catch {
    return configuredApiUrl;
  }

  return configuredApiUrl;
}

export const API_BASE_URL = resolveConfiguredApiBaseUrl();

export class ApiError extends Error {
  status: number;
  code: string | null;
  fieldErrors: Record<string, string[]>;

  constructor(status: number, message: string, code: string | null = null, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.name = "ApiError";
  }
}

export interface ApiFetchOptions extends RequestInit {
  /** Skip successful-response body parsing when the caller only needs HTTP success. */
  expectJson?: boolean;
  /** Public endpoints must never receive a locally stored authentication token. */
  omitAuth?: boolean;
}

function normalizeHeaders(h?: HeadersInit): Record<string, string> {
  if (!h) return {};
  if (h instanceof Headers) return Object.fromEntries(h.entries());
  if (Array.isArray(h)) return Object.fromEntries(h);
  return h;
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
  const normalizedName = name.toLowerCase();
  return Object.keys(headers).some((headerName) => headerName.toLowerCase() === normalizedName);
}

export async function apiFetch(endpoint: string, options: ApiFetchOptions = {}) {
  const { expectJson = true, omitAuth = false, ...requestOptions } = options;
  const token = getToken();
  const normalizedIncomingHeaders = normalizeHeaders(requestOptions.headers);
  const isFormDataBody = typeof FormData !== "undefined" && requestOptions.body instanceof FormData;

  const headers: Record<string, string> = {
    ...normalizedIncomingHeaders,
  };

  if (!isFormDataBody && !hasHeader(headers, "Content-Type")) {
    headers["Content-Type"] = "application/json";
  }

  if (token && !omitAuth) {
    headers.Authorization = `Token ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    let code: string | null = null;
    const fieldErrors: Record<string, string[]> = Object.create(null);
    let message = text || `HTTP ${res.status}`;

    if (text) {
      try {
        const body = JSON.parse(text) as { detail?: unknown; code?: unknown };
        if (typeof body.detail === "string") message = body.detail;
        if (typeof body.code === "string") code = body.code;
        if (typeof body === "object" && body !== null) {
          for (const [field, value] of Object.entries(body)) {
            if (Array.isArray(value)) {
              const messages = value.filter((entry): entry is string => typeof entry === "string");
              if (messages.length) fieldErrors[field] = messages;
            }
          }
        }
      } catch {
        // Non-JSON error responses keep their original text.
      }
    }

    if (res.status === 401 && omitAuth) {
      throw new ApiError(res.status, message, code, fieldErrors);
    }

    if (res.status === 401) {
      clearToken();
    }

    throw new ApiError(res.status, message, code, fieldErrors);
  }

  if (!expectJson || res.status === 204 || res.status === 205) return null;

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return null;

  const text = await res.text();
  if (!text.trim()) return null;
  return JSON.parse(text) as unknown;
}
