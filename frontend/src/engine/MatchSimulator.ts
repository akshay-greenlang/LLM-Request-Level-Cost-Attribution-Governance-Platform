import { teamsByCode } from '../data/teams';
import { weightedRandom } from '../utils/random';
import { TOTAL_BALLS, MAX_WICKETS } from '../utils/cricket';
import type { MatchResult } from '../store/useTournamentStore';
import type { ShotType, DeliveryType, BallEvent } from '../store/useMatchStore';

const commentaryTemplates = {
  dot: [
    'Defended solidly, no run.',
    'Good line and length, dot ball.',
    'Beaten outside off, no run.',
    'Played back to the bowler.',
    'Left alone outside off stump.',
    'Pushed to the fielder, no run.',
    'Tight bowling, can\'t score.',
    'Blocks it back down the pitch.',
  ],
  single: [
    'Nudged into the gap for a single.',
    'Quick single taken, good running.',
    'Pushed to mid-off for one.',
    'Worked off the pads for a single.',
    'Deft touch for a quick single.',
    'Rotates the strike with a single.',
    'Tucked behind square for one.',
  ],
  two: [
    'Well placed into the gap, two runs.',
    'Good running between the wickets, two.',
    'Driven through the covers for two.',
    'Pulled away, they come back for two.',
    'Clipped off the pads, two more.',
  ],
  three: [
    'Excellently placed! Three runs taken.',
    'Into the deep, they run three!',
    'Superb running, three completed.',
    'Driven to the deep, three taken.',
  ],
  four: [
    'FOUR! Crashing drive through the covers!',
    'FOUR! Perfectly timed through mid-wicket!',
    'FOUR! Cut away to the boundary!',
    'FOUR! Flicked off the pads, racing away!',
    'FOUR! Punched through extra cover!',
    'FOUR! Swept fine, beats the fielder!',
    'FOUR! Edged and races past the keeper!',
    'FOUR! Glorious on-drive to the fence!',
  ],
  six: [
    'SIX! Massive hit over long-on!',
    'SIX! Launched into the stands!',
    'SIX! Incredible power, out of the ground!',
    'SIX! Scooped over fine leg, audacious!',
    'SIX! Smashed over mid-wicket!',
    'SIX! Reverse swept for maximum!',
    'SIX! Down the ground, into the crowd!',
  ],
  wicket_bowled: [
    'BOWLED! Clean bowled, stumps shattered!',
    'BOWLED! Through the gate! What a delivery!',
    'BOWLED! Played all around it, timber!',
  ],
  wicket_caught: [
    'CAUGHT! Edged and taken by the keeper!',
    'CAUGHT! Skied it, taken at mid-off!',
    'CAUGHT! Caught at deep mid-wicket!',
    'CAUGHT! Brilliant catch in the slips!',
    'CAUGHT! Mistimed to cover, gone!',
    'CAUGHT! Top edge, safe hands at fine leg!',
  ],
  wicket_lbw: [
    'LBW! Stone dead plumb in front!',
    'LBW! Trapped on the crease, finger goes up!',
    'LBW! Nipping back in, hitting middle!',
  ],
  wicket_stumped: [
    'STUMPED! Too far down the pitch!',
    'STUMPED! Quick hands from the keeper!',
  ],
  wicket_runout: [
    'RUN OUT! Direct hit from the fielder!',
    'RUN OUT! Brilliant throw, just short!',
  ],
  wide: [
    'Wide ball, drifting down leg.',
    'Called wide, too far outside off.',
    'Wide, sprayed down the leg side.',
  ],
  noBall: [
    'No ball! Overstepped the crease. Free hit!',
    'No ball! Front foot has landed over the line!',
  ],
};

const pickCommentary = (type: keyof typeof commentaryTemplates): string => {
  const templates = commentaryTemplates[type];
  return templates[Math.floor(Math.random() * templates.length)];
};

// Shot-delivery matchup effectiveness: positive = good for batsman, negative = risky
const shotDeliveryMatchup: Record<ShotType, Record<DeliveryType, number>> = {
  defense:  { fast: 0.3, swing: 0.2, spin: 0.4, yorker: -0.1, bouncer: 0.1, slower: 0.3 },
  drive:    { fast: 0.1, swing: -0.2, spin: 0.2, yorker: -0.4, bouncer: -0.3, slower: 0.2 },
  pull:     { fast: 0.0, swing: -0.1, spin: -0.2, yorker: -0.5, bouncer: 0.4, slower: -0.1 },
  cut:      { fast: 0.1, swing: 0.0, spin: 0.3, yorker: -0.5, bouncer: 0.1, slower: 0.2 },
  loft:     { fast: -0.2, swing: -0.3, spin: 0.2, yorker: -0.4, bouncer: -0.2, slower: 0.3 },
  sweep:    { fast: -0.3, swing: -0.2, spin: 0.4, yorker: -0.5, bouncer: -0.4, slower: 0.1 },
};

