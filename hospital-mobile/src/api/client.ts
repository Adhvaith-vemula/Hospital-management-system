import axios, { AxiosError } from "axios";
import { API_BASE_URL } from "@/config";

/**
 * Shared Axios instance pointed at the ASP.NET Core API — the mobile counterpart
 * of the web app's axiosClient. The JWT is held in memory and attached to every
 * request. AuthContext keeps it in sync (and restores it from secure storage on
 * launch) via setAuthToken().
 */

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

/** Register a callback invoked when the API returns 401 (expired/invalid token). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

/** Extract a human-readable message from an Axios/API error. */
export function apiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  const err = error as AxiosError<any>;
  if (err?.response) {
    const data = err.response.data;
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (Array.isArray(data?.errors)) return data.errors.join(" ");
    if (data?.errors && typeof data.errors === "object") {
      const msgs = Object.values(data.errors).flat();
      if (msgs.length) return msgs.join(" ");
    }
    if (err.response.status === 401) return "Your session has expired. Please sign in again.";
    if (err.response.status === 403) return "You don't have permission to do that.";
    return `Request failed (${err.response.status}).`;
  }
  if (err?.code === "ECONNABORTED") return "The request timed out. Check your connection.";
  if (err?.request) return "Can't reach the server. Check the API address and your network.";
  return fallback;
}

/** True when the failure looks like a connectivity problem (so we can fall back to cache). */
export function isNetworkError(error: unknown): boolean {
  const err = error as AxiosError;
  return !err?.response;
}
