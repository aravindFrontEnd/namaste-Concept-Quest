import type {
  SimulationConfig,
  SimulationEvent,
  SimulationMetrics,
  SimulationState,
} from "../../types/simulation";
import { calculateRetryDelayMs } from "../metrics/calculations";
import {
  calculateBandwidthKb,
  calculateBatteryImpact,
  calculateEstimatedCost,
  calculateRequestsPerMinute,
  calculateServerLoadPercentage,
  calculateUserSatisfaction,
  normalizedConfig,
} from "../metrics/calculations";
import { createSeededRandom, randomBetween } from "./random";

export const defaultShortPollingConfig: SimulationConfig = {
  protocol: "short-polling",
  userCount: 1,
  pollingIntervalMs: 5_000,
  networkLatencyMs: 800,
  serverCapacityPerMinute: 2_000,
  failureRate: 0.04,
  scoreChangeMinMs: 6_000,
  scoreChangeMaxMs: 14_000,
  pauseWhenHidden: false,
  preventOverlappingRequests: false,
  cancelPreviousRequest: false,
  retryStrategy: "none",
  maxRetries: 0,
  cacheDurationMs: 0,
  tabHidden: false,
  responseCaching: false,
  pollingJitter: false,
};

export function createInitialMetrics(): SimulationMetrics {
  return {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    unchangedResponses: 0,
    changedResponses: 0,
    activeRequests: 0,
    averageLatencyMs: 0,
    averageDataStalenessMs: 0,
    requestsPerMinute: 0,
    serverLoadPercentage: 0,
    bandwidthKb: 0,
    estimatedCost: 0,
    batteryImpact: 0,
    userSatisfaction: 100,
  };
}

export function createInitialSimulationState(
  seed: string,
): SimulationState {
  const random = createSeededRandom(seed);
  return {
    elapsedMs: 0,
    score: "126/3",
    serverScore: "126/3",
    scoreLastChangedAt: 0,
    lastClientUpdateAt: 0,
    lastPollAt: -Infinity,
    nextScoreChangeAt: Math.round(randomBetween(random, 6_000, 10_000)),
    requestSequence: 0,
    activeRequests: [],
    metrics: createInitialMetrics(),
    events: [
      createEvent(0, "score-changed", "Server score starts at 126/3", "info"),
    ],
    history: [],
  };
}

function createEvent(
  timestamp: number,
  type: SimulationEvent["type"],
  message: string,
  severity: SimulationEvent["severity"],
): SimulationEvent {
  return {
    id: `${timestamp}-${type}-${message.slice(0, 12)}`,
    timestamp,
    type,
    message,
    severity,
  };
}

function nextCricketScore(current: string): string {
  const [runsPart, wicketsPart] = current.split("/");
  const runs = Number(runsPart) + 1 + (Number(runsPart) % 4);
  const wickets = Math.min(9, Number(wicketsPart) + (runs % 17 === 0 ? 1 : 0));
  return `${runs}/${wickets}`;
}

