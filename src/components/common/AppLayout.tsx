import { Activity, Map, Medal, Settings, Trophy } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useProgressStore } from "../../app/store/progressStore";
import { useSettingsStore } from "../../app/store/settingsStore";

const navItems = [
  { to: "/arcades", label: "Arcade Map", icon: Map },
  { to: "/progress", label: "Progress", icon: Activity },
  { to: "/achievements", label: "Achievements", icon: Trophy },
];

export function AppLayout() {
  const { xp } = useProgressStore();
  const { reducedMotion, setReducedMotion } = useSettingsStore();

  return (
    <div className="min-h-screen arcade-grid">
      <header className="app-shell-header sticky top-0 z-30 border-b border-cyan-300/20 bg-slate-950/88 backdrop-blur-xl">
        <div className="app-header-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <NavLink to="/" className="app-brand flex items-center gap-3" aria-label="Protocol Arcade home">
            <span className="grid h-10 w-10 place-items-center rounded border border-cyan-300/40 bg-cyan-300/10 text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
              <Medal size={22} aria-hidden="true" />
            </span>
            <span className="brand-copy">
              <span className="block text-lg font-black tracking-wide text-white">Protocol Arcade</span>
              <span className="block text-xs uppercase text-cyan-200/70">Network Ops Training</span>
            </span>
          </NavLink>

          <nav className="primary-nav hidden items-center gap-2 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-cyan-300/15 text-cyan-100"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden rounded border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-sm font-bold text-emerald-100 sm:block">
              {xp} XP
            </div>
            <label className="settings-toggle flex items-center gap-2 rounded border border-slate-600/70 px-3 py-2 text-xs text-slate-300">
              <Settings size={14} aria-hidden="true" />
              <span>Reduced motion</span>
              <input
                aria-label="Reduced motion"
                type="checkbox"
                checked={reducedMotion}
                onChange={(event) => setReducedMotion(event.target.checked)}
                className="accent-cyan-300"
              />
            </label>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
