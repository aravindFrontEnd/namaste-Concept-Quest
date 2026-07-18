import type { ArcadeLevelDefinition } from "../../../types/simulation";
import { defaultShortPollingConfig } from "../../../simulation/engine/shortPollingEngine";

export const shortPollingLevels: ArcadeLevelDefinition[] = [
  {
    id: "level-1",
    title: "Wake Up the Scoreboard",
    mission:
      "The scoreboard is frozen. Ask the cricket server for the latest score every five seconds.",
    briefing:
      "The browser does not automatically know when the cricket score changes. Configure it to ask the API at a fixed interval.",
    objectives: [
      { id: "interval", label: "Select a 5 second polling interval" },
      { id: "start", label: "Start polling" },
      { id: "changed", label: "Receive one changed response" },
      { id: "unchanged", label: "Receive at least two unchanged responses" },
    ],
    initialConfig: { ...defaultShortPollingConfig, pollingIntervalMs: 5_000 },
    rewards: { xp: 100, achievement: "First Request" },
    conceptSummary:
      "Short polling means the browser repeatedly asks the server for new information at a fixed interval.",
    difficulty: "Beginner",
  },
  {
    id: "level-2",
    title: "The Interval Challenge",
    mission: "Keep the score fresh without overloading the server.",
    briefing:
      "Shorter intervals improve freshness and cost more. Longer intervals reduce traffic but make the UI stale.",
    objectives: [
      { id: "fresh", label: "Keep data freshness below 6 seconds" },
      { id: "load", label: "Keep server load below 70%" },
      { id: "satisfaction", label: "Keep user satisfaction above 75%" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      userCount: 1_000,
      pollingIntervalMs: 5_000,
      serverCapacityPerMinute: 20_000,
    },
    rewards: { xp: 120, achievement: "Polling Apprentice" },
    conceptSummary:
      "Polling interval is a tradeoff between freshness, server load, bandwidth, battery and cost.",
    difficulty: "Beginner",
  },
  {
    id: "level-3",
    title: "The Stadium Rush",
    mission: "Ten users worked well. Now 10,000 fans have opened the scoreboard.",
    briefing:
      "At scale, harmless intervals multiply into large request volumes. Use aggregation-friendly optimizations.",
    objectives: [
      { id: "scale", label: "Simulate at least 10,000 users" },
      { id: "load", label: "Keep server load below 80%" },
      { id: "optimization", label: "Enable caching, hidden-tab pause or jitter" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      userCount: 10_000,
      pollingIntervalMs: 10_000,
      serverCapacityPerMinute: 90_000,
    },
    rewards: { xp: 150, achievement: "Traffic Controller" },
    conceptSummary:
      "Short polling traffic is user count multiplied by requests per user. Big audiences need load controls.",
    difficulty: "Intermediate",
  },
  {
    id: "level-4",
    title: "The Hidden Tab Problem",
    mission:
      "Users opened the scoreboard and moved to another browser tab. The app continues polling unnecessarily.",
    briefing:
      "Polling should often pause when the page is hidden and resume when the page is visible again.",
    objectives: [
      { id: "hidden", label: "Set the simulated tab to hidden" },
      { id: "pause", label: "Enable pause when tab is hidden" },
      { id: "waste", label: "Reduce hidden-tab requests to zero" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      userCount: 2_500,
      pollingIntervalMs: 5_000,
      tabHidden: true,
    },
    rewards: { xp: 140, achievement: "Hidden Tab Hunter" },
    conceptSummary:
      "The Page Visibility API can help stop intervals that no longer benefit the user.",
    difficulty: "Intermediate",
  },
  {
    id: "level-5",
    title: "Request Collision",
    mission:
      "The network is slow. A new polling request starts before the previous request finishes.",
    briefing:
      "Overlapping requests can waste network work and allow old responses to replace newer data.",
    objectives: [
      { id: "latency", label: "Set latency high enough to overlap requests" },
      { id: "solution", label: "Skip active polls or cancel outdated requests" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      pollingIntervalMs: 3_000,
      networkLatencyMs: 7_000,
    },
    rewards: { xp: 160, achievement: "Race Condition Resolver" },
    conceptSummary:
      "Use an in-flight guard or AbortController so stale requests cannot pile up.",
    difficulty: "Intermediate",
  },
  {
    id: "level-6",
    title: "Server Failure Boss Battle",
    mission:
      "The cricket API is failing. Thousands of browsers retry immediately.",
    briefing:
      "Retry storms happen when every client retries at the same cadence after a failure.",
    objectives: [
      { id: "failure", label: "Simulate API failures" },
      { id: "backoff", label: "Use exponential backoff with jitter" },
      { id: "limit", label: "Set a maximum retry count" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      userCount: 8_000,
      pollingIntervalMs: 5_000,
      failureRate: 0.28,
      serverCapacityPerMinute: 70_000,
    },
    rewards: { xp: 200, achievement: "Retry Storm Survivor" },
    conceptSummary:
      "Exponential backoff slows retries and jitter prevents every browser from retrying at the same moment.",
    difficulty: "Production",
  },
  {
    id: "final",
    title: "The Live Match Production Launch",
    mission: "Launch the live scoreboard for 25,000 active users.",
    briefing:
      "Score changes, hidden tabs, variable latency, failures and out-of-order responses all happen together.",
    objectives: [
      { id: "freshness", label: "Balance freshness with load" },
      { id: "reliability", label: "Handle failures without a retry storm" },
      { id: "production", label: "Use production controls together" },
    ],
    initialConfig: {
      ...defaultShortPollingConfig,
      userCount: 25_000,
      pollingIntervalMs: 8_000,
      networkLatencyMs: 1_500,
      failureRate: 0.08,
      scoreChangeMinMs: 6_000,
      scoreChangeMaxMs: 20_000,
      serverCapacityPerMinute: 220_000,
      tabHidden: true,
    },
    rewards: { xp: 300, achievement: "Short Polling Master" },
    conceptSummary:
      "Production polling combines interval tuning, visibility handling, overlap protection, retry strategy and caching.",
    difficulty: "Production",
  },
];
