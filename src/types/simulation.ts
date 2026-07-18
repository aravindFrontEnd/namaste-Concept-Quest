export type ProtocolType =
  | "short-polling"
  | "long-polling"
  | "sse"
  | "websocket"
  | "webhook";

export type RetryStrategy =
  | "none"
  | "fixed"
  | "exponential"
  | "exponential-jitter";

export interface SimulationConfig {
  protocol: ProtocolType;
  userCount: number;
  pollingIntervalMs: number;
  networkLatencyMs: number;
  serverCapacityPerMinute: number;
  failureRate: number;
  scoreChangeMinMs: number;
  scoreChangeMaxMs: number;
  pauseWhenHidden: boolean;
  preventOverlappingRequests: boolean;
  cancelPreviousRequest: boolean;
  retryStrategy: RetryStrategy;
  maxRetries: number;
  cacheDurationMs: number;
  tabHidden: boolean;
  responseCaching: boolean;
  pollingJitter: boolean;
}

export interface SimulationMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  unchangedResponses: number;
  changedResponses: number;
  activeRequests: number;
  averageLatencyMs: number;
  averageDataStalenessMs: number;
  requestsPerMinute: number;
  serverLoadPercentage: number;
  bandwidthKb: number;
  estimatedCost: number;
  batteryImpact: number;
  userSatisfaction: number;
}

export type SimulationEventType =
  | "request-started"
  | "response-success"
  | "response-failed"
  | "score-changed"
  | "request-cancelled"
  | "retry-scheduled"
  | "server-overloaded"
  | "tab-hidden"
  | "tab-visible";

export interface SimulationEvent {
  id: string;
  timestamp: number;
  type: SimulationEventType;
  message: string;
  severity: "info" | "success" | "warning" | "error";
}

export interface MetricSnapshot {
  time: number;
  requestsPerMinute: number;
  serverLoadPercentage: number;
  averageDataStalenessMs: number;
  failures: number;
}

export interface SimulationState {
  elapsedMs: number;
  score: string;
  serverScore: string;
  scoreLastChangedAt: number;
  lastClientUpdateAt: number;
  lastPollAt: number;
  nextScoreChangeAt: number;
  requestSequence: number;
  activeRequests: Array<{ id: number; startedAt: number; dueAt: number }>;
  metrics: SimulationMetrics;
  events: SimulationEvent[];
  history: MetricSnapshot[];
}

export interface ObjectiveDefinition {
  id: string;
  label: string;
}

export interface ArcadeLevelDefinition {
  id: string;
  title: string;
  mission: string;
  briefing: string;
  objectives: ObjectiveDefinition[];
  initialConfig: SimulationConfig;
  rewards: {
    xp: number;
    achievement?: string;
  };
  conceptSummary: string;
  difficulty: "Beginner" | "Intermediate" | "Production";
}
