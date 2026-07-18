import {
  CircleHelp,
  Database,
  Pause,
  Play,
  RotateCcw,
  Server,
  Smartphone,
  Timer,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import type {
  ArcadeLevelDefinition,
  SimulationConfig,
  SimulationState,
} from "../../../types/simulation";
import { getGuideStep } from "../guide";

interface BuilderArcadeProps {
  level: ArcadeLevelDefinition;
  config: SimulationConfig;
  state: SimulationState;
  complete: boolean;
  running: boolean;
  setConfig: (updater: (current: SimulationConfig) => SimulationConfig) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

const tools = [
  {
    id: "timer",
    label: "Poll Timer",
    color: "bg-cyan-300",
    border: "border-cyan-600",
    icon: Timer,
  },
  {
    id: "mobile",
    label: "Mobile App",
    color: "bg-rose-400",
    border: "border-rose-700",
    icon: Smartphone,
  },
  {
    id: "api",
    label: "Cricket API",
    color: "bg-orange-300",
    border: "border-orange-600",
    icon: Server,
  },
  {
    id: "database",
    label: "Score DB",
    color: "bg-sky-300",
    border: "border-sky-600",
    icon: Database,
  },
  {
    id: "cache",
    label: "Cache",
    color: "bg-emerald-300",
    border: "border-emerald-700",
    icon: Zap,
  },
  {
    id: "backoff",
    label: "Retry Brake",
    color: "bg-violet-300",
    border: "border-violet-700",
    icon: RotateCcw,
  },
] as const;

export function BuilderArcade({
  level,
  config,
  state,
  complete,
  running,
  setConfig,
  onStart,
  onPause,
  onReset,
}: BuilderArcadeProps) {
  const guide = getGuideStep(level, config, state.metrics, complete);
  const seconds = Math.floor(state.elapsedMs / 1_000);

  const applyTool = (toolId: (typeof tools)[number]["id"]) => {
    setConfig((current) => {
      if (toolId === "timer") {
        return { ...current, pollingIntervalMs: 5_000 };
      }
      if (toolId === "cache") {
        return { ...current, responseCaching: true };
      }
      if (toolId === "backoff") {
        return {
          ...current,
          retryStrategy: "exponential-jitter",
          maxRetries: 3,
          pollingJitter: true,
        };
      }
      return current;
    });
  };

  return (
    <section className="builder-shell">
      <aside className="builder-tray" aria-label="Beginner tool tray">
        <div className="builder-tabs">
          <span>Problem</span>
          <strong>Tools</strong>
        </div>
        <div className="grid grid-cols-2 gap-4 p-5">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => applyTool(tool.id)}
                className={`tool-card ${tool.color} ${tool.border}`}
              >
                <Icon className="mx-auto mb-3 text-slate-800" size={36} aria-hidden="true" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="builder-board">
        <header className="builder-topbar">
          <div>
            <p className="text-xl font-black tracking-wide text-white">SHORT POLLING SCOREBOARD</p>
            <p className="text-lg font-semibold text-white/90">Goal: {guide.action}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full border-4 border-white bg-lime-500 px-4 py-2 font-black text-white">
              {formatTime(seconds)}
            </div>
            <button className="round-button" type="button" aria-label="Sound">
              <Volume2 aria-hidden="true" />
            </button>
            <button className="round-button" type="button" aria-label="Help">
              <CircleHelp aria-hidden="true" />
            </button>
            <button className="round-button bg-rose-500" type="button" aria-label="Close">
              <X aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="canvas-area" aria-label="Short polling builder canvas">
          <FlowLine className="left-[23%] top-[39%] w-[24%]" label="every 5s ask" />
          <FlowLine className="left-[53%] top-[39%] w-[23%]" label="return score" />
          <FlowLine className="left-[64%] top-[59%] w-[18%]" label="read score" />

          <NodeBlock
            className="left-[8%] top-[31%]"
            color="bg-rose-400"
            label="Mobile App"
            icon={<Smartphone aria-hidden="true" />}
            sublabel={running ? "asking..." : "waiting"}
          />
          <NodeBlock
            className="left-[34%] top-[24%]"
            color="bg-cyan-400"
            label="Poll Timer"
            icon={<Timer aria-hidden="true" />}
            sublabel={`${config.pollingIntervalMs / 1_000}s`}
          />
          <NodeBlock
            className="left-[58%] top-[31%]"
            color={state.metrics.serverLoadPercentage > 80 ? "bg-rose-400" : "bg-orange-300"}
            label="Cricket API"
            icon={<Server aria-hidden="true" />}
            sublabel={`${state.metrics.serverLoadPercentage}% load`}
          />
          <NodeBlock
            className="left-[80%] top-[51%]"
            color="bg-sky-300"
            label="Score DB"
            icon={<Database aria-hidden="true" />}
            sublabel={state.serverScore}
          />

          {config.responseCaching ? (
            <NodeBlock
              className="left-[37%] top-[61%]"
              color="bg-emerald-300"
              label="Cache"
              icon={<Zap aria-hidden="true" />}
              sublabel="less load"
              small
            />
          ) : (
            <button
              type="button"
              onClick={() => applyTool("cache")}
              className="add-slot left-[38%] top-[62%]"
            >
              + Add Cache
            </button>
          )}

          <div className="coach-bubble">
            <strong>{guide.title}</strong>
            <span>{guide.coach}</span>
          </div>

          <div className="packet-stream" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>

        <footer className="builder-footer">
          <button type="button" onClick={onStart} className="play-button bg-lime-500">
            <Play aria-hidden="true" />
            Start
          </button>
          <button type="button" onClick={onPause} className="play-button bg-sky-400">
            <Pause aria-hidden="true" />
            Pause
          </button>
          <button type="button" onClick={onReset} className="play-button bg-rose-400">
            <RotateCcw aria-hidden="true" />
            Reset
          </button>
          <MetricPill label="Fresh" value={`${(state.metrics.averageDataStalenessMs / 1_000).toFixed(1)}s`} />
          <MetricPill label="Requests" value={state.metrics.requestsPerMinute.toLocaleString()} />
          <MetricPill label="Score" value={state.score} />
        </footer>
      </div>
    </section>
  );
}

function NodeBlock({
  className,
  color,
  label,
  icon,
  sublabel,
  small = false,
}: {
  className: string;
  color: string;
  label: string;
  icon: ReactNode;
  sublabel: string;
  small?: boolean;
}) {
  return (
    <div className={`node-block ${color} ${small ? "h-28 w-32" : "h-36 w-40"} ${className}`}>
      <div className="text-slate-800">{icon}</div>
      <strong>{label}</strong>
      <span>{sublabel}</span>
    </div>
  );
}

function FlowLine({
  className,
  label,
}: {
  className: string;
  label: string;
}) {
  return (
    <div className={`flow-line ${className}`}>
      <span>{label}</span>
    </div>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric-pill">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
