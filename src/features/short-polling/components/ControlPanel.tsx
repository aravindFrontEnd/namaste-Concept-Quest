import { Pause, Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ArcadeLevelDefinition, RetryStrategy, SimulationConfig } from "../../../types/simulation";

interface ControlPanelProps {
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

export function ControlPanel({
  level,
  config,
  setConfig,
  running,
  speed,
  setSpeed,
  onStart,
  onPause,
  onReset,
}: ControlPanelProps) {
  const update = <K extends keyof SimulationConfig>(
    key: K,
    value: SimulationConfig[K],
  ) => setConfig((current) => ({ ...current, [key]: value }));

  return (
    <section className="panel rounded-lg p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-black text-white">
          <SlidersHorizontal size={18} aria-hidden="true" />
          Controls
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onStart}
            className="rounded bg-emerald-300 px-3 py-2 text-sm font-black text-slate-950"
          >
            <Play size={15} className="inline" aria-hidden="true" /> Start Polling
          </button>
          <button
            type="button"
            onClick={onPause}
            className="rounded border border-slate-600 px-3 py-2 text-sm font-bold text-slate-200"
          >
            <Pause size={15} className="inline" aria-hidden="true" /> Pause
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded border border-slate-600 px-3 py-2 text-sm font-bold text-slate-200"
          >
            <RotateCcw size={15} className="inline" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Range
          label="Polling interval"
          min={1}
          max={15}
          value={config.pollingIntervalMs / 1_000}
          unit="s"
          onChange={(value) => update("pollingIntervalMs", value * 1_000)}
        />
        <Select
          label="User count"
          value={config.userCount.toString()}
          onChange={(value) => update("userCount", Number(value))}
          options={["1", "10", "100", "1000", "10000", "25000", "50000"]}
        />
        <Select
          label="Network latency"
          value={config.networkLatencyMs.toString()}
          onChange={(value) => update("networkLatencyMs", Number(value))}
          options={["200", "1000", "3000", "7000"]}
          suffix="ms"
        />
        <Range
          label="Failure rate"
          min={0}
          max={40}
          value={Math.round(config.failureRate * 100)}
          unit="%"
          onChange={(value) => update("failureRate", value / 100)}
        />
        <Range
          label="Server capacity"
          min={2_000}
          max={250_000}
          step={2_000}
          value={config.serverCapacityPerMinute}
          unit=" rpm"
          onChange={(value) => update("serverCapacityPerMinute", value)}
        />
        <Select
          label="Retry method"
          value={config.retryStrategy}
          onChange={(value) => update("retryStrategy", value as RetryStrategy)}
          options={["none", "fixed", "exponential", "exponential-jitter"]}
        />
        <Range
          label="Max retries"
          min={0}
          max={6}
          value={config.maxRetries}
          onChange={(value) => update("maxRetries", value)}
        />
        <Range
          label="Cache duration"
          min={0}
          max={10}
          value={config.cacheDurationMs / 1_000}
          unit="s"
          onChange={(value) => update("cacheDurationMs", value * 1_000)}
        />
        <Select
          label="Speed"
          value={speed.toString()}
          onChange={(value) => setSpeed(Number(value))}
          options={level.id === "final" ? ["1", "2", "4"] : ["1", "2"]}
          suffix="x"
        />
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Toggle label="Tab hidden" checked={config.tabHidden} onChange={(checked) => update("tabHidden", checked)} />
        <Toggle label="Pause hidden tab" checked={config.pauseWhenHidden} onChange={(checked) => update("pauseWhenHidden", checked)} />
        <Toggle label="Skip active poll" checked={config.preventOverlappingRequests} onChange={(checked) => update("preventOverlappingRequests", checked)} />
        <Toggle label="Cancel outdated request" checked={config.cancelPreviousRequest} onChange={(checked) => update("cancelPreviousRequest", checked)} />
        <Toggle label="Response caching" checked={config.responseCaching} onChange={(checked) => update("responseCaching", checked)} />
        <Toggle label="Random polling jitter" checked={config.pollingJitter} onChange={(checked) => update("pollingJitter", checked)} />
      </div>

      <div aria-live="polite" className="mt-4 text-sm text-slate-400">
        Status: {running ? "polling is running" : "polling is paused"}
      </div>
    </section>
  );
}

function Range({
  label,
  min,
  max,
  step = 1,
  value,
  unit = "",
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="rounded border border-slate-700/70 bg-slate-950/50 p-4">
      <span className="flex justify-between text-sm font-bold text-slate-200">
        {label}
        <span className="text-cyan-200">{value.toLocaleString()}{unit}</span>
      </span>
      <input
        className="mt-3 w-full accent-cyan-300"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Select({
  label,
  value,
  options,
  suffix = "",
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  suffix?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="rounded border border-slate-700/70 bg-slate-950/50 p-4">
      <span className="text-sm font-bold text-slate-200">{label}</span>
      <select
        className="mt-3 w-full rounded border border-slate-600 bg-slate-950 px-3 py-2 text-white"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {Number.isNaN(Number(option)) ? option : `${Number(option).toLocaleString()}${suffix}`}
          </option>
        ))}
      </select>
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded border border-slate-700/70 bg-slate-950/50 p-4 text-sm font-bold text-slate-200">
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 accent-cyan-300"
      />
    </label>
  );
}
