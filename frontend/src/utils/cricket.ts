export const calculateRunRate = (runs: number, balls: number): number => {
  if (balls === 0) return 0;
  return (runs / balls) * 6;
};

export const calculateRequiredRate = (
  target: number,
  currentRuns: number,
  ballsRemaining: number
): number => {
  if (ballsRemaining <= 0) return Infinity;
  return ((target - currentRuns) / ballsRemaining) * 6;
};

export const calculateNRR = (
  runsScored: number,
  ballsFaced: number,
  runsConceded: number,
  ballsBowled: number
): number => {
  if (ballsFaced === 0 || ballsBowled === 0) return 0;
  return (runsScored / ballsFaced) * 6 - (runsConceded / ballsBowled) * 6;
};

export const ballsToOversString = (balls: number): string => {
  const overs = Math.floor(balls / 6);
  const remaining = balls % 6;
  return remaining === 0 ? `${overs}.0` : `${overs}.${remaining}`;
};

export const formatScore = (runs: number, wickets: number): string =>
  `${runs}/${wickets}`;

export const formatMatchResult = (
  winner: string,
  winnerRuns: number,
  winnerWickets: number,
  loserRuns: number,
  battedFirst: boolean
): string => {
  if (battedFirst) {
    return `${winner} won by ${winnerRuns - loserRuns} runs`;
  }
  return `${winner} won by ${10 - winnerWickets} wickets`;
};

export const TOTAL_OVERS = 5;
export const BALLS_PER_OVER = 6;
export const TOTAL_BALLS = TOTAL_OVERS * BALLS_PER_OVER;
export const MAX_WICKETS = 10;
