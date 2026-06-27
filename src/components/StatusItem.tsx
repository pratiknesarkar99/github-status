import type { StatusComponent } from "../api/types";

const STATUS_LABEL: Record<StatusComponent["status"], string> = {
    operational: "OK",
    degraded_performance: "DEGRADED",
    partial_outage: "PARTIAL OUTAGE",
    major_outage: "MAJOR OUTAGE",
    under_maintenance: "MAINTENANCE",
};

const STATUS_CLASS: Record<StatusComponent["status"], string> = {
    operational: "status-ok",
    degraded_performance: "status-degraded",
    partial_outage: "status-outage",
    major_outage: "status-outage status-critical",
    under_maintenance: "status-maintenance",
};

interface StatusItemProps {
    component: StatusComponent;
}

export function StatusItem({ component }: StatusItemProps) {
    const label = STATUS_LABEL[component.status] ?? component.status.toUpperCase();
    const statusClass = STATUS_CLASS[component.status] ?? "";
    const dotCount = Math.max(4, 40 - component.name.length);

    return (
        <div className={`status-row ${statusClass}`}>
            <span className="status-name">{component.name.toUpperCase()}</span>
            <span className="status-dots" aria-hidden="true">
                {".".repeat(dotCount)}
            </span>
            <span className="status-bracket">
                [<span className="status-label">{label}</span>]
            </span>
        </div>
    );
}