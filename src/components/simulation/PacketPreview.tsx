import { motion } from "framer-motion";
import { Database, Monitor, Server } from "lucide-react";
import { useSettingsStore } from "../../app/store/settingsStore";

export function PacketPreview() {
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);

  return (
    <div
      className="relative h-72 overflow-hidden rounded-lg border border-cyan-300/20 bg-slate-950/70 p-5"
      aria-label="Animated preview of browsers sending score requests to a server"
    >
      <div className="absolute inset-0 arcade-grid opacity-50" />
      <div className="relative z-10 grid h-full grid-cols-[1fr_1fr_1fr] items-center gap-4">
        <Node icon={<Monitor aria-hidden="true" />} label="Browser" value="GET /api/score" />
        <div className="relative h-1 rounded-full bg-cyan-300/25">
          <motion.span
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-cyan-200 glow-line"
            animate={reducedMotion ? { left: "45%" } : { left: ["0%", "90%", "0%"] }}
            transition={{ duration: 2.2, repeat: reducedMotion ? 0 : Infinity, ease: "easeInOut" }}
          />
        </div>
        <Node icon={<Server aria-hidden="true" />} label="Cricket API" value="200 OK" />
      </div>
      <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2 rounded border border-emerald-300/30 bg-emerald-300/10 px-3 py-2 text-sm text-emerald-100">
        <Database size={16} aria-hidden="true" />
        DB score feed
      </div>
    </div>
  );
}

function Node({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded border border-slate-600/80 bg-slate-900/80 p-4 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded bg-cyan-300/10 text-cyan-200">
        {icon}
      </div>
      <p className="font-black text-white">{label}</p>
      <p className="mt-1 text-xs text-slate-400">{value}</p>
    </div>
  );
}
