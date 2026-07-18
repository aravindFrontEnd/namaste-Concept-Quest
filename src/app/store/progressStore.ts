import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  stars: number;
}

interface ProgressState {
  xp: number;
  streak: number;
  completedMissions: number;
  achievements: string[];
  levels: Record<string, LevelProgress>;
  completeLevel: (levelId: string, score: number, xp: number, achievement?: string) => void;
  resetProgress: () => void;
}

const initialState = {
  xp: 0,
  streak: 1,
  completedMissions: 0,
  achievements: [] as string[],
  levels: {} as Record<string, LevelProgress>,
};

function starsForScore(score: number): number {
  if (score >= 90) {
    return 3;
  }
  if (score >= 75) {
    return 2;
  }
  return 1;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...initialState,
      completeLevel: (levelId, score, xp, achievement) =>
        set((state) => {
          const existing = state.levels[levelId];
          const isFirstCompletion = !existing?.completed;
          const achievements = achievement
            ? Array.from(new Set([...state.achievements, achievement]))
            : state.achievements;
          return {
            xp: state.xp + (isFirstCompletion ? xp : Math.round(xp * 0.2)),
            completedMissions: state.completedMissions + (isFirstCompletion ? 1 : 0),
            achievements,
            levels: {
              ...state.levels,
              [levelId]: {
                completed: true,
                bestScore: Math.max(existing?.bestScore ?? 0, score),
                stars: Math.max(existing?.stars ?? 0, starsForScore(score)),
              },
            },
          };
        }),
      resetProgress: () => set(initialState),
    }),
    {
      name: "protocol-arcade-progress",
    },
  ),
);
