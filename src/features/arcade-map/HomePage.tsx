import { motion } from "framer-motion";
import { ArrowRight, CirclePlay, Gauge } from "lucide-react";
import { Link } from "react-router-dom";
import { useProgressStore } from "../../app/store/progressStore";

export function HomePage() {
  const { xp, completedMissions } = useProgressStore();

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[1fr_0.85fr] lg:px-6">
      <div className="flex min-h-[calc(100vh-10rem)] flex-col justify-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 w-fit rounded border border-cyan-300/40 bg-cyan-300/10 px-3 py-1 text-sm font-semibold text-cyan-100"
        >
          Beginner networking arcade
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="max-w-4xl text-5xl font-black leading-[1] text-white sm:text-6xl"
        >
          Learn Polling With Real App Examples
        </motion.h1>
        <p className="mt-6 max-w-2xl text-xl leading-8 text-slate-300">
          Make small Yes/No decisions for real status screens: delivery, checkout, video processing, and GitHub notifications.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/arcades/swiggy-food"
            className="flex items-center gap-2 rounded bg-cyan-300 px-5 py-3 font-black text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.32)] transition hover:bg-cyan-200"
          >
            <CirclePlay size={18} aria-hidden="true" />
            Start Easy
          </Link>
          <Link
            to="/arcades"
            className="flex items-center gap-2 rounded border border-slate-500 px-5 py-3 font-bold text-slate-100 transition hover:border-cyan-300 hover:bg-white/5"
          >
            View All
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <Stat label="Current XP" value={xp.toString()} />
          <Stat label="Completed steps" value={completedMissions.toString()} />
        </div>
      </div>

      <div className="grid content-center gap-4">
        <div className="panel rounded-lg p-6">
          <h2 className="text-2xl font-black text-white">The examples</h2>
          <p className="mt-3 text-lg leading-8 text-slate-300">
            Polling helps when the backend is still working and the page needs to ask, "has the status changed yet?"
          </p>
          <div className="mt-6 grid gap-3">
            <MiniStep number="1" text="Easy: Swiggy food status." />
            <MiniStep number="2" text="Intermediate: Amazon and YouTube status jobs." />
            <MiniStep number="3" text="Advanced: GitHub notifications with ETag." />
          </div>
        </div>
        <Link
          to="/arcades"
          className="panel flex items-center justify-between rounded-lg p-5 transition hover:border-cyan-300/60"
        >
          <span>
            <span className="block text-lg font-black text-white">Open lessons</span>
            <span className="text-sm text-slate-400">Easy, intermediate, and advanced polling examples.</span>
          </span>
          <Gauge className="text-emerald-300" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel rounded-lg p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-white">{value}</p>
    </div>
  );
}

function MiniStep({ number, text }: { number: string; text: string }) {
  return (
    <div className="rounded border border-slate-700 bg-slate-950/60 p-4">
      <span className="mr-3 rounded bg-cyan-300 px-2 py-1 font-black text-slate-950">{number}</span>
      <span className="font-bold text-slate-100">{text}</span>
    </div>
  );
}
