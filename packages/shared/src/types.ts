export type EventContextValue = string | number | boolean | null;
export type EventContext = Record<string, EventContextValue>;

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export interface LogEvent {
  timestamp: string;
  level: LogLevel;
  message: string;
  service: string;
  environment: string;
  traceId?: string;
  context?: EventContext;
}

export interface MetricEvent {
  timestamp: string;
  name: string;
  value: number;
  unit?: string;
  service: string;
  environment: string;
  tags?: EventContext;
}

export interface CapturedError {
  timestamp: string;
  name: string;
  message: string;
  stack?: string;
  service: string;
  environment: string;
  context?: EventContext;
}

export interface IngestBatch<TEvent> {
  projectId: string;
  events: TEvent[];
}

export type IncidentSeverity = "low" | "medium" | "high" | "critical";
export type IncidentStatus =
  | "open"
  | "investigating"
  | "mitigated"
  | "resolved"
  | "ignored";

export interface IncidentSummary {
  id: string;
  projectId: string;
  title: string;
  summary: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  services: string[];
  confidence: number;
  startedAt: string;
  updatedAt: string;
}

export interface IncidentTimelineEvent {
  id: string;
  timestamp: string;
  kind: "detected" | "analyzed" | "action_requested" | "resolved";
  source: "detector" | "ai" | "user" | "action-engine";
  message: string;
}

export interface IncidentDetail extends IncidentSummary {
  timeline: IncidentTimelineEvent[];
  suggestedActions: string[];
}

export interface AnalysisResult {
  incidentId: string;
  rootCause: string;
  explanation: string;
  confidence: number;
  suggestedActions: string[];
  riskLevel: "low" | "medium" | "high";
}

