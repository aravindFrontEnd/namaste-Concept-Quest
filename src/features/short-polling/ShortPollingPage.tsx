import { useEffect, useState } from "react";
import { ChevronRight, TerminalSquare } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useProgressStore } from "../../app/store/progressStore";
import { EventConsole } from "../../components/game/EventConsole";
import type { SimulationConfig } from "../../types/simulation";
import { BuilderArcade } from "./components/BuilderArcade";
import { CompletionModal } from "./components/CompletionModal";
import { DebugPanel } from "./components/DebugPanel";
import { shortPollingLevels } from "./content/levels";
import { useShortPollingSimulation } from "./hooks";

const beginnerLevels = shortPollingLevels.filter(
  (level) => level.difficulty !== "Production",
);

export function ShortPollingPage() {
  const [searchParams] = useSearchParams();
  const debug = searchParams.get("debug") === "true";
  const completeLevel = useProgressStore((state) => state.completeLevel);
  const progress = useProgressStore((state) => state.levels);
  const [levelIndex, setLevelIndex] = useState(0);
  const level = beginnerLevels[levelIndex];
  const [config, setConfig] = useState<SimulationConfig>(level.initialConfig);
  const speed = 1;
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const simulation = useShortPollingSimulation(level, config, speed);

  useEffect(() => {
    setConfig(level.initialConfig);
    setModalOpen(false);
    setDetailsOpen(false);
  }, [level]);

  useEffect(() => {
    if (simulation.result.complete && !modalOpen) {
      completeLevel(
        level.id,
        simulation.result.score,
        level.rewards.xp,
        level.rewards.achievement,
      );
      setModalOpen(true);
    }
  }, [completeLevel, level.id, level.rewards.achievement, level.rewards.xp, modalOpen, simulation.result]);

  return (
    <section className="mx-auto max-w-[1500px] px-3 py-3 lg:px-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase text-amber-300">Protocol Arcade</p>
          <h1 className="text-2xl font-black text-white">Short Polling: Cricket Score</h1>
        </div>
      </div>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-2" aria-label="World level path">
        {beginnerLevels.map((item, index) => {
          const completed = progress[item.id]?.completed;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLevelIndex(index)}
              className={`min-w-fit rounded-lg border-4 px-4 py-2 text-left text-sm font-black shadow ${
                index === levelIndex
                  ? "border-amber-800 bg-amber-300 text-slate-950"
                  : "border-slate-800 bg-slate-100 text-slate-950 opacity-80"
              }`}
            >
              <span className="block">Step {index + 1}</span>
              <span className="text-xs">
                {completed ? "Clear" : item.title}
              </span>
            </button>
          );
        })}
      </div>

      <BuilderArcade
        level={level}
        config={config}
        state={simulation.state}
        complete={simulation.result.complete}
        running={simulation.running}
        setConfig={setConfig}
        onStart={simulation.start}
        onPause={simulation.pause}
        onReset={() => {
          simulation.reset();
        }}
      />

      <button
        type="button"
        onClick={() => setDetailsOpen((current) => !current)}
        className="mt-3 rounded-lg border-4 border-slate-800 bg-white px-4 py-2 text-sm font-black text-slate-950"
      >
        <TerminalSquare className="mr-2 inline" size={16} aria-hidden="true" />
        {detailsOpen ? "Hide" : "Show"} teacher notes
      </button>

      {detailsOpen ? <EventConsole events={simulation.state.events} /> : null}

      <DebugPanel
        visible={debug}
        onAdvance={simulation.debugAdvance}
        onScoreChange={simulation.triggerScoreChange}
        setConfig={setConfig}
      />

      <CompletionModal
        open={modalOpen}
        result={simulation.result}
        onClose={() => setModalOpen(false)}
        onRetry={() => {
          setModalOpen(false);
          simulation.reset();
        }}
        onNext={() => {
          setModalOpen(false);
          setLevelIndex((current) => Math.min(beginnerLevels.length - 1, current + 1));
        }}
      />

      <div className="mt-5 flex items-center gap-2 text-sm text-slate-400">
        <ChevronRight size={16} aria-hidden="true" />
        Beginner path only. Learn by building the flow, then run it.
      </div>
    </section>
  );
}
