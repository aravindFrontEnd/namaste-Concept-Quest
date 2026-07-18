import { Trophy } from "lucide-react";
import { useProgressStore } from "../../app/store/progressStore";

const allAchievements = [
  "Food Status Guide",
  "Checkout Polling Guide",
  "Processing Polling Guide",
  "GitHub Polling Guide",
];

export function AchievementsPage() {
  const unlocked = useProgressStore((state) => state.achievements);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 lg:px-6">
      <h1 className="text-4xl font-black text-white">Achievements</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {allAchievements.map((achievement) => {
          const isUnlocked = unlocked.includes(achievement);
          return (
            <div
              key={achievement}
              className={`panel rounded-lg p-5 ${isUnlocked ? "border-emerald-300/40" : "opacity-65"}`}
            >
              <Trophy className={isUnlocked ? "text-emerald-300" : "text-slate-500"} aria-hidden="true" />
              <h2 className="mt-4 font-black text-white">{achievement}</h2>
              <p className="mt-2 text-sm text-slate-400">
                {isUnlocked ? "Unlocked" : "Complete protocol missions to unlock this badge."}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
