import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In a real production app this would report to an error tracking
    // service (Sentry, etc). Logged here since this is a portfolio project.
    console.error("GitHub Status Terminal crashed:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="crt-screen">
          <h1 className="terminal-header">SYSTEM FAULT</h1>
          <p className="error-banner" role="alert">
            !! UNEXPECTED ERROR !!
            <br />
            <span className="error-detail">
              Something broke outside the normal fetch error handling.
            </span>
          </p>
          <div className="controls">
            <button className="retro-button" onClick={this.handleReload}>
              RELOAD
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
