import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useGithubStatus } from "./useGithubStatus";
import * as githubStatusApi from "../api/githubStatus";

const VALID_PAYLOAD = {
  page: { id: "abc", name: "GitHub", url: "https://githubstatus.com", updated_at: "now" },
  status: { description: "All Systems Operational", indicator: "none" as const },
  components: [
    { id: "1", name: "Git Operations", status: "operational" as const, description: null, position: 1 },
  ],
};

describe("useGithubStatus", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("starts idle and transitions to success on refresh", async () => {
    vi.spyOn(githubStatusApi, "fetchGithubStatus").mockResolvedValue(VALID_PAYLOAD);

    const { result } = renderHook(() => useGithubStatus());
    expect(result.current.phase).toBe("idle");

    act(() => {
      result.current.refresh();
    });
    expect(result.current.phase).toBe("booting");

    await waitFor(() => expect(result.current.phase).toBe("success"));
    expect(result.current.data?.components[0].name).toBe("Git Operations");
    expect(result.current.lastFetched).not.toBeNull();
  });

  it("transitions to error when the fetch rejects", async () => {
    vi.spyOn(githubStatusApi, "fetchGithubStatus").mockRejectedValue(
      new githubStatusApi.GithubStatusError("Could not reach GitHub status service.")
    );

    const { result } = renderHook(() => useGithubStatus());

    act(() => {
      result.current.refresh();
    });

    await waitFor(() => expect(result.current.phase).toBe("error"));
    expect(result.current.errorMessage).toBe("Could not reach GitHub status service.");
  });

  it("ignores a stale request when refresh is called again before it resolves", async () => {
    // First call resolves slowly, second call resolves fast. The hook
    // should land on the second (newer) result, not the first.
    const slow = new Promise((resolve) => setTimeout(() => resolve(VALID_PAYLOAD), 50));
    const fastPayload = { ...VALID_PAYLOAD, components: [
      { id: "2", name: "API Requests", status: "operational" as const, description: null, position: 1 },
    ]};

    vi.spyOn(githubStatusApi, "fetchGithubStatus")
      .mockImplementationOnce(() => slow as Promise<typeof VALID_PAYLOAD>)
      .mockResolvedValueOnce(fastPayload);

    const { result } = renderHook(() => useGithubStatus());

    act(() => {
      result.current.refresh();
    });
    act(() => {
      result.current.refresh();
    });

    await waitFor(() => expect(result.current.phase).toBe("success"));
    expect(result.current.data?.components[0].name).toBe("API Requests");
  });
});
