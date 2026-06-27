import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusItem } from "./StatusItem";
import type { StatusComponent } from "../api/types";

function makeComponent(overrides: Partial<StatusComponent>): StatusComponent {
  return {
    id: "1",
    name: "Git Operations",
    status: "operational",
    description: null,
    position: 1,
    ...overrides,
  };
}

describe("StatusItem", () => {
  it("renders an operational component with the OK label", () => {
    render(<StatusItem component={makeComponent({})} />);
    expect(screen.getByText("GIT OPERATIONS")).toBeInTheDocument();
    expect(screen.getByText("OK")).toBeInTheDocument();
  });

  it("renders a major outage with the correct label and critical class", () => {
    const { container } = render(
      <StatusItem component={makeComponent({ status: "major_outage" })} />
    );
    expect(screen.getByText("MAJOR OUTAGE")).toBeInTheDocument();
    expect(container.querySelector(".status-critical")).not.toBeNull();
  });

  it("renders degraded performance with the amber-mapped class, not critical", () => {
    const { container } = render(
      <StatusItem component={makeComponent({ status: "degraded_performance" })} />
    );
    expect(screen.getByText("DEGRADED")).toBeInTheDocument();
    expect(container.querySelector(".status-degraded")).not.toBeNull();
    expect(container.querySelector(".status-critical")).toBeNull();
  });
});
