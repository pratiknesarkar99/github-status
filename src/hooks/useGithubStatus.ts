import { useCallback, useEffect, useRef, useState } from "react";
import { fetchGithubStatus, GithubStatusError } from "../api/githubStatus";
import type { StatusSummary } from "../api/types";

type Phase = "idle" | "booting" | "success" | "error";

interface UseGithubStatusResult {
  phase: Phase;
  data: StatusSummary | null;
  errorMessage: string | null;
  lastFetched: Date | null;
  refresh: () => void;
}

export function useGithubStatus(): UseGithubStatusResult {
  const [phase, setPhase] = useState<Phase>("idle");
  const [data, setData] = useState<StatusSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  // Tracks the in-flight request so a new refresh() call can cancel
  // a stale one still waiting on the network, preventing an older
  // response from overwriting a newer one if they resolve out of order.
  const activeRequest = useRef<AbortController | null>(null);

  const refresh = useCallback(() => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;

    setPhase("booting");
    setErrorMessage(null);

    fetchGithubStatus(controller.signal)
      .then((summary) => {
        if (controller.signal.aborted) return;
        setData(summary);
        setLastFetched(new Date());
        setPhase("success");
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message =
          err instanceof GithubStatusError
            ? err.message
            : "Unexpected error while fetching status.";
        setErrorMessage(message);
        setPhase("error");
      });
  }, []);

  // Cancel any in-flight request if the component unmounts mid-fetch.
  useEffect(() => {
    return () => activeRequest.current?.abort();
  }, []);

  return { phase, data, errorMessage, lastFetched, refresh };
}
