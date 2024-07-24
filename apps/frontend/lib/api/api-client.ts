import type { SessionDto } from "@kept/contracts";
import { ApiError } from "@/lib/api/api-error";

/** What the API answers when the access token is missing or has expired. */
const INVALID_ACCESS_TOKEN = "invalid_access_token";
const REFRESH_PATH = "/auth/refresh";

/**
 * The one place that calls `fetch`: base URL, JSON, the access token and typed errors. An
 * expired access token is renewed from the refresh cookie once, and the request retried.
 */
export class ApiClient {
  private accessToken: string | null = null;
  private refreshing: Promise<boolean> | null = null;

  constructor(private readonly baseUrl: string) {}

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  async get<Answer>(path: string): Promise<Answer> {
    const response = await this.request("GET", path);
    return response.json();
  }

  async post<Answer>(path: string, body?: unknown): Promise<Answer> {
    const response = await this.request("POST", path, body);
    return response.json();
  }

  async put<Answer>(path: string, body: unknown): Promise<Answer> {
    const response = await this.request("PUT", path, body);
    return response.json();
  }

  async patch<Answer>(path: string, body: unknown): Promise<Answer> {
    const response = await this.request("PATCH", path, body);
    return response.json();
  }

  /** For endpoints that answer 204 No Content. */
  async send(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<void> {
    await this.request(method, path, body);
  }

  private async request(method: string, path: string, body?: unknown): Promise<Response> {
    const response = await this.fetchOnce(method, path, body);
    if (response.ok) return response;

    const error = await ApiError.from(response);
    if (error.code !== INVALID_ACCESS_TOKEN || !(await this.refreshAccessToken())) throw error;

    const retried = await this.fetchOnce(method, path, body);
    if (!retried.ok) throw await ApiError.from(retried);
    return retried;
  }

  /** Concurrent requests that find the token expired share one refresh. */
  private refreshAccessToken(): Promise<boolean> {
    this.refreshing ??= this.fetchOnce("POST", REFRESH_PATH)
      .then(async (response) => {
        if (!response.ok) return false;
        const session: SessionDto = await response.json();
        this.accessToken = session.accessToken;
        return true;
      })
      .finally(() => {
        this.refreshing = null;
      });
    return this.refreshing;
  }

  private fetchOnce(method: string, path: string, body?: unknown): Promise<Response> {
    const headers = new Headers();
    if (body !== undefined) headers.set("content-type", "application/json");
    if (this.accessToken) headers.set("authorization", `Bearer ${this.accessToken}`);

    return fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }
}
