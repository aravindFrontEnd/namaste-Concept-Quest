import { motion } from "framer-motion";
import { Database, MonitorSmartphone, Server, Users } from "lucide-react";
import { useSettingsStore } from "../../app/store/settingsStore";
import type { SimulationConfig, SimulationState } from "../../types/simulation";

export function NetworkSimulation({
  config,
  state,
  seed,
}: {
  config: SimulationConfig;
  state: SimulationState;
  seed: string;
}) {
  const reducedMotion = useSettingsStore((store) => store.reducedMotion);
  const clusterLabel =
    config.userCount >= 1_000
      ? `1 icon = ${Math.max(1, Math.round(config.userCount / 10)).toLocaleString()} users`
      : `${config.userCount.toLocaleString()} browser${config.userCount === 1 ? "" : "s"}`;

  return (
    <section className="panel overflow-hidden rounded-lg p-5">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-black text-white">Visual network simulation</h2>
          <p className="text-sm text-slate-400">Browser to Cricket API to database score feed</p>
        </div>
        <span className="rounded border border-slate-600 px-3 py-1 font-mono text-xs text-slate-300">
          Simulation seed: {seed}
        </span>
      </div>
      <div
        className="relative min-h-80 overflow-hidden rounded-lg border border-cyan-300/20 bg-slate-950/70 p-4"
        aria-label="Network diagram showing polling requests and responses"
      >
        <div className="absolute inset-0 arcade-grid opacity-45" />
        <div className="relative z-10 grid h-72 grid-cols-[1fr_1fr_1fr] items-center gap-4">
          <Node icon={<MonitorSmartphone />} title="Browser" subtitle={`Score: ${state.score}`} />
          <div className="relative">
            <div className="h-1 rounded-full bg-cyan-300/25" />
            <Packet
              label="GET /api/score"
              color="bg-cyan-200"
              reducedMotion={reducedMotion}
              reverse={false}
            />
            <Packet
              label={state.score === state.serverScore ? "No Change" : "Score Updated"}
              color="bg-emerald-300"
              reducedMotion={reducedMotion}
              reverse
            />
          </div>
          <Node icon={<Server />} title="Cricket API" subtitle={`Server: ${state.serverScore}`} />
        </div>
        <div className="relative z-10 grid gap-3 md:grid-cols-3">
          <div className="rounded border border-slate-700/70 bg-slate-950/70 p-3 text-sm text-slate-300">
            <Users className="mb-2 text-cyan-200" size={18} aria-hidden="true" />
            {clusterLabel}
          </div>
          <div className="rounded border border-slate-700/70 bg-slate-950/70 p-3 text-sm text-slate-300">
            Active requests: <strong className="text-white">{state.metrics.activeRequests}</strong>
          </div>
          <div className="rounded border border-slate-700/70 bg-slate-950/70 p-3 text-sm text-slate-300">
            <Database className="mb-2 text-emerald-300" size={18} aria-hidden="true" />
            Browser ← 200 OK ← Cricket API
          </div>
        </div>
      </div>
    </section>
  );
}

function Node({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="rounded border border-slate-600/80 bg-slate-900/90 p-4 text-center">
      <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded bg-cyan-300/10 text-cyan-200">
        {icon}
      </div>
      <p className="font-black text-white">{title}</p>
      <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}

function Packet({
  label,
  color,
  reducedMotion,
  reverse,
}: {
  label: string;
  color: string;
  reducedMotion: boolean;
  reverse: boolean;
}) {
  const positions = reverse ? ["92%", "4%"] : ["4%", "92%"];
  return (
    <motion.div
      className="absolute -top-7"
      animate={reducedMotion ? { left: reverse ? "18%" : "72%" } : { left: positions }}
      transition={{ duration: 1.8, repeat: reducedMotion ? 0 : Infinity, ease: "easeInOut" }}
    >
      <span className={`block h-3 w-3 rounded-full ${color} glow-line`} />
      <span className="mt-2 block whitespace-nowrap rounded bg-slate-950/90 px-2 py-1 text-xs text-slate-200">
        {label}
      </span>
    </motion.div>
  );
}
