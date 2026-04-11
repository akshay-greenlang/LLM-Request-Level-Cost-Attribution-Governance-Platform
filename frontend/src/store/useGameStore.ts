import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GamePhase =
  | 'menu'
  | 'team-selection'
  | 'group-stage'
  | 'knockout-r16'
  | 'knockout-qf'
  | 'knockout-sf'
  | 'knockout-3rd'
  | 'knockout-final'
  | 'finished';

interface GameState {
  userTeam: string | null;
  phase: GamePhase;
  currentMatchId: string | null;

  selectTeam: (code: string) => void;
  setPhase: (phase: GamePhase) => void;
  setCurrentMatch: (matchId: string | null) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      userTeam: null,
      phase: 'menu',
      currentMatchId: null,

      selectTeam: (code) => set({ userTeam: code, phase: 'group-stage' }),
      setPhase: (phase) => set({ phase }),
      setCurrentMatch: (matchId) => set({ currentMatchId: matchId }),
      resetGame: () =>
        set({ userTeam: null, phase: 'menu', currentMatchId: null }),
    }),
    { name: 'cricket-game' }
  )
);
