import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      reducedMotion: false,
      setReducedMotion: (enabled) => set({ reducedMotion: enabled }),
    }),
    { name: "protocol-arcade-settings" },
  ),
);
