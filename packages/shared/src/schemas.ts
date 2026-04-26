import { z } from "zod";

const contextValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null()
]);

const contextSchema = z.record(z.string(), contextValueSchema).default({});

export const logLevelSchema = z.enum(["debug", "info", "warn", "error", "fatal"]);

export const logEventSchema = z.object({
  timestamp: z.string().datetime(),
  level: logLevelSchema,
  message: z.string().min(1),
  service: z.string().min(1),
  environment: z.string().min(1),
  traceId: z.string().optional(),
  context: contextSchema.optional()
});

export const metricEventSchema = z.object({
  timestamp: z.string().datetime(),
  name: z.string().min(1),
  value: z.number(),
  unit: z.string().optional(),
  service: z.string().min(1),
  environment: z.string().min(1),
  tags: contextSchema.optional()
});

export const capturedErrorSchema = z.object({
  timestamp: z.string().datetime(),
  name: z.string().min(1),
  message: z.string().min(1),
  stack: z.string().optional(),
  service: z.string().min(1),
  environment: z.string().min(1),
  context: contextSchema.optional()
});

export const ingestLogsBatchSchema = z.object({
  projectId: z.string().min(1),
  events: z.array(logEventSchema).min(1)
});

export const ingestMetricsBatchSchema = z.object({
  projectId: z.string().min(1),
  events: z.array(metricEventSchema).min(1)
});

export const ingestErrorsBatchSchema = z.object({
  projectId: z.string().min(1),
  events: z.array(capturedErrorSchema).min(1)
});

export const incidentSeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export const incidentStatusSchema = z.enum([
  "open",
  "investigating",
  "mitigated",
  "resolved",
  "ignored"
]);

export const incidentTimelineEventSchema = z.object({
  id: z.string().min(1),
  timestamp: z.string().datetime(),
  kind: z.enum(["detected", "analyzed", "action_requested", "resolved"]),
  source: z.enum(["detector", "ai", "user", "action-engine"]),
  message: z.string().min(1)
});

export const incidentSummarySchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  status: incidentStatusSchema,
  severity: incidentSeveritySchema,
  services: z.array(z.string().min(1)),
  confidence: z.number().min(0).max(1),
  startedAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const incidentDetailSchema = incidentSummarySchema.extend({
  timeline: z.array(incidentTimelineEventSchema),
  suggestedActions: z.array(z.string().min(1))
});

export const analysisResultSchema = z.object({
  incidentId: z.string().min(1),
  rootCause: z.string().min(1),
  explanation: z.string().min(1),
  confidence: z.number().min(0).max(1),
  suggestedActions: z.array(z.string().min(1)),
  riskLevel: z.enum(["low", "medium", "high"])
});

