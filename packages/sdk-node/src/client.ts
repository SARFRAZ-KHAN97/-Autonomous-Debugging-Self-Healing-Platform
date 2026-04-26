import type { CapturedError, EventContext, LogLevel } from "@selfheal/shared";

export interface MonitorClientConfig {
  apiKey: string;
  baseUrl: string;
  projectId: string;
  service: string;
  environment?: string;
  headers?: Record<string, string>;
}

export interface HttpRequestTelemetry {
  method?: string;
  route: string;
  statusCode: number;
  durationMs: number;
  context?: EventContext;
}

export class MonitorClient {
  constructor(private readonly config: MonitorClientConfig) {}

  async log(
    message: string,
    context: EventContext = {},
    level: LogLevel = "info"
  ): Promise<void> {
    await this.post("/v1/ingest/logs", {
      projectId: this.config.projectId,
      events: [
        {
          timestamp: new Date().toISOString(),
          level,
          message,
          service: this.config.service,
          environment: this.config.environment ?? "production",
          context
        }
      ]
    });
  }

  async metric(
    name: string,
    value: number,
    tags: EventContext = {},
    unit = "count"
  ): Promise<void> {
    await this.post("/v1/ingest/metrics", {
      projectId: this.config.projectId,
      events: [
        {
          timestamp: new Date().toISOString(),
          name,
          value,
          unit,
          service: this.config.service,
          environment: this.config.environment ?? "production",
          tags
        }
      ]
    });
  }

  async httpRequest(event: HttpRequestTelemetry): Promise<void> {
    const level = toLogLevel(event.statusCode);
    const method = event.method ?? "GET";

    await Promise.all([
      this.log(
        `HTTP ${event.statusCode} ${method} ${event.route} completed in ${event.durationMs}ms`,
        {
          ...event.context,
          method,
          route: event.route,
          statusCode: event.statusCode,
          latencyMs: event.durationMs
        },
        level
      ),
      this.metric(
        "response_time_ms",
        event.durationMs,
        {
          method,
          route: event.route,
          statusCode: event.statusCode
        },
        "ms"
      )
    ]);
  }

  async error(error: unknown, context: EventContext = {}): Promise<void> {
    const normalized = normalizeError(error, this.config.service, this.config.environment);

    await this.post("/v1/ingest/errors", {
      projectId: this.config.projectId,
      events: [
        {
          ...normalized,
          context
        }
      ]
    });
  }

  private async post(path: string, payload: unknown): Promise<void> {
    const response = await fetch(`${this.normalizedBaseUrl}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.config.apiKey}`,
        ...this.config.headers
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(
        `Monitor client request failed with ${response.status} ${response.statusText}`
      );
    }
  }

  private get normalizedBaseUrl() {
    return this.config.baseUrl.replace(/\/$/, "");
  }
}

function normalizeError(
  error: unknown,
  service: string,
  environment = "production"
): CapturedError {
  if (error instanceof Error) {
    return {
      timestamp: new Date().toISOString(),
      name: error.name,
      message: error.message,
      stack: error.stack,
      service,
      environment
    };
  }

  return {
    timestamp: new Date().toISOString(),
    name: "UnknownError",
    message: typeof error === "string" ? error : "Unknown error payload",
    service,
    environment
  };
}

export function createMonitor(config: MonitorClientConfig) {
  return new MonitorClient(config);
}

function toLogLevel(statusCode: number): LogLevel {
  if (statusCode >= 500) {
    return "error";
  }

  if (statusCode >= 400) {
    return "warn";
  }

  return "info";
}