export type WicketType = 'bowled' | 'caught' | 'lbw' | 'stumped' | 'run_out';

const pickWicketType = (delivery: DeliveryType): { type: WicketType; commentary: string } => {
  const weights: Record<DeliveryType, [WicketType, number][]> = {
    fast:    [['bowled', 30], ['caught', 40], ['lbw', 20], ['run_out', 10]],
    swing:   [['bowled', 25], ['caught', 35], ['lbw', 30], ['run_out', 10]],
    spin:    [['bowled', 15], ['caught', 30], ['lbw', 20], ['stumped', 25], ['run_out', 10]],
    yorker:  [['bowled', 50], ['lbw', 30], ['caught', 15], ['run_out', 5]],
    bouncer: [['caught', 60], ['bowled', 5], ['run_out', 10], ['lbw', 5]],
    slower:  [['caught', 40], ['bowled', 20], ['stumped', 15], ['lbw', 15], ['run_out', 10]],
  };

  const options = weights[delivery] || weights.fast;
  const types = options.map(([t]) => t);
  const w = options.map(([, w]) => w);
  const wType = weightedRandom(types, w);

  const commentaryMap: Record<WicketType, keyof typeof commentaryTemplates> = {
    bowled: 'wicket_bowled',
    caught: 'wicket_caught',
    lbw: 'wicket_lbw',
    stumped: 'wicket_stumped',
    run_out: 'wicket_runout',
  };

  return { type: wType, commentary: pickCommentary(commentaryMap[wType]) };
};

export interface BallOutcome {
  event: BallEvent;
  wicketType?: WicketType;
}

