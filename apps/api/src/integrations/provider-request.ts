import { setTimeout as sleep } from "node:timers/promises";
import type { z } from "zod";
import { ProviderAuthError, ProviderError } from "./accounting-adapter.js";
import { PROVIDER_BACKOFF_MS, PROVIDER_RETRIES } from "./integrations.constants.js";

const TOO_MANY_REQUESTS = 429;
const REFUSED_STATUSES = [400, 401, 403];

/** Retry-After in seconds when the provider sent one, else a doubling backoff. */
function retryDelayMs(response: Response, attempt: number): number {
  const retryAfter = response.headers.get("retry-after");
  return retryAfter === null ? PROVIDER_BACKOFF_MS * 2 ** attempt : Number(retryAfter) * 1000;
}

/**
 * Calls a provider's API and checks the answer's shape. A 429 is retried after the provider's
 * Retry-After; a refusal is a ProviderAuthError and anything else unexpected a ProviderError.
 */
export async function providerRequest<T>(
  url: string,
  init: RequestInit,
  schema: z.ZodType<T>,
): Promise<T> {
  const host = new URL(url).host;
  let response = await fetch(url, init);
  for (
    let attempt = 0;
    response.status === TOO_MANY_REQUESTS && attempt < PROVIDER_RETRIES;
    attempt += 1
  ) {
    await sleep(retryDelayMs(response, attempt));
    response = await fetch(url, init);
  }

  if (REFUSED_STATUSES.includes(response.status)) {
    throw new ProviderAuthError(`${host} refused the request (${response.status})`);
  }
  if (!response.ok) throw new ProviderError(`${host} answered ${response.status}`);

  const answer = schema.safeParse(await response.json());
  if (!answer.success) throw new ProviderError(`${host} answered in an unexpected shape`);
  return answer.data;
}
