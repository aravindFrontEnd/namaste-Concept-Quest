import { describe, expect, it } from "vitest";
import {
  calculateRequestsPerMinute,
  calculateRetryDelayMs,
  calculateServerLoadPercentage,
  hasRequestOverlap,
} from "../src/simulation/metrics/calculations";
import {
  advanceShortPollingSimulation,
  createInitialSimulationState,
  defaultShortPollingConfig,
} from "../src/simulation/engine/shortPollingEngine";
import { evaluateShortPollingLevel } from "../src/simulation/scoring/shortPollingScoring";
import { shortPollingLevels } from "../src/features/short-polling/content/levels";

describe("simulation calculations", () => {
  it("calculates requests per minute from users and polling interval", () => {
    expect(calculateRequestsPerMinute(10_000, 5_000)).toBe(120_000);
  });

  it("caps server load at 100 percent", () => {
    expect(calculateServerLoadPercentage(120_000, 60_000)).toBe(100);
  });

  it("detects polling request overlap", () => {
    expect(hasRequestOverlap(3_000, 7_000)).toBe(true);
    expect(hasRequestOverlap(5_000, 800)).toBe(false);
  });

  it("calculates exponential backoff and jitter", () => {
    expect(calculateRetryDelayMs("exponential", 4, 1_000)).toBe(8_000);
    expect(calculateRetryDelayMs("exponential-jitter", 2, 1_000, 1)).toBe(2_500);
  });
});

describe("short polling engine", () => {
  it("starts polling and records a request event", () => {
    const initial = createInitialSimulationState("MATCH-2026-TEST");
    const next = advanceShortPollingSimulation(
      initial,
      { ...defaultShortPollingConfig, pollingIntervalMs: 5_000 },
      5_000,
      "MATCH-2026-TEST",
    );

    expect(next.metrics.totalRequests).toBe(1);
    expect(next.events[0].type).toBe("request-started");
  });

  it("cancels outdated requests when configured", () => {
    const config = {
      ...defaultShortPollingConfig,
      pollingIntervalMs: 3_000,
      networkLatencyMs: 7_000,
      cancelPreviousRequest: true,
    };
    const first = advanceShortPollingSimulation(
      createInitialSimulationState("MATCH-2026-CANCEL"),
      config,
      3_000,
      "MATCH-2026-CANCEL",
    );
    const second = advanceShortPollingSimulation(first, config, 3_000, "MATCH-2026-CANCEL");

    expect(second.events.some((event) => event.type === "request-cancelled")).toBe(true);
  });

  it("marks level one complete after required polling outcomes", () => {
    const level = shortPollingLevels[0];
    const result = evaluateShortPollingLevel(level, level.initialConfig, {
      totalRequests: 4,
      successfulRequests: 4,
      failedRequests: 0,
      unchangedResponses: 2,
      changedResponses: 1,
      activeRequests: 0,
      averageLatencyMs: 800,
      averageDataStalenessMs: 3_000,
      requestsPerMinute: 12,
      serverLoadPercentage: 1,
      bandwidthKb: 20,
      estimatedCost: 0.0001,
      batteryImpact: 10,
      userSatisfaction: 98,
    });

    expect(result.complete).toBe(true);
    expect(result.score).toBeGreaterThanOrEqual(80);
  });
});
