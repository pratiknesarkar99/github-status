import { useEffect, useState } from "react";

const BOOT_LINES = [
    "INITIALIZING CONNECTION...",
    "ESTABLISHING LINK TO GITHUBSTATUS.COM...",
    "FETCHING STATUS PAYLOAD...",
    "PARSING RESPONSE...",
];

interface BootSequenceProps {
    /** Called once all boot lines have been revealed, in case caller wants to sync timing. */
    onComplete?: () => void;
}

export function BootSequence({ onComplete }: BootSequenceProps) {
    const [visibleLines, setVisibleLines] = useState(1);

    useEffect(() => {
        if (visibleLines >= BOOT_LINES.length) {
            onComplete?.();
            return;
        }
        const timer = setTimeout(() => {
            setVisibleLines((count) => count + 1);
        }, 380);
        return () => clearTimeout(timer);
    }, [visibleLines, onComplete]);

    return (
        <div className="boot-sequence" role="status" aria-live="polite">
            {BOOT_LINES.slice(0, visibleLines).map((line, index) => (
                <p key={line} className="boot-line">
                    {line}
                    {index === visibleLines - 1 && <span className="cursor-blink">_</span>}
                </p>
            ))}
        </div>
    );
}