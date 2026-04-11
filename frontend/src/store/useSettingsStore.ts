import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  soundEnabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  animationSpeed: 'slow' | 'normal' | 'fast';
  toggleSound: () => void;
  setDifficulty: (d: 'easy' | 'medium' | 'hard') => void;
  setAnimationSpeed: (s: 'slow' | 'normal' | 'fast') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      difficulty: 'medium',
      animationSpeed: 'normal',
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      setDifficulty: (difficulty) => set({ difficulty }),
      setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
    }),
    { name: 'cricket-settings' }
  )
);
