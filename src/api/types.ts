// Shape of the response from https://www.githubstatus.com/api/v2/summary.json
// This is a public Atlassian Statuspage API, not scraped HTML.

export type ComponentStatus =
  | "operational"
  | "degraded_performance"
  | "partial_outage"
  | "major_outage"
  | "under_maintenance";

export interface StatusComponent {
  id: string;
  name: string;
  status: ComponentStatus;
  description: string | null;
  position: number;
}

export interface StatuspageIndicator {
  description: string;
  indicator: "none" | "minor" | "major" | "critical";
}

export interface StatusSummary {
  page: {
    id: string;
    name: string;
    url: string;
    updated_at: string;
  };
  status: StatuspageIndicator;
  components: StatusComponent[];
}
