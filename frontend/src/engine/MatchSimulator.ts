import { teamsByCode } from '../data/teams';
import { weightedRandom } from '../utils/random';
import { TOTAL_BALLS, MAX_WICKETS } from '../utils/cricket';
import type { MatchResult } from '../store/useTournamentStore';
import type { ShotType, DeliveryType, BallEvent } from '../store/useMatchStore';

const SHOT_TYPES: ShotType[] = ['defense', 'drive', 'pull', 'cut', 'loft', 'sweep'];
const DELIVERY_TYPES: DeliveryType[] = ['fast', 'swing', 'spin', 'yorker', 'bouncer', 'slower'];

interface SimInnings {
  runs: number;
  wickets: number;
  balls: number;
  events: BallEvent[];
}

const commentaryTemplates = {
  dot: [
    'Defended solidly, no run.',
    'Good line and length, dot ball.',
    'Beaten outside off, no run.',
    'Played back to the bowler.',
    'Left alone outside off stump.',
  ],
  single: [
    'Nudged into the gap for a single.',
    'Quick single taken, good running.',
    'Pushed to mid-off for one.',
    'Worked off the pads for a single.',
    'Deft touch for a quick single.',
  ],
  two: [
    'Well placed into the gap, two runs.',
    'Good running between the wickets, two.',
    'Driven through the covers for two.',
    'Pulled away, they come back for two.',
  ],
  three: [
    'Excellently placed! Three runs taken.',
    'Into the deep, they run three!',
    'Superb running, three completed.',
  ],
  four: [
    'FOUR! Crashing drive through the covers!',
    'FOUR! Perfectly timed through mid-wicket!',
    'FOUR! Cut away to the boundary!',
    'FOUR! Flicked off the pads, racing away!',
    'FOUR! Punched through extra cover!',
    'FOUR! Swept fine, beats the fielder!',
  ],
  six: [
    'SIX! Massive hit over long-on!',
    'SIX! Launched into the stands!',
    'SIX! Incredible power, out of the ground!',
    'SIX! Scooped over fine leg, audacious!',
    'SIX! Smashed over mid-wicket!',
  ],
  wicket: [
    'OUT! Bowled through the gate!',
    'OUT! Caught at mid-off!',
    'OUT! Edged and taken by the keeper!',
    'OUT! LBW, stone dead plumb!',
    'OUT! Caught at deep mid-wicket!',
    'OUT! Stumped, too far down the pitch!',
    'OUT! Brilliant catch in the slips!',
  ],
  wide: ['Wide ball, drifting down leg.', 'Called wide, too far outside off.'],
  noBall: ['No ball! Overstepped the crease.', 'No ball! Free hit coming up.'],
};

const pickCommentary = (type: keyof typeof commentaryTemplates): string => {
  const templates = commentaryTemplates[type];
  return templates[Math.floor(Math.random() * templates.length)];
};

export const simulateBall = (
  battingStrength: number,
  bowlingStrength: number,
  _wicketsFallen: number,
  ballsBowled: number,
  target?: number,
  currentRuns?: number,
  timingAccuracy?: number // 0-1, 0.5 = perfect. undefined means AI
): BallEvent => {
  const overNum = Math.floor(ballsBowled / 6);
  const ballNum = ballsBowled % 6;

  // Base probabilities: [dot, 1, 2, 3, 4, 6, wicket, wide, noBall]
  let probs = [30, 28, 12, 3, 12, 6, 6, 2, 1];

  // Batting strength modifier (higher = more runs, fewer wickets)
  const batMod = (battingStrength - 60) / 100;
  probs[0] -= batMod * 10; // fewer dots
  probs[4] += batMod * 5;  // more fours
  probs[5] += batMod * 3;  // more sixes
  probs[6] -= batMod * 5;  // fewer wickets

  // Bowling strength modifier
  const bowlMod = (bowlingStrength - 60) / 100;
  probs[0] += bowlMod * 8;
  probs[6] += bowlMod * 4;
  probs[4] -= bowlMod * 4;
  probs[5] -= bowlMod * 2;

  // Death overs (more boundaries & wickets)
  if (overNum >= 4) {
    probs[4] += 4;
    probs[5] += 3;
    probs[6] += 2;
    probs[0] -= 6;
  }

  // Chasing pressure
  if (target !== undefined && currentRuns !== undefined) {
    const needed = target - currentRuns;
    const ballsLeft = TOTAL_BALLS - ballsBowled;
    if (ballsLeft > 0) {
      const reqRate = (needed / ballsLeft) * 6;
      if (reqRate > 12) {
        probs[5] += 5;
        probs[4] += 3;
        probs[6] += 3;
        probs[0] -= 8;
      } else if (reqRate > 8) {
        probs[5] += 2;
        probs[4] += 2;
        probs[6] += 1;
      }
    }
  }

  // Timing accuracy (for user-played matches)
  if (timingAccuracy !== undefined) {
    const timing = Math.abs(timingAccuracy - 0.5) * 2; // 0 = perfect, 1 = worst
    if (timing < 0.15) {
      // Perfect timing
      probs[4] += 10;
      probs[5] += 8;
      probs[6] -= 5;
      probs[0] -= 10;
    } else if (timing < 0.35) {
      // Good timing
      probs[4] += 4;
      probs[1] += 4;
      probs[6] -= 2;
    } else if (timing > 0.7) {
      // Bad timing
      probs[6] += 8;
      probs[0] += 10;
      probs[4] -= 6;
      probs[5] -= 4;
    }
  }

  // Ensure no negative probabilities
  probs = probs.map((p) => Math.max(p, 1));

  const outcomes = ['dot', '1', '2', '3', '4', '6', 'wicket', 'wide', 'noBall'] as const;
  const outcome = weightedRandom([...outcomes], probs);

  const shotType = SHOT_TYPES[Math.floor(Math.random() * SHOT_TYPES.length)];
  const deliveryType = DELIVERY_TYPES[Math.floor(Math.random() * DELIVERY_TYPES.length)];

  let runs = 0;
  let isWicket = false;
  let isExtra = false;
  let extraType: 'wide' | 'no_ball' | undefined;
  let commentary = '';

  switch (outcome) {
    case 'dot':
      runs = 0;
      commentary = pickCommentary('dot');
      break;
    case '1':
      runs = 1;
      commentary = pickCommentary('single');
      break;
    case '2':
      runs = 2;
      commentary = pickCommentary('two');
      break;
    case '3':
      runs = 3;
      commentary = pickCommentary('three');
      break;
    case '4':
      runs = 4;
      commentary = pickCommentary('four');
      break;
    case '6':
      runs = 6;
      commentary = pickCommentary('six');
      break;
    case 'wicket':
      isWicket = true;
      commentary = pickCommentary('wicket');
      break;
    case 'wide':
      runs = 1;
      isExtra = true;
      extraType = 'wide';
      commentary = pickCommentary('wide');
      break;
    case 'noBall':
      runs = 1;
      isExtra = true;
      extraType = 'no_ball';
      commentary = pickCommentary('noBall');
      break;
  }

  return {
    overNum,
    ballNum,
    runs,
    isWicket,
    isExtra,
    extraType,
    shotType,
    deliveryType,
    commentary,
  };
};

