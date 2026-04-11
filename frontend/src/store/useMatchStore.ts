import { create } from 'zustand';
import type { WicketType } from '../engine/MatchSimulator';

export type ShotType = 'defense' | 'drive' | 'pull' | 'cut' | 'loft' | 'sweep';
export type DeliveryType = 'fast' | 'swing' | 'spin' | 'yorker' | 'bouncer' | 'slower';
export type MatchPhase =
  | 'pre-match'
  | 'toss-flip'
  | 'toss-result'
  | 'toss-choice'
  | 'batting'
  | 'bowling'
  | 'ball-animating'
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
  wicketType?: WicketType;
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
  fours: number;
  sixes: number;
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
  tossUserWon: boolean;
  lastBallResult: BallEvent | null;
  isUserTeamMatch: boolean;
  freeHit: boolean;

  initMatch: (matchId: string, team1: string, team2: string, userTeam: string | null) => void;
  flipToss: (userTeam: string) => void;
  setTossChoice: (choice: 'bat' | 'bowl', userTeam: string) => void;
  addBallEvent: (event: BallEvent) => void;
  setPhase: (phase: MatchPhase) => void;
  switchInnings: () => void;
  getCurrentInnings: () => InningsState;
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
  fours: 0,
  sixes: 0,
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
  tossUserWon: false,
  lastBallResult: null,
  isUserTeamMatch: false,
  freeHit: false,

  initMatch: (matchId, team1, team2, userTeam) => {
    set({
      matchId,
      team1,
      team2,
      currentInnings: 1,
      innings1: emptyInnings(team1, team2),
      innings2: emptyInnings(team2, team1),
      phase: 'toss-flip',
      tossWinner: '',
      tossUserWon: false,
      lastBallResult: null,
      isUserTeamMatch: userTeam !== null && (team1 === userTeam || team2 === userTeam),
      freeHit: false,
    });
  },

  flipToss: (userTeam) => {
    const { team1, team2 } = get();
    const opponent = userTeam === team1 ? team2 : team1;
    // True 50/50 coin flip
    const userWon = Math.random() < 0.5;
    const winner = userWon ? userTeam : opponent;

    set({
      tossWinner: winner,
      tossUserWon: userWon,
      phase: userWon ? 'toss-choice' : 'toss-result',
    });

    // If opponent won, auto-decide after a delay (AI chooses based on strength)
    if (!userWon) {
      const opponentTeam = teamsByCode[opponent];
      // AI prefers batting if batting strength > bowling strength
      const aiBats = (opponentTeam?.battingStrength || 60) >= (opponentTeam?.bowlingStrength || 60);
      const choice = aiBats ? 'bat' : 'bowl';
      // We'll set this up in the component via setTimeout
      const battingFirst = choice === 'bat' ? opponent : userTeam;
      const bowlingFirst = battingFirst === team1 ? team2 : team1;
      set({
        innings1: emptyInnings(battingFirst, bowlingFirst),
        innings2: emptyInnings(bowlingFirst, battingFirst),
      });
    }
  },

  setTossChoice: (choice, userTeam) => {
    const { team1, team2, tossUserWon, tossWinner } = get();
    const chooser = tossUserWon ? userTeam : tossWinner;
    const other = chooser === team1 ? team2 : team1;
    const battingFirst = choice === 'bat' ? chooser : other;
    const bowlingFirst = battingFirst === team1 ? team2 : team1;

    const isBattingFirst = battingFirst === userTeam;

    set({
      innings1: emptyInnings(battingFirst, bowlingFirst),
      innings2: emptyInnings(bowlingFirst, battingFirst),
      phase: isBattingFirst ? 'batting' : 'bowling',
      userBatting: isBattingFirst,
    });
  },

  addBallEvent: (event) => {
    const state = get();
    const inningsKey = state.currentInnings === 1 ? 'innings1' : 'innings2';
    const innings = state[inningsKey];

    // Free hit: can't be out (except run out) on a free hit
    const isOnFreeHit = state.freeHit;
    const actualWicket = event.isWicket && !isOnFreeHit;

    const isLegal = !event.isExtra || event.extraType === 'no_ball';
    const extraRuns = event.isExtra ? 1 : 0;

    const updatedInnings: InningsState = {
      ...innings,
      runs: innings.runs + event.runs + extraRuns,
      wickets: innings.wickets + (actualWicket ? 1 : 0),
      balls: innings.balls + (isLegal ? 1 : 0),
      extras: innings.extras + (event.isExtra ? 1 : 0),
      fours: innings.fours + (event.runs === 4 ? 1 : 0),
      sixes: innings.sixes + (event.runs === 6 ? 1 : 0),
      events: [...innings.events, {
        ...event,
        isWicket: actualWicket,
        commentary: isOnFreeHit && event.isWicket
          ? 'FREE HIT! Cannot be out! ' + event.commentary
          : event.commentary,
      }],
    };

    // Next ball is a free hit if this was a no ball
    const nextFreeHit = event.extraType === 'no_ball';

    set({
      [inningsKey]: updatedInnings,
      lastBallResult: { ...event, isWicket: actualWicket },
      phase: 'ball-result',
      freeHit: nextFreeHit,
    });
  },

  setPhase: (phase) => set({ phase }),

  switchInnings: () => {
    const { innings1 } = get();
    // Determine who bats second
    const secondBatter = innings1.bowlingTeam;
    const secondBowler = innings1.battingTeam;

    set({
      currentInnings: 2,
      innings2: emptyInnings(secondBatter, secondBowler, innings1.runs + 1),
      phase: 'innings-break',
      freeHit: false,
    });
  },

  getCurrentInnings: () => {
    const state = get();
    return state.currentInnings === 1 ? state.innings1 : state.innings2;
  },

  getWinner: () => {
    const { innings1, innings2 } = get();
    if (innings2.runs > innings1.runs) return innings2.battingTeam;
    if (innings1.runs > innings2.runs) return innings1.battingTeam;
    return null;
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
      freeHit: false,
    }),
}));

// Need teamsByCode for AI toss decision
import { teamsByCode } from '../data/teams';
