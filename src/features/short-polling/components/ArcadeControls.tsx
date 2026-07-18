import { Pause, Play, RotateCcw, Shield, Zap } from "lucide-react";
import type { ArcadeLevelDefinition, RetryStrategy, SimulationConfig } from "../../../types/simulation";

interface ArcadeControlsProps {
  level: ArcadeLevelDefinition;
  config: SimulationConfig;
  setConfig: (updater: (current: SimulationConfig) => SimulationConfig) => void;
  running: boolean;
  speed: number;
  setSpeed: (speed: number) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export function ArcadeControls({
  level,
  config,
  setConfig,
  running,
  speed,
  setSpeed,
  onStart,
  onPause,
  onReset,
}: ArcadeControlsProps) {
  const update = <K extends keyof SimulationConfig>(
    key: K,
    value: SimulationConfig[K],
  ) => setConfig((current) => ({ ...current, [key]: value }));

  return (
    <section className="rounded-xl border-4 border-slate-800 bg-[#16213d] p-4 shadow-xl">
      <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="rounded-lg border-4 border-slate-900 bg-[#24345d] p-4">
          <span className="flex items-center justify-between text-lg font-black text-white">
            Timer coin
            <span className="rounded bg-amber-300 px-3 py-1 text-slate-950">
              {config.pollingIntervalMs / 1_000}s
            </span>
          </span>
          <input
            aria-label="Polling interval"
            className="mt-4 w-full accent-amber-300"
            type="range"
            min={1}
            max={15}
            value={config.pollingIntervalMs / 1_000}
            onChange={(event) => update("pollingIntervalMs", Number(event.target.value) * 1_000)}
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onStart}
            className="rounded-lg border-4 border-emerald-900 bg-emerald-300 px-4 py-4 font-black text-slate-950 shadow-lg"
          >
            <Play className="mx-auto" aria-hidden="true" />
            START
          </button>
          <button
            type="button"
            onClick={onPause}
            className="rounded-lg border-4 border-slate-900 bg-slate-100 px-4 py-4 font-black text-slate-950 shadow-lg"
          >
            <Pause className="mx-auto" aria-hidden="true" />
            PAUSE
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border-4 border-slate-900 bg-rose-300 px-4 py-4 font-black text-slate-950 shadow-lg"
          >
            <RotateCcw className="mx-auto" aria-hidden="true" />
            RESET
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <QuickSelect
          label="Fans"
          value={config.userCount.toString()}
          options={["1", "10", "1000", "10000", "25000", "50000"]}
          onChange={(value) => update("userCount", Number(value))}
        />
        <QuickSelect
          label="Lag"
          value={config.networkLatencyMs.toString()}
          options={["200", "1000", "3000", "7000"]}
          onChange={(value) => update("networkLatencyMs", Number(value))}
          format={(value) => `${Number(value) / 1000}s`}
        />
        <QuickSelect
          label="Speed"
          value={speed.toString()}
          options={level.id === "final" ? ["1", "2", "4"] : ["1", "2"]}
          onChange={(value) => setSpeed(Number(value))}
          format={(value) => `${value}x`}
        />
      </div>

      <div className="mt-4 rounded-lg border-4 border-slate-900 bg-slate-950/45 p-4">
        <p className="mb-3 flex items-center gap-2 font-black text-white">
          <Zap className="text-amber-300" aria-hidden="true" />
          Power-ups
        </p>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          <PowerUp label="Hide tab pause" active={config.pauseWhenHidden} onClick={() => update("pauseWhenHidden", !config.pauseWhenHidden)} />
          <PowerUp label="Skip collision" active={config.preventOverlappingRequests} onClick={() => update("preventOverlappingRequests", !config.preventOverlappingRequests)} />
          <PowerUp label="Abort old packet" active={config.cancelPreviousRequest} onClick={() => update("cancelPreviousRequest", !config.cancelPreviousRequest)} />
          <PowerUp label="Cache shield" active={config.responseCaching} onClick={() => update("responseCaching", !config.responseCaching)} />
          <PowerUp label="Jitter boots" active={config.pollingJitter} onClick={() => update("pollingJitter", !config.pollingJitter)} />
          <PowerUp label="Hidden tab" active={config.tabHidden} onClick={() => update("tabHidden", !config.tabHidden)} />
          <button
            type="button"
            onClick={() =>
              update(
                "retryStrategy",
                config.retryStrategy === "exponential-jitter" ? "none" : ("exponential-jitter" as RetryStrategy),
              )
            }
            className={`rounded-lg border-4 px-3 py-3 text-sm font-black ${
              config.retryStrategy === "exponential-jitter"
                ? "border-emerald-900 bg-emerald-300 text-slate-950"
                : "border-slate-800 bg-slate-100 text-slate-950"
            }`}
          >
            Jitter retry
          </button>
          <button
            type="button"
            onClick={() => update("maxRetries", config.maxRetries >= 3 ? 0 : 3)}
            className={`rounded-lg border-4 px-3 py-3 text-sm font-black ${
              config.maxRetries >= 3
                ? "border-emerald-900 bg-emerald-300 text-slate-950"
                : "border-slate-800 bg-slate-100 text-slate-950"
            }`}
          >
            3 retry hearts
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm font-bold text-cyan-100">
        <Shield size={16} aria-hidden="true" />
        {running ? "The phone is polling. Watch the packets." : "Game is paused. Set a timer, then start."}
      </div>
    </section>
  );
}

function QuickSelect({
  label,
  value,
  options,
  onChange,
  format = (item) => Number(item).toLocaleString(),
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  format?: (value: string) => string;
}) {
  return (
    <label className="rounded-lg border-4 border-slate-900 bg-[#24345d] p-3">
      <span className="text-sm font-black text-cyan-100">{label}</span>
      <select
        className="mt-2 w-full rounded border-2 border-slate-900 bg-white px-3 py-2 font-black text-slate-950"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {format(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

function PowerUp({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border-4 px-3 py-3 text-sm font-black ${
        active
          ? "border-emerald-900 bg-emerald-300 text-slate-950"
          : "border-slate-800 bg-slate-100 text-slate-950"
      }`}
    >
      {label}
    </button>
  );
}
