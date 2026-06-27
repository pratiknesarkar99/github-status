interface RefreshButtonProps {
    onClick: () => void;
    disabled?: boolean;
}

export function RefreshButton({ onClick, disabled }: RefreshButtonProps) {
    return (
        <button className="retro-button" onClick={onClick} disabled={disabled}>
            {disabled ? "FETCHING..." : "GET STATUS"}
        </button>
    );
}