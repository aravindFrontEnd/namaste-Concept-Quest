import type {
  ArcadeLevelDefinition,
  SimulationConfig,
  SimulationMetrics,
} from "../../types/simulation";
import { hasRequestOverlap } from "../metrics/calculations";

export interface CompletionResult {
  complete: boolean;
  score: number;
  feedback: string[];
}

export function evaluateShortPollingLevel(
  level: ArcadeLevelDefinition,
  config: SimulationConfig,
  metrics: SimulationMetrics,
): CompletionResult {
  const feedback: string[] = [];
  let complete = false;
  let score = 55;

  if (metrics.changedResponses > 0) {
    score += 10;
  }
  if (metrics.unchangedResponses > 0) {
    score += 5;
  }
  if (metrics.serverLoadPercentage < 70) {
    score += 10;
  }
  if (metrics.averageDataStalenessMs < 6_000) {
    score += 10;
  }
  if (config.pauseWhenHidden) {
    score += 5;
  }
  if (config.preventOverlappingRequests || config.cancelPreviousRequest) {
    score += 5;
  }
  if (config.retryStrategy === "exponential-jitter" && config.maxRetries > 0) {
    score += 5;
  }

  if (level.id === "level-1") {
    complete =
      config.pollingIntervalMs === 5_000 &&
      metrics.successfulRequests >= 3 &&
      metrics.changedResponses > 0 &&
      metrics.unchangedResponses >= 2;
  } else if (level.id === "level-2") {
    complete =
      metrics.averageDataStalenessMs < 6_000 &&
      metrics.serverLoadPercentage < 70 &&
      metrics.userSatisfaction > 75;
  } else if (level.id === "level-3") {
    complete =
      config.userCount >= 10_000 &&
      metrics.serverLoadPercentage < 80 &&
      metrics.averageDataStalenessMs < 12_000 &&
      (config.pauseWhenHidden || config.responseCaching || config.pollingJitter);
  } else if (level.id === "level-4") {
    complete = config.tabHidden && config.pauseWhenHidden && metrics.requestsPerMinute === 0;
  } else if (level.id === "level-5") {
    complete =
      hasRequestOverlap(config.pollingIntervalMs, config.networkLatencyMs) &&
      (config.preventOverlappingRequests || config.cancelPreviousRequest);
  } else if (level.id === "level-6") {
    complete =
      config.failureRate >= 0.2 &&
      config.retryStrategy === "exponential-jitter" &&
      config.maxRetries >= 3;
  } else {
    complete =
      metrics.userSatisfaction >= 75 &&
      metrics.serverLoadPercentage <= 85 &&
      config.pauseWhenHidden &&
      config.retryStrategy === "exponential-jitter";
  }

  if (config.pollingIntervalMs <= 1_000) {
    feedback.push("Your one-second polling interval kept data fresh but generated excessive traffic.");
  }
  if (config.pauseWhenHidden) {
    feedback.push("Pausing hidden tabs reduced unnecessary background requests.");
  }
  if (config.retryStrategy === "exponential-jitter") {
    feedback.push("Jitter prevented synchronized retries during API recovery.");
  }
  if (hasRequestOverlap(config.pollingIntervalMs, config.networkLatencyMs) && !config.preventOverlappingRequests && !config.cancelPreviousRequest) {
    feedback.push("Outdated requests can overwrite newer data when slow responses overlap.");
  }
  if (config.pollingIntervalMs >= 15_000) {
    feedback.push("Your polling interval may be too large for a live-score experience.");
  }

  return {
    complete,
    score: Math.min(100, Math.max(0, Math.round(score))),
    feedback,
  };
}
