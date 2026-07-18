import { CheckCircle2, Circle, Lightbulb } from "lucide-react";
import type { ArcadeLevelDefinition, SimulationConfig, SimulationMetrics } from "../../../types/simulation";
import { hasRequestOverlap } from "../../../simulation/metrics/calculations";

export function MissionPanel({
  level,
  config,
  metrics,
  attempts,
  onHint,
}: {
  level: ArcadeLevelDefinition;
  config: SimulationConfig;
  metrics: SimulationMetrics;
  attempts: number;
  onHint: () => void;
}) {
  const objectiveStatus = level.objectives.map((objective) => ({
    ...objective,
    complete: isObjectiveComplete(objective.id, config, metrics),
  }));
  const showSoftHint =
    attempts >= 2 ||
    metrics.serverLoadPercentage > 85 ||
    metrics.averageDataStalenessMs > 10_000;

  return (
    <aside className="panel rounded-lg p-5">
      <p className="text-xs font-bold uppercase text-cyan-200">{level.difficulty}</p>
      <h1 className="mt-2 text-2xl font-black text-white">{level.title}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-300">{level.mission}</p>
      <div className="mt-5 rounded border border-slate-700 bg-slate-950/50 p-4">
        <h2 className="font-black text-white">Mission briefing</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">{level.briefing}</p>
      </div>
      <div className="mt-5">
        <h2 className="font-black text-white">Objective checklist</h2>
        <ul className="mt-3 space-y-3">
          {objectiveStatus.map((objective) => (
            <li key={objective.id} className="flex gap-3 text-sm">
              {objective.complete ? (
                <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-300" size={18} />
              ) : (
                <Circle className="mt-0.5 shrink-0 text-slate-500" size={18} />
              )}
              <span className={objective.complete ? "text-emerald-100" : "text-slate-300"}>
                {objective.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={onHint}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded border border-amber-300/40 bg-amber-300/10 px-4 py-3 font-bold text-amber-100 transition hover:bg-amber-300/15"
      >
        <Lightbulb size={17} aria-hidden="true" />
        Ask for a hint
      </button>
      {showSoftHint ? (
        <p className="mt-3 rounded border border-amber-300/30 bg-amber-300/10 p-3 text-sm leading-6 text-amber-100">
          Your data may be fresh, but compare that with unchanged responses and server load. Short polling is about balancing both sides.
        </p>
      ) : null}
    </aside>
  );
}

function isObjectiveComplete(id: string, config: SimulationConfig, metrics: SimulationMetrics): boolean {
  switch (id) {
    case "interval":
      return config.pollingIntervalMs === 5_000;
    case "start":
      return metrics.totalRequests > 0;
    case "changed":
      return metrics.changedResponses > 0;
    case "unchanged":
      return metrics.unchangedResponses >= 2;
    case "fresh":
    case "freshness":
      return metrics.averageDataStalenessMs < 6_000 || metrics.userSatisfaction >= 75;
    case "load":
      return metrics.serverLoadPercentage < 80;
    case "satisfaction":
      return metrics.userSatisfaction > 75;
    case "scale":
      return config.userCount >= 10_000;
    case "optimization":
      return config.pauseWhenHidden || config.responseCaching || config.pollingJitter;
    case "hidden":
      return config.tabHidden;
    case "pause":
      return config.pauseWhenHidden;
    case "waste":
      return config.tabHidden && config.pauseWhenHidden && metrics.requestsPerMinute === 0;
    case "latency":
      return hasRequestOverlap(config.pollingIntervalMs, config.networkLatencyMs);
    case "solution":
      return config.preventOverlappingRequests || config.cancelPreviousRequest;
    case "failure":
      return config.failureRate >= 0.2;
    case "backoff":
    case "reliability":
      return config.retryStrategy === "exponential-jitter";
    case "limit":
      return config.maxRetries >= 3;
    case "production":
      return config.pauseWhenHidden && config.retryStrategy === "exponential-jitter";
    default:
      return false;
  }
}