const simulateInnings = (
  battingTeamCode: string,
  bowlingTeamCode: string,
  target?: number
): SimInnings => {
  const battingTeam = teamsByCode[battingTeamCode];
  const bowlingTeam = teamsByCode[bowlingTeamCode];
  const batStr = battingTeam?.battingStrength || 60;
  const bowlStr = bowlingTeam?.bowlingStrength || 60;

  const innings: SimInnings = { runs: 0, wickets: 0, balls: 0, events: [] };

  while (innings.balls < TOTAL_BALLS && innings.wickets < MAX_WICKETS) {
    // If chasing and already passed target
    if (target !== undefined && innings.runs >= target) break;

    const event = simulateBall(
      batStr,
      bowlStr,
      innings.wickets,
      innings.balls,
      target,
      innings.runs
    );

    const isLegal = !event.isExtra || event.extraType === 'no_ball';
    innings.runs += event.runs + (event.isExtra ? 1 : 0);
    innings.wickets += event.isWicket ? 1 : 0;
    if (isLegal) innings.balls++;
    innings.events.push(event);
  }

  return innings;
};

export const simulateMatch = (
  team1: string,
  team2: string,
  matchId: string,
  stage: MatchResult['stage']
): MatchResult => {
  // Coin toss - random
  const battingFirst = Math.random() > 0.5 ? team1 : team2;
  const bowlingFirst = battingFirst === team1 ? team2 : team1;

  const innings1 = simulateInnings(battingFirst, bowlingFirst);
  const innings2 = simulateInnings(bowlingFirst, battingFirst, innings1.runs + 1);

  let winner: string | null;
  if (innings2.runs > innings1.runs) {
    winner = bowlingFirst;
  } else if (innings1.runs > innings2.runs) {
    winner = battingFirst;
  } else {
    // Tie - in knockout, we need a super over
    if (stage !== 'group') {
      // Super over: simulate 1 over each
      const so1 = simulateSuperOver(battingFirst, bowlingFirst);
      const so2 = simulateSuperOver(bowlingFirst, battingFirst, so1.runs + 1);
      winner = so2.runs > so1.runs ? bowlingFirst : battingFirst;
    } else {
      winner = null;
    }
  }

  return {
    matchId,
    team1: battingFirst,
    team2: bowlingFirst,
    team1Runs: innings1.runs,
    team1Wickets: innings1.wickets,
    team1Balls: innings1.balls,
    team2Runs: innings2.runs,
    team2Wickets: innings2.wickets,
    team2Balls: innings2.balls,
    winner,
    stage,
    superOver: stage !== 'group' && innings1.runs === innings2.runs,
  };
};

const simulateSuperOver = (
  battingTeam: string,
  bowlingTeam: string,
  target?: number
): { runs: number } => {
  const batStr = teamsByCode[battingTeam]?.battingStrength || 60;
  const bowlStr = teamsByCode[bowlingTeam]?.bowlingStrength || 60;
  let runs = 0;
  let wickets = 0;

  for (let ball = 0; ball < 6 && wickets < MAX_WICKETS; ball++) {
    if (target !== undefined && runs >= target) break;
    const event = simulateBall(batStr, bowlStr, wickets, ball, target, runs);
    runs += event.runs;
    if (event.isWicket) wickets++;
  }
  return { runs };
};