export function advanceShortPollingSimulation(
  state: SimulationState,
  inputConfig: SimulationConfig,
  deltaMs: number,
  seed: string,
): SimulationState {
  const config = normalizedConfig(inputConfig);
  const random = createSeededRandom(`${seed}-${state.elapsedMs}`);
  const elapsedMs = state.elapsedMs + deltaMs;
  const events: SimulationEvent[] = [];
  let serverScore = state.serverScore;
  let scoreLastChangedAt = state.scoreLastChangedAt;
  let nextScoreChangeAt = state.nextScoreChangeAt;

  if (elapsedMs >= nextScoreChangeAt) {
    serverScore = nextCricketScore(serverScore);
    scoreLastChangedAt = elapsedMs;
    nextScoreChangeAt =
      elapsedMs +
      Math.round(
        randomBetween(random, config.scoreChangeMinMs, config.scoreChangeMaxMs),
      );
    events.push(
      createEvent(
        elapsedMs,
        "score-changed",
        `Cricket API received a real score change: ${serverScore}`,
        "success",
      ),
    );
  }

  const effectiveUserCount = config.userCount;
  const shouldPoll =
    effectiveUserCount > 0 && elapsedMs - state.lastPollAt >= config.pollingIntervalMs;
  let activeRequests = [...state.activeRequests];
  let requestSequence = state.requestSequence;
  let lastPollAt = state.lastPollAt;
  let metrics = { ...state.metrics };
  let score = state.score;
  let lastClientUpdateAt = state.lastClientUpdateAt;

  if (shouldPoll) {
    const overlapping = activeRequests.length > 0;
    lastPollAt = elapsedMs;

    if (overlapping && config.cancelPreviousRequest) {
      activeRequests = [];
      metrics.failedRequests += 1;
      events.push(
        createEvent(
          elapsedMs,
          "request-cancelled",
          "Previous request cancelled before starting a newer poll",
          "warning",
        ),
      );
    }

    if (overlapping && config.preventOverlappingRequests) {
      events.push(
        createEvent(
          elapsedMs,
          "request-cancelled",
          "Poll skipped because a request is still active",
          "warning",
        ),
      );
    } else {
      requestSequence += 1;
      metrics.totalRequests += effectiveUserCount;
      activeRequests.push({
        id: requestSequence,
        startedAt: elapsedMs,
        dueAt: elapsedMs + config.networkLatencyMs,
      });
      events.push(
        createEvent(
          elapsedMs,
          "request-started",
          `Browser sent GET /api/score request #${requestSequence}`,
          "info",
        ),
      );
    }
  }

  const completed = activeRequests.filter((request) => request.dueAt <= elapsedMs);
  activeRequests = activeRequests.filter((request) => request.dueAt > elapsedMs);

  completed.forEach((request) => {
    const overloaded =
      calculateServerLoadPercentage(
        calculateRequestsPerMinute(effectiveUserCount, config.pollingIntervalMs),
        config.serverCapacityPerMinute,
      ) >= 95;
    const failed = random() < config.failureRate || overloaded;

    if (failed) {
      metrics.failedRequests += effectiveUserCount;
      events.push(
        createEvent(
          elapsedMs,
          "response-failed",
          overloaded
            ? "Server overloaded and returned 500 errors"
            : `Request #${request.id} returned a temporary 500 error`,
          "error",
        ),
      );
      if (config.retryStrategy !== "none" && config.maxRetries > 0) {
        const delay = calculateRetryDelayMs(config.retryStrategy, 1, 1_000, random());
        events.push(
          createEvent(
            elapsedMs,
            "retry-scheduled",
            `Retry scheduled after ${(delay / 1_000).toFixed(1)} seconds`,
            "warning",
          ),
        );
      }
      return;
    }

    metrics.successfulRequests += effectiveUserCount;
    metrics.averageLatencyMs = Math.round(
      (metrics.averageLatencyMs + config.networkLatencyMs) / 2,
    );

    if (score !== serverScore) {
      score = serverScore;
      lastClientUpdateAt = elapsedMs;
      metrics.changedResponses += effectiveUserCount;
      events.push(
        createEvent(
          elapsedMs,
          "response-success",
          `200 OK: score updated to ${serverScore}`,
          "success",
        ),
      );
    } else {
      metrics.unchangedResponses += effectiveUserCount;
      events.push(
        createEvent(
          elapsedMs,
          "response-success",
          `200 OK: no change, score remains ${score}`,
          "info",
        ),
      );
    }
  });

  const requestsPerMinute = calculateRequestsPerMinute(
    effectiveUserCount,
    config.pollingIntervalMs,
  );
  const serverLoadPercentage = calculateServerLoadPercentage(
    requestsPerMinute,
    config.serverCapacityPerMinute,
  );
  const averageDataStalenessMs = Math.max(0, elapsedMs - Math.max(lastClientUpdateAt, scoreLastChangedAt));

  metrics = {
    ...metrics,
    activeRequests: activeRequests.length,
    requestsPerMinute: Math.round(requestsPerMinute),
    serverLoadPercentage: Math.round(serverLoadPercentage),
    averageDataStalenessMs: Math.round(averageDataStalenessMs),
    bandwidthKb: calculateBandwidthKb(requestsPerMinute),
    estimatedCost: calculateEstimatedCost(requestsPerMinute),
    batteryImpact: calculateBatteryImpact(requestsPerMinute, Math.max(1, config.userCount)),
    userSatisfaction: calculateUserSatisfaction(
      averageDataStalenessMs,
      serverLoadPercentage,
      metrics.failedRequests,
      Math.max(1, metrics.totalRequests),
    ),
  };

  const history = [
    ...state.history,
    {
      time: Math.round(elapsedMs / 1_000),
      requestsPerMinute: metrics.requestsPerMinute,
      serverLoadPercentage: metrics.serverLoadPercentage,
      averageDataStalenessMs: metrics.averageDataStalenessMs,
      failures: metrics.failedRequests,
    },
  ].slice(-40);

  return {
    ...state,
    elapsedMs,
    score,
    serverScore,
    scoreLastChangedAt,
    lastClientUpdateAt,
    lastPollAt,
    nextScoreChangeAt,
    requestSequence,
    activeRequests,
    metrics,
    events: [...events, ...state.events].slice(0, 80),
    history,
  };
}
