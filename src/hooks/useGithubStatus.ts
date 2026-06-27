import { useCallback, useState } from "react";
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

    const refresh = useCallback(() => {
        setPhase("booting");
        setErrorMessage(null);

        fetchGithubStatus()
            .then((summary) => {
                setData(summary);
                setLastFetched(new Date());
                setPhase("success");
            })
            .catch((err) => {
                const message =
                    err instanceof GithubStatusError
                        ? err.message
                        : "Unexpected error while fetching status.";
                setErrorMessage(message);
                setPhase("error");
            });
    }, []);

    return { phase, data, errorMessage, lastFetched, refresh };
}