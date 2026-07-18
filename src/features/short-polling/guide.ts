import type {
  ArcadeLevelDefinition,
  SimulationConfig,
  SimulationMetrics,
} from "../../types/simulation";

export interface GuideStep {
  title: string;
  coach: string;
  action: string;
}

export function getGuideStep(
  level: ArcadeLevelDefinition,
  config: SimulationConfig,
  metrics: SimulationMetrics,
  complete: boolean,
): GuideStep {
  if (complete) {
    return {
      title: "Goal!",
      coach: "Clean run. The scoreboard stayed alive and the server survived.",
      action: "Open the score card or jump to the next level.",
    };
  }

  if (level.id === "level-1") {
    if (config.pollingIntervalMs !== 5_000) {
      return {
        title: "Set the timer",
        coach: "The scoreboard is asleep. Set the timer coin to 5 seconds.",
        action: "Move the polling timer to 5s.",
      };
    }
    if (metrics.totalRequests === 0) {
      return {
        title: "Wake the phone",
        coach: "Now make the phone ask the server for the score.",
        action: "Press Start.",
      };
    }
    if (metrics.changedResponses === 0) {
      return {
        title: "Keep running",
        coach: "Packets are moving. Wait until the server has a new cricket score.",
        action: "Collect one score update.",
      };
    }
    return {
      title: "Collect no-change coins",
      coach: "Short polling also gets replies when nothing changed. Catch two of those.",
      action: "Get two no-change replies.",
    };
  }

  if (level.id === "level-2") {
    return {
      title: "Balance the meter",
      coach: "Fresh score is good. Burning the server is not. Tune the timer until all gauges glow.",
      action: "Fresh < 6s, load < 70%, joy > 75%.",
    };
  }

  if (level.id === "level-3") {
    return {
      title: "Stadium rush",
      coach: "Thousands of fans joined. Use a power-up so the API does not melt.",
      action: "Raise timer or enable cache, hidden-tab pause, or jitter.",
    };
  }

  if (level.id === "level-4") {
    return {
      title: "Sneaky background tab",
      coach: "The player walked away. Stop the phone from wasting requests off-screen.",
      action: "Turn on Pause Hidden Tab.",
    };
  }

  if (level.id === "level-5") {
    return {
      title: "Slow network swamp",
      coach: "Packets are bumping into each other. Pick a shield against stale replies.",
      action: "Skip active polls or cancel outdated requests.",
    };
  }

  if (level.id === "level-6") {
    return {
      title: "Retry boss",
      coach: "The server is hurt. Do not let every phone retry at once.",
      action: "Use exponential jitter and at least 3 retries.",
    };
  }

  return {
    title: "Production launch",
    coach: "Use the whole toolkit: timer, hidden tabs, overlap guard, jitter, retries and cache.",
    action: "Reach a balanced architecture score.",
  };
}
