import type { StatusSummary } from "./types";

const STATUS_ENDPOINT = "https://www.githubstatus.com/api/v2/summary.json";

export class GithubStatusError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "GithubStatusError";
    this.cause = cause;
  }
}

/**
 * Fetches the current GitHub status summary.
 * Throws GithubStatusError on network failure, non-2xx response,
 * or a payload that doesn't match the expected shape.
 *
 * Accepts an optional AbortSignal so callers can cancel an in-flight
 * request (e.g. if the user triggers a new fetch before the previous
 * one resolves, preventing a stale response from overwriting a newer one).
 */
export async function fetchGithubStatus(signal?: AbortSignal): Promise<StatusSummary> {
  let response: Response;

  try {
    response = await fetch(STATUS_ENDPOINT, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    // Network failure, DNS issue, CORS block, offline, etc.
    throw new GithubStatusError("Could not reach GitHub status service.", err);
  }

  if (!response.ok) {
    throw new GithubStatusError(
      `GitHub status service returned ${response.status} ${response.statusText}.`
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (err) {
    throw new GithubStatusError("Status response was not valid JSON.", err);
  }

  if (!isStatusSummary(data)) {
    throw new GithubStatusError("Status response did not match the expected shape.");
  }

  return data;
}

// Minimal runtime shape guard. We don't need a full schema validator (zod, etc.)
// for a payload this small and stable, but we do need to fail loudly if the
// API changes shape instead of silently rendering garbage.
function isStatusSummary(data: unknown): data is StatusSummary {
  if (typeof data !== "object" || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    Array.isArray(candidate.components) &&
    typeof candidate.status === "object" &&
    candidate.status !== null
  );
}
