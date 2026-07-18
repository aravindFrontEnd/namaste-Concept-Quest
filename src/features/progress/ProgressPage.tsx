import { useProgressStore } from "../../app/store/progressStore";
import { arcades } from "../arcade-map/arcades";

export function ProgressPage() {
  const { xp, completedMissions, streak, levels } = useProgressStore();

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 lg:px-6">
      <h1 className="text-4xl font-black text-white">Progress</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stat label="Current XP" value={xp.toString()} />
        <Stat label="Completed missions" value={completedMissions.toString()} />
        <Stat label="Daily streak placeholder" value={`${streak} day`} />
      </div>
      <div className="mt-6 panel rounded-lg p-5">
        <h2 className="font-black text-white">Polling use cases</h2>
        <div className="mt-4 grid gap-3">
          {arcades.map((arcade) => {
            const progress = levels[arcade.id];
            return (
              <div key={arcade.id} className="rounded border border-slate-700 bg-slate-950/50 p-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <span className="font-bold text-white">{arcade.title}</span>
                  <span className="text-sm text-slate-300">
                    {progress?.completed ? `${progress.bestScore}/100 - ${progress.stars} stars` : "Not completed"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel rounded-lg p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-black text-white">{value}</p>
    </div>
  );
}
