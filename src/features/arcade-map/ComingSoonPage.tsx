import { LockKeyhole } from "lucide-react";
import type { ArcadeCardDefinition } from "./arcades";

export function ComingSoonPage({ arcade }: { arcade: ArcadeCardDefinition }) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 lg:px-6">
      <div className="panel rounded-lg p-8">
        <div className="mb-6 flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded border border-amber-300/40 bg-amber-300/10 text-amber-100">
            <LockKeyhole size={26} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-amber-200">Locked status</p>
            <h1 className="text-4xl font-black text-white">{arcade.title}</h1>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Info title="Concept summary" value={arcade.description} />
          <Info title="Future mission preview" value={arcade.futureMission} />
          <Info title="Prerequisite concepts" value={arcade.prerequisites.join(", ")} />
          <Info title="Expected difficulty" value={arcade.difficulty} />
        </div>
      </div>
    </section>
  );
}

function Info({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded border border-slate-700/80 bg-slate-950/50 p-5">
      <h2 className="font-black text-cyan-100">{title}</h2>
      <p className="mt-2 leading-7 text-slate-300">{value}</p>
    </div>
  );
}
