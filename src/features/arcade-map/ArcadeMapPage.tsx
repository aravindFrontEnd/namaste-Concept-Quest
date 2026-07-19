import { Link } from "react-router-dom";
import { arcades } from "./arcades";

export function ArcadeMapPage() {
  return (
    <section className="arcade-map-page mx-auto max-w-5xl px-4 py-10 lg:px-6">
      <div className="arcade-map-hero mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-200">Lessons</p>
          <h1 className="mt-2 text-4xl font-black text-white">
            Choose a polling use case
          </h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Start easy with food delivery, then try checkout, video processing, and GitHub notifications.
          </p>
        </div>
        <div className="rounded border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          Beginner and intermediate only.
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {arcades.map((arcade) => (
          <Link
            key={arcade.id}
            to={arcade.route}
            className="arcade-card panel relative rounded-lg p-6 transition hover:-translate-y-1 hover:border-cyan-300/60"
            aria-label={`${arcade.title}, ${arcade.steps} guided decisions`}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="grid h-14 w-14 place-items-center rounded border border-cyan-300/30 bg-white p-2 text-cyan-100">
                <img src={arcade.logoSrc} alt="" className="max-h-full max-w-full object-contain" />
              </span>
              <span className="rounded bg-slate-950/80 px-3 py-1 text-xs font-bold text-slate-300">
                {arcade.steps} decisions
              </span>
            </div>
            <h2 className="text-2xl font-black text-white">{arcade.title}</h2>
            <p className="mt-2 text-sm text-cyan-100/80">{arcade.theme}</p>
            <p className="mt-4 text-base leading-7 text-slate-300">{arcade.description}</p>
            <div className="mt-5 flex items-center justify-between border-t border-slate-700/70 pt-4">
              <span className="text-emerald-300">Unlocked</span>
              <span className="text-sm font-black text-slate-200">{arcade.difficulty}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
