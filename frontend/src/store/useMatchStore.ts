import { create } from 'zustand';
import { TOTAL_BALLS, MAX_WICKETS } from '../utils/cricket';

export type ShotType = 'defense' | 'drive' | 'pull' | 'cut' | 'loft' | 'sweep';
export type DeliveryType = 'fast' | 'swing' | 'spin' | 'yorker' | 'bouncer' | 'slower';
export type MatchPhase =
  | 'pre-match'
  | 'toss'
  | 'batting'
  | 'bowling'
  | 'ball-result'
  | 'over-break'
  | 'innings-break'
  | 'match-over'
  | 'super-over';

export interface BallEvent {
  overNum: number;
  ballNum: number;
  runs: number;
  isWicket: boolean;
  isExtra: boolean;
  extraType?: 'wide' | 'no_ball';
  shotType?: ShotType;
  deliveryType?: DeliveryType;
  commentary: string;
}

export interface InningsState {
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  wickets: number;
  balls: number;
  extras: number;
  events: BallEvent[];
  target?: number;
}

interface MatchState {
  matchId: string;
  team1: string;
  team2: string;
  userBatting: boolean;
  currentInnings: 1 | 2;
  innings1: InningsState;
  innings2: InningsState;
  phase: MatchPhase;
  tossWinner: string;
  lastBallResult: BallEvent | null;
  isUserTeamMatch: boolean;

  initMatch: (matchId: string, team1: string, team2: string, userTeam: string | null) => void;
  setTossResult: (winner: string, choice: 'bat' | 'bowl') => void;
  addBallEvent: (event: BallEvent) => void;
  setPhase: (phase: MatchPhase) => void;
  switchInnings: () => void;
  getCurrentInnings: () => InningsState;
  isInningsOver: () => boolean;
  isMatchOver: () => boolean;
  getWinner: () => string | null;
  reset: () => void;
}

const emptyInnings = (batting: string, bowling: string, target?: number): InningsState => ({
  battingTeam: batting,
  bowlingTeam: bowling,
  runs: 0,
  wickets: 0,
  balls: 0,
  extras: 0,
  events: [],
  target,
});

export const useMatchStore = create<MatchState>()((set, get) => ({
  matchId: '',
  team1: '',
  team2: '',
  userBatting: true,
  currentInnings: 1,
  innings1: emptyInnings('', ''),
  innings2: emptyInnings('', ''),
  phase: 'pre-match',
  tossWinner: '',
  lastBallResult: null,
  isUserTeamMatch: false,

  initMatch: (matchId, team1, team2, userTeam) => {
    set({
      matchId,
      team1,
      team2,
      currentInnings: 1,
      innings1: emptyInnings(team1, team2),
      innings2: emptyInnings(team2, team1),
      phase: 'toss',
      tossWinner: '',
      lastBallResult: null,
      isUserTeamMatch: userTeam !== null && (team1 === userTeam || team2 === userTeam),
    });
  },

  setTossResult: (winner, choice) => {
    const { team1, team2 } = get();
    const battingFirst = choice === 'bat' ? winner : (winner === team1 ? team2 : team1);
    const bowlingFirst = battingFirst === team1 ? team2 : team1;

    set({
      tossWinner: winner,
      innings1: emptyInnings(battingFirst, bowlingFirst),
      innings2: emptyInnings(bowlingFirst, battingFirst),
      phase: 'batting',
      userBatting: true,
    });
  },

  addBallEvent: (event) => {
    const state = get();
    const inningsKey = state.currentInnings === 1 ? 'innings1' : 'innings2';
    const innings = state[inningsKey];

    const isLegal = !event.isExtra || event.extraType === 'no_ball';
    const updatedInnings: InningsState = {
      ...innings,
      runs: innings.runs + event.runs + (event.isExtra ? 1 : 0),
      wickets: innings.wickets + (event.isWicket ? 1 : 0),
      balls: innings.balls + (isLegal ? 1 : 0),
      extras: innings.extras + (event.isExtra ? 1 : 0),
      events: [...innings.events, event],
    };

    set({
      [inningsKey]: updatedInnings,
      lastBallResult: event,
      phase: 'ball-result',
    });
  },

  setPhase: (phase) => set({ phase }),

  switchInnings: () => {
    const { innings1 } = get();
    set({
      currentInnings: 2,
      innings2: emptyInnings(
        innings1.bowlingTeam,
        innings1.battingTeam,
        innings1.runs + 1
      ),
      phase: 'innings-break',
      userBatting: false,
    });
  },

  getCurrentInnings: () => {
    const state = get();
    return state.currentInnings === 1 ? state.innings1 : state.innings2;
  },

  isInningsOver: () => {
    const innings = get().getCurrentInnings();
    return innings.balls >= TOTAL_BALLS || innings.wickets >= MAX_WICKETS;
  },

  isMatchOver: () => {
    const { currentInnings, innings2 } = get();
    if (currentInnings === 1) return false;
    // Second innings: check if target chased or all out / overs done
    if (innings2.runs >= (innings2.target || Infinity)) return true;
    if (innings2.balls >= TOTAL_BALLS) return true;
    if (innings2.wickets >= MAX_WICKETS) return true;
    // Can also end if team1 score already surpassed
    return false;
  },

  getWinner: () => {
    const { innings1, innings2 } = get();
    if (innings2.runs > innings1.runs) return innings2.battingTeam;
    if (innings1.runs > innings2.runs) return innings1.battingTeam;
    return null; // tie
  },

  reset: () =>
    set({
      matchId: '',
      team1: '',
      team2: '',
      phase: 'pre-match',
      currentInnings: 1,
      innings1: emptyInnings('', ''),
      innings2: emptyInnings('', ''),
      lastBallResult: null,
    }),
}));
