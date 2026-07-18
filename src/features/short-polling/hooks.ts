import { useEffect, useMemo, useState } from "react";
import type { ArcadeLevelDefinition, SimulationConfig, SimulationState } from "../../types/simulation";
import {
  advanceShortPollingSimulation,
  createInitialSimulationState,
} from "../../simulation/engine/shortPollingEngine";
import { evaluateShortPollingLevel } from "../../simulation/scoring/shortPollingScoring";

export function useShortPollingSimulation(
  level: ArcadeLevelDefinition,
  config: SimulationConfig,
  speed: number,
) {
  const [running, setRunning] = useState(false);
  const [seed, setSeed] = useState("MATCH-2026-001");
  const [state, setState] = useState<SimulationState>(() =>
    createInitialSimulationState(seed),
  );

  useEffect(() => {
    setRunning(false);
    setSeed(`MATCH-2026-${level.id.toUpperCase()}`);
    setState(createInitialSimulationState(`MATCH-2026-${level.id.toUpperCase()}`));
  }, [level.id]);

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const interval = window.setInterval(() => {
      setState((current) =>
        advanceShortPollingSimulation(current, config, 1_000 * speed, seed),
      );
    }, 1_000);
    return () => window.clearInterval(interval);
  }, [config, running, seed, speed]);

  const result = useMemo(
    () => evaluateShortPollingLevel(level, config, state.metrics),
    [config, level, state.metrics],
  );

  return {
    state,
    result,
    seed,
    running,
    start: () => setRunning(true),
    pause: () => setRunning(false),
    reset: () => {
      setRunning(false);
      setState(createInitialSimulationState(seed));
    },
    debugAdvance: () =>
      setState((current) =>
        advanceShortPollingSimulation(current, config, 5_000 * speed, seed),
      ),
    triggerScoreChange: () =>
      setState((current) => ({
        ...current,
        nextScoreChangeAt: current.elapsedMs,
      })),
  };
}