// Core ball simulation with proper cricket rules
export const simulateBall = (
  battingStrength: number,
  bowlingStrength: number,
  wicketsFallen: number,
  ballsBowled: number,
  target?: number,
  currentRuns?: number,
  timingAccuracy?: number, // 0-1, 0.5 = perfect
  shotType?: ShotType,
  deliveryType?: DeliveryType
): BallEvent => {
  const overNum = Math.floor(ballsBowled / 6);
  const ballNum = ballsBowled % 6;

  // Default delivery/shot if not specified (AI)
  const shot: ShotType = shotType || (['defense', 'drive', 'pull', 'cut', 'loft', 'sweep'] as ShotType[])[Math.floor(Math.random() * 6)];
  const delivery: DeliveryType = deliveryType || (['fast', 'swing', 'spin', 'yorker', 'bouncer', 'slower'] as DeliveryType[])[Math.floor(Math.random() * 6)];

  // Base probabilities: [dot, 1, 2, 3, 4, 6, wicket, wide, noBall]
  let probs = [32, 26, 10, 3, 10, 4, 8, 5, 2];

  // Team strength modifiers (relative to average of 65)
  const batMod = (battingStrength - 65) / 100;
  const bowlMod = (bowlingStrength - 65) / 100;

  // Batting makes runs easier, fewer wickets
  probs[0] -= batMod * 8;
  probs[1] += batMod * 3;
  probs[4] += batMod * 4;
  probs[5] += batMod * 2;
  probs[6] -= batMod * 6;

  // Bowling makes dots/wickets more likely
  probs[0] += bowlMod * 6;
  probs[6] += bowlMod * 5;
  probs[4] -= bowlMod * 3;
  probs[5] -= bowlMod * 2;
  probs[1] -= bowlMod * 2;

  // Shot-delivery matchup
  const matchup = shotDeliveryMatchup[shot]?.[delivery] || 0;
  if (matchup > 0) {
    // Good matchup for batsman
    probs[4] += matchup * 8;
    probs[5] += matchup * 5;
    probs[6] -= matchup * 4;
    probs[0] -= matchup * 6;
  } else if (matchup < 0) {
    // Bad matchup - risky
    probs[6] += Math.abs(matchup) * 10;
    probs[0] += Math.abs(matchup) * 5;
    probs[4] -= Math.abs(matchup) * 5;
    probs[5] -= Math.abs(matchup) * 4;
  }

  // Death overs (last over) - more aggressive
  if (overNum >= 4) {
    probs[4] += 3;
    probs[5] += 2;
    probs[6] += 2;
    probs[0] -= 4;
  }

  // Wickets fallen pressure: tail-enders are worse
  if (wicketsFallen >= 7) {
    probs[6] += 5;
    probs[0] += 5;
    probs[4] -= 3;
    probs[5] -= 3;
  } else if (wicketsFallen >= 5) {
    probs[6] += 2;
    probs[4] -= 1;
  }

  // Chasing pressure
  if (target !== undefined && currentRuns !== undefined) {
    const needed = target - currentRuns;
    const ballsLeft = TOTAL_BALLS - ballsBowled;
    if (ballsLeft > 0) {
      const reqRate = (needed / ballsLeft) * 6;
      if (reqRate > 18) {
        // Almost impossible - desperate
        probs[5] += 6;
        probs[4] += 4;
        probs[6] += 6;
        probs[0] -= 10;
      } else if (reqRate > 12) {
        probs[5] += 3;
        probs[4] += 2;
        probs[6] += 3;
        probs[0] -= 5;
      } else if (reqRate > 8) {
        probs[5] += 1;
        probs[4] += 1;
        probs[6] += 1;
      } else if (reqRate < 4 && needed > 0) {
        // Easy chase - play safe
        probs[0] += 5;
        probs[1] += 3;
        probs[6] -= 3;
      }
    }
  }

  // Timing accuracy (user-played matches)
  if (timingAccuracy !== undefined) {
    const timing = Math.abs(timingAccuracy - 0.5) * 2; // 0 = perfect, 1 = worst

    if (timing < 0.12) {
      // Perfect timing - sweetspot
      probs[4] += 12;
      probs[5] += 8;
      probs[6] -= 6;
      probs[0] -= 10;
    } else if (timing < 0.25) {
      // Good timing
      probs[4] += 5;
      probs[1] += 4;
      probs[5] += 2;
      probs[6] -= 3;
      probs[0] -= 5;
    } else if (timing < 0.45) {
      // Average timing
      probs[1] += 2;
      probs[0] += 2;
    } else if (timing < 0.65) {
      // Poor timing
      probs[6] += 5;
      probs[0] += 8;
      probs[4] -= 4;
      probs[5] -= 3;
    } else {
      // Terrible timing / miss
      probs[6] += 12;
      probs[0] += 10;
      probs[4] -= 6;
      probs[5] -= 5;
      probs[1] -= 4;
    }
  }

  // Clamp all probabilities to minimum 0.5
  probs = probs.map((p) => Math.max(p, 0.5));

  const outcomes = ['dot', '1', '2', '3', '4', '6', 'wicket', 'wide', 'noBall'] as const;
  const outcome = weightedRandom([...outcomes], probs);

  let runs = 0;
  let isWicket = false;
  let isExtra = false;
  let extraType: 'wide' | 'no_ball' | undefined;
  let commentary = '';
  let wicketType: WicketType | undefined;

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
    case 'wicket': {
      isWicket = true;
      const wk = pickWicketType(delivery);
      wicketType = wk.type;
      commentary = wk.commentary;
      break;
    }
    case 'wide':
      runs = 0;
      isExtra = true;
      extraType = 'wide';
      commentary = pickCommentary('wide');
      break;
    case 'noBall':
      runs = 0;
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
    wicketType,
    isExtra,
    extraType,
    shotType: shot,
    deliveryType: delivery,
    commentary,
  };
};

interface SimInnings {
  runs: number;
  wickets: number;
  balls: number;
  extras: number;
  events: BallEvent[];
}

const simulateInnings = (
  battingTeamCode: string,
  bowlingTeamCode: string,
  target?: number
): SimInnings => {
  const battingTeam = teamsByCode[battingTeamCode];
  const bowlingTeam = teamsByCode[bowlingTeamCode];
  const batStr = battingTeam?.battingStrength || 60;
  const bowlStr = bowlingTeam?.bowlingStrength || 60;

  const innings: SimInnings = { runs: 0, wickets: 0, balls: 0, extras: 0, events: [] };

  while (innings.balls < TOTAL_BALLS && innings.wickets < MAX_WICKETS) {
    if (target !== undefined && innings.runs >= target) break;

    const event = simulateBall(
      batStr, bowlStr, innings.wickets, innings.balls,
      target, innings.runs
    );

    const isLegal = !event.isExtra || event.extraType === 'no_ball';
    innings.runs += event.runs + (event.isExtra ? 1 : 0);
    innings.wickets += event.isWicket ? 1 : 0;
    innings.extras += event.isExtra ? 1 : 0;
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
  // Coin toss - truly random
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
    if (stage !== 'group') {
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

  for (let ball = 0; ball < 6 && wickets < 2; ball++) {
    if (target !== undefined && runs >= target) break;
    const event = simulateBall(batStr, bowlStr, wickets, ball, target, runs);
    runs += event.runs;
    if (event.isWicket) wickets++;
  }
  return { runs };
};
