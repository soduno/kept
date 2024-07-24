const UNKNOWN_ERROR = "request_failed";

/** A non-2xx answer from the API; `code` is the API's error message, like "email_taken". */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
    this.name = "ApiError";
  }

  static async from(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null);
    const code =
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : UNKNOWN_ERROR;
    return new ApiError(response.status, code);
  }
}
