import { useState } from "react";
import { BootSequence } from "./components/BootSequence";
import { ErrorBanner } from "./components/ErrorBanner";
import { RefreshButton } from "./components/RefreshButton";
import { StatusList } from "./components/StatusList";
import { useGithubStatus } from "./hooks/useGithubStatus";

function App() {
  const { phase, data, errorMessage, lastFetched, refresh } = useGithubStatus();

  // Whether the boot animation has finished playing through. Tracked
  // separately from the fetch's own success/error state so the two
  // can resolve independently: a fast network shouldn't truncate the
  // animation, and a slow network shouldn't leave it stalled, it just
  // holds on the last line until the real result is ready.
  const [bootAnimationDone, setBootAnimationDone] = useState(false);

  const handleRefresh = () => {
    setBootAnimationDone(false);
    refresh();
  };

  const fetchSettled = phase === "success" || phase === "error";
  const showBootSequence = phase === "booting" || (fetchSettled && !bootAnimationDone);
  const showResult = fetchSettled && bootAnimationDone;

  return (
    <main className="crt-screen">
      <h1 className="terminal-header">GITHUB STATUS TERMINAL</h1>
      <p className="terminal-subheader">REMOTE SYSTEM MONITOR // v1.0</p>
      <hr className="divider" />

      {phase === "idle" && (
        <p className="idle-message">PRESS "GET STATUS" TO CHECK SYSTEM HEALTH</p>
      )}

      {showBootSequence && <BootSequence onComplete={() => setBootAnimationDone(true)} />}

      {showResult && phase === "success" && data && (
        <StatusList components={data.components} />
      )}

      {showResult && phase === "error" && errorMessage && (
        <ErrorBanner message={errorMessage} onRetry={handleRefresh} />
      )}

      <div className="controls">
        <RefreshButton onClick={handleRefresh} disabled={phase === "booting"} />
      </div>

      {lastFetched && (
        <p className="last-fetched">LAST UPDATED: {lastFetched.toLocaleTimeString()}</p>
      )}
    </main>
  );
}

export default App;
