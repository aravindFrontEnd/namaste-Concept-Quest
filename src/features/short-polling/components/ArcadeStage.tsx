import { motion } from "framer-motion";
import { Radio, Server, Smartphone, Trophy } from "lucide-react";
import { useSettingsStore } from "../../../app/store/settingsStore";
import type {
  ArcadeLevelDefinition,
  SimulationConfig,
  SimulationState,
} from "../../../types/simulation";
import { getGuideStep } from "../guide";

export function ArcadeStage({
  level,
  config,
  state,
  complete,
}: {
  level: ArcadeLevelDefinition;
  config: SimulationConfig;
  state: SimulationState;
  complete: boolean;
}) {
  const reducedMotion = useSettingsStore((store) => store.reducedMotion);
  const step = getGuideStep(level, config, state.metrics, complete);
  const requestCount = Math.min(6, Math.max(1, state.metrics.activeRequests + 2));

  return (
    <section className="overflow-hidden rounded-xl border-4 border-slate-800 bg-[#111827] shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between border-b-4 border-slate-800 bg-[#19233b] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="rounded bg-amber-300 px-3 py-1 font-black text-slate-950">
            {level.id === "final" ? "FINAL" : level.id.replace("level-", "LEVEL ")}
          </span>
          <span className="font-black text-white">{level.title}</span>
        </div>
        <div className="flex items-center gap-3 text-sm font-black text-white">
          <span>Score {state.score}</span>
          <span className="text-emerald-300">Joy {state.metrics.userSatisfaction}%</span>
        </div>
      </div>

      <div
        className="relative h-[520px] overflow-hidden bg-gradient-to-b from-[#18264a] via-[#101b34] to-[#111827]"
        aria-label="Arcade game stage showing phone requests travelling to the server"
      >
        <div className="absolute inset-0 stage-stars" />
        <div className="absolute bottom-0 left-0 right-0 h-24 border-t-4 border-emerald-900 bg-[linear-gradient(90deg,#14532d_0_25%,#166534_25%_50%,#14532d_50%_75%,#166534_75%)] bg-[length:96px_96px]" />
        <Cloud left="8%" top="12%" />
        <Cloud left="64%" top="18%" />
        <ScoreCastle score={state.serverScore} />
        <PhoneHero hidden={config.tabHidden} />

        {Array.from({ length: requestCount }).map((_, index) => (
          <Packet
            key={index}
            index={index}
            reducedMotion={reducedMotion}
            failed={state.metrics.failedRequests > state.metrics.successfulRequests / 3}
          />
        ))}

        <div className="absolute bottom-24 left-[33%] rounded-t-lg border-4 border-yellow-800 bg-yellow-400 px-5 py-3 font-black text-yellow-950 shadow-lg">
          {config.pollingIntervalMs / 1_000}s TIMER
        </div>

        <div className="absolute left-5 right-5 top-5 grid gap-3 md:grid-cols-4">
          <HudCard label="RPM" value={state.metrics.requestsPerMinute.toLocaleString()} tone={state.metrics.serverLoadPercentage > 80 ? "bad" : "good"} />
          <HudCard label="LOAD" value={`${state.metrics.serverLoadPercentage}%`} tone={state.metrics.serverLoadPercentage > 80 ? "bad" : "good"} />
          <HudCard label="FRESH" value={`${(state.metrics.averageDataStalenessMs / 1_000).toFixed(1)}s`} tone={state.metrics.averageDataStalenessMs > 8_000 ? "bad" : "good"} />
          <HudCard label="HITS" value={`${state.metrics.changedResponses}/${state.metrics.unchangedResponses}`} tone="neutral" />
        </div>

        <div className="absolute bottom-6 left-5 right-5 rounded-xl border-4 border-slate-800 bg-white p-4 text-slate-950 shadow-2xl md:left-8 md:right-auto md:w-[560px]">
          <div className="flex gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-cyan-300 text-slate-950">
              <Radio aria-hidden="true" />
            </div>
            <div>
              <p className="text-xl font-black">{step.title}</p>
              <p className="mt-1 text-base font-semibold leading-6">{step.coach}</p>
              <p className="mt-2 rounded bg-slate-950 px-3 py-2 text-sm font-black text-cyan-200">
                Next move: {step.action}
              </p>
            </div>
          </div>
        </div>

        {complete ? (
          <div className="absolute right-8 top-24 rounded-xl border-4 border-amber-700 bg-amber-300 p-4 text-center text-slate-950 shadow-2xl">
            <Trophy className="mx-auto" aria-hidden="true" />
            <p className="mt-2 font-black">MISSION CLEAR</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function PhoneHero({ hidden }: { hidden: boolean }) {
  return (
    <div className="absolute bottom-24 left-[8%]">
      <div className="relative">
        <div className="absolute -left-8 bottom-0 h-16 w-12 rounded-t-full bg-[#f97316]" />
        <div className="absolute -left-5 bottom-12 h-10 w-10 rounded-full border-4 border-slate-900 bg-[#facc15]" />
        <div className="relative grid h-28 w-20 place-items-center rounded-xl border-4 border-slate-950 bg-slate-200 text-slate-950 shadow-xl">
          <Smartphone aria-hidden="true" />
          <span className="absolute bottom-2 rounded bg-slate-950 px-2 py-1 text-[10px] font-black text-cyan-200">
            {hidden ? "HIDDEN" : "ASK"}
          </span>
        </div>
      </div>
    </div>
  );
}

function ScoreCastle({ score }: { score: string }) {
  return (
    <div className="absolute bottom-24 right-[7%] w-40">
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-t-xl border-4 border-slate-950 bg-[#38bdf8] text-slate-950 shadow-xl">
        <Server aria-hidden="true" />
      </div>
      <div className="rounded-xl border-4 border-slate-950 bg-[#0f766e] p-3 text-center shadow-xl">
        <p className="text-xs font-black text-emerald-100">CRICKET API</p>
        <p className="text-2xl font-black text-white">{score}</p>
      </div>
    </div>
  );
}

function Packet({
  index,
  reducedMotion,
  failed,
}: {
  index: number;
  reducedMotion: boolean;
  failed: boolean;
}) {
  return (
    <motion.div
      className={`absolute bottom-[190px] grid h-10 w-10 place-items-center rounded-full border-4 border-slate-950 font-black text-slate-950 ${
        failed ? "bg-rose-300" : "bg-cyan-300"
      }`}
      initial={{ left: "18%" }}
      animate={reducedMotion ? { left: `${32 + index * 6}%` } : { left: ["18%", "78%", "18%"] }}
      transition={{
        duration: 2.4 + index * 0.18,
        repeat: reducedMotion ? 0 : Infinity,
        delay: index * 0.22,
        ease: "easeInOut",
      }}
      aria-label={failed ? "Failed request packet" : "Polling request packet"}
    >
      {failed ? "!" : "?"}
    </motion.div>
  );
}

function HudCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "good" | "bad" | "neutral";
}) {
  const toneClass =
    tone === "bad"
      ? "bg-rose-400 text-slate-950"
      : tone === "good"
        ? "bg-emerald-300 text-slate-950"
        : "bg-slate-950 text-white";
  return (
    <div className={`rounded-lg border-4 border-slate-900 px-3 py-2 shadow-lg ${toneClass}`}>
      <p className="text-xs font-black opacity-70">{label}</p>
      <p className="text-xl font-black">{value}</p>
    </div>
  );
}

function Cloud({ left, top }: { left: string; top: string }) {
  return (
    <div className="absolute h-10 w-24 rounded-full bg-white/15" style={{ left, top }}>
      <span className="absolute -top-4 left-4 h-10 w-10 rounded-full bg-white/15" />
      <span className="absolute -top-2 right-5 h-8 w-8 rounded-full bg-white/15" />
    </div>
  );
}
