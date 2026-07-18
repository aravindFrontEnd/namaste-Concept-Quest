import type { RetryStrategy, SimulationConfig } from "../../types/simulation";

export function calculateRequestsPerMinute(
  userCount: number,
  pollingIntervalMs: number,
): number {
  if (pollingIntervalMs <= 0) {
    return 0;
  }
  return userCount * (60_000 / pollingIntervalMs);
}

export function calculateServerLoadPercentage(
  requestsPerMinute: number,
  serverCapacityPerMinute: number,
): number {
  if (serverCapacityPerMinute <= 0) {
    return 100;
  }
  return Math.min(100, (requestsPerMinute / serverCapacityPerMinute) * 100);
}

export function calculateBandwidthKb(requestsPerMinute: number): number {
  return Math.round(requestsPerMinute * 1.7);
}

export function calculateEstimatedCost(requestsPerMinute: number): number {
  return Number(((requestsPerMinute / 1_000_000) * 0.42).toFixed(4));
}

export function calculateBatteryImpact(
  requestsPerMinute: number,
  userCount: number,
): number {
  if (userCount === 0) {
    return 0;
  }
  return Math.min(100, Math.round((requestsPerMinute / userCount) * 3.5));
}

export function calculateUserSatisfaction(
  averageDataStalenessMs: number,
  serverLoadPercentage: number,
  failedRequests: number,
  totalRequests: number,
): number {
  const freshnessPenalty = Math.min(45, averageDataStalenessMs / 350);
  const loadPenalty = Math.max(0, serverLoadPercentage - 65) * 0.5;
  const failureRate = totalRequests === 0 ? 0 : failedRequests / totalRequests;
  const failurePenalty = failureRate * 45;
  return Math.max(
    0,
    Math.round(100 - freshnessPenalty - loadPenalty - failurePenalty),
  );
}

export function calculateRetryDelayMs(
  strategy: RetryStrategy,
  attempt: number,
  baseDelayMs: number,
  randomValue = 0.5,
): number {
  if (strategy === "none") {
    return 0;
  }
  if (strategy === "fixed") {
    return baseDelayMs;
  }
  const exponential = baseDelayMs * 2 ** Math.max(0, attempt - 1);
  if (strategy === "exponential-jitter") {
    return Math.round(exponential * (0.75 + randomValue * 0.5));
  }
  return exponential;
}

export function hasRequestOverlap(
  pollingIntervalMs: number,
  networkLatencyMs: number,
): boolean {
  return networkLatencyMs > pollingIntervalMs;
}

export function normalizedConfig(config: SimulationConfig): SimulationConfig {
  const hiddenMultiplier =
    config.pauseWhenHidden && config.tabHidden ? 0 : 1;
  const cacheMultiplier = config.responseCaching ? 0.82 : 1;
  const jitterMultiplier = config.pollingJitter ? 0.96 : 1;
  const pollingIntervalMs = Math.max(
    1_000,
    Math.round(config.pollingIntervalMs / jitterMultiplier),
  );
  const serverCapacityPerMinute = Math.round(
    Math.max(1, config.serverCapacityPerMinute / cacheMultiplier),
  );

  return {
    ...config,
    userCount: Math.max(0, Math.round(config.userCount * hiddenMultiplier)),
    pollingIntervalMs,
    serverCapacityPerMinute,
    failureRate: Math.min(1, Math.max(0, config.failureRate)),
    cacheDurationMs: Math.max(0, config.cacheDurationMs),
    networkLatencyMs: Math.max(50, config.networkLatencyMs),
    scoreChangeMinMs: Math.max(1_000, config.scoreChangeMinMs),
    scoreChangeMaxMs: Math.max(
      config.scoreChangeMinMs,
      config.scoreChangeMaxMs,
    ),
  };
}
