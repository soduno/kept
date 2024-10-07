import { API_ERROR_FALLBACK, API_ERROR_MESSAGES } from "@/constants/api/api.constants";
import { ApiError } from "@/lib/api/api-error";

/** The Danish sentence a form shows for a failed request. */
export function apiErrorMessage(error: Error): string {
  if (error instanceof ApiError) return API_ERROR_MESSAGES[error.code] ?? API_ERROR_FALLBACK;
  return API_ERROR_FALLBACK;
}
