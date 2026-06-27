import { BootSequence } from "./components/BootSequence";
import { ErrorBanner } from "./components/ErrorBanner";
import { RefreshButton } from "./components/RefreshButton";
import { StatusList } from "./components/StatusList";
import { useGithubStatus } from "./hooks/useGithubStatus";

function App() {
  const { phase, data, errorMessage, lastFetched, refresh } = useGithubStatus();

  return (
    <main className="crt-screen">
      <h1 className="terminal-header">GITHUB STATUS TERMINAL</h1>
      <p className="terminal-subheader">REMOTE SYSTEM MONITOR // v1.0</p>
      <hr className="divider" />

      {phase === "idle" && (
        <p className="idle-message">PRESS "GET STATUS" TO CHECK SYSTEM HEALTH</p>
      )}

      {phase === "booting" && <BootSequence />}

      {phase === "success" && data && <StatusList components={data.components} />}

      {/* {phase === "success" && data && (
        <StatusList
          components={[
            ...data.components,
            { id: "fake-1", name: "Test Outage", status: "major_outage", description: null, position: 99 },
          ]}
        />
      )} */}

      {phase === "error" && errorMessage && (
        <ErrorBanner message={errorMessage} onRetry={refresh} />
      )}

      <div className="controls">
        <RefreshButton onClick={refresh} disabled={phase === "booting"} />
      </div>

      {lastFetched && (
        <p className="last-fetched">LAST UPDATED: {lastFetched.toLocaleTimeString()}</p>
      )}
    </main>
  );
}

export default App;