import type { StatusComponent } from "../api/types";
import { StatusItem } from "./StatusItem";

interface StatusListProps {
    components: StatusComponent[];
}

export function StatusList({ components }: StatusListProps) {
    const sorted = [...components].sort((a, b) => a.position - b.position);

    return (
        <div className="status-list">
            {sorted.map((component) => (
                <StatusItem key={component.id} component={component} />
            ))}
        </div>
    );
}