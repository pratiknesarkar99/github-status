interface ErrorBannerProps {
    message: string;
    onRetry: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
    return (
        <div className="error-banner" role="alert">
            <p>!! CONNECTION FAILED !!</p>
            <p className="error-detail">{message}</p>
            <button className="retro-button" onClick={onRetry}>
                RETRY
            </button>
        </div>
    );
}