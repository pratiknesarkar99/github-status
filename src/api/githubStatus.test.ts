import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchGithubStatus, GithubStatusError } from "./githubStatus";

const VALID_PAYLOAD = {
  page: { id: "abc", name: "GitHub", url: "https://githubstatus.com", updated_at: "now" },
  status: { description: "All Systems Operational", indicator: "none" },
  components: [
    { id: "1", name: "Git Operations", status: "operational", description: null, position: 1 },
  ],
};

describe("fetchGithubStatus", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns parsed data on a valid response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => VALID_PAYLOAD,
      })
    );

    const result = await fetchGithubStatus();
    expect(result.components[0].name).toBe("Git Operations");
  });

  it("throws GithubStatusError when fetch rejects (network failure)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network down")));

    await expect(fetchGithubStatus()).rejects.toBeInstanceOf(GithubStatusError);
    await expect(fetchGithubStatus()).rejects.toThrow("Could not reach GitHub status service.");
  });

  it("throws GithubStatusError on a non-2xx response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: "Internal Server Error" })
    );

    await expect(fetchGithubStatus()).rejects.toThrow(/returned 500/);
  });

  it("throws GithubStatusError when the response body isn't JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError("Unexpected token");
        },
      })
    );

    await expect(fetchGithubStatus()).rejects.toThrow("Status response was not valid JSON.");
  });

  it("throws GithubStatusError when the payload shape is wrong", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ unexpected: "shape" }),
      })
    );

    await expect(fetchGithubStatus()).rejects.toThrow(
      "Status response did not match the expected shape."
    );
  });

  it("re-throws AbortError unchanged so callers can detect cancellation", async () => {
    const abortError = new DOMException("aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    await expect(fetchGithubStatus()).rejects.toBe(abortError);
  });
});
