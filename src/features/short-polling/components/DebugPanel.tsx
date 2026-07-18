import type { SimulationConfig } from "../../../types/simulation";

export function DebugPanel({
  visible,
  onAdvance,
  onScoreChange,
  setConfig,
}: {
  visible: boolean;
  onAdvance: () => void;
  onScoreChange: () => void;
  setConfig: (updater: (current: SimulationConfig) => SimulationConfig) => void;
}) {
  if (!visible) {
    return null;
  }

  return (
    <section className="panel rounded-lg border-rose-300/40 p-5">
      <h2 className="font-black text-rose-100">Debug mode</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <DebugButton onClick={onScoreChange}>Trigger score change</DebugButton>
        <DebugButton onClick={() => setConfig((current) => ({ ...current, failureRate: 1 }))}>
          Trigger 500 error
        </DebugButton>
        <DebugButton onClick={() => setConfig((current) => ({ ...current, networkLatencyMs: 7_000 }))}>
          Trigger timeout
        </DebugButton>
        <DebugButton onClick={() => setConfig((current) => ({ ...current, tabHidden: !current.tabHidden }))}>
          Hide/show tab
        </DebugButton>
        <DebugButton onClick={() => setConfig((current) => ({ ...current, pollingIntervalMs: 3_000, networkLatencyMs: 7_000 }))}>
          Force overlap
        </DebugButton>
        <DebugButton onClick={onAdvance}>Advance virtual time</DebugButton>
      </div>
    </section>
  );
}

function DebugButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded border border-rose-300/40 bg-rose-300/10 px-3 py-2 text-sm font-bold text-rose-100"
    >
      {children}
    </button>
  );
}
