import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore, type ShotType, type DeliveryType } from '../store/useMatchStore';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore, type MatchResult } from '../store/useTournamentStore';
import { teamsByCode } from '../data/teams';
import { simulateBall } from '../engine/MatchSimulator';
import { drawCricketField, drawTimingMeter, drawShotResult, drawBallTrajectory } from '../game/CricketField';
import { ballsToOversString, calculateRunRate, TOTAL_BALLS, MAX_WICKETS } from '../utils/cricket';

const SHOT_OPTIONS: { type: ShotType; label: string; icon: string }[] = [
  { type: 'defense', label: 'Defend', icon: '🛡️' },
  { type: 'drive', label: 'Drive', icon: '➡️' },
  { type: 'pull', label: 'Pull', icon: '↩️' },
  { type: 'cut', label: 'Cut', icon: '✂️' },
  { type: 'loft', label: 'Loft', icon: '⬆️' },
  { type: 'sweep', label: 'Sweep', icon: '🧹' },
];

const DELIVERY_OPTIONS: { type: DeliveryType; label: string; icon: string }[] = [
  { type: 'fast', label: 'Fast', icon: '💨' },
  { type: 'swing', label: 'Swing', icon: '🌊' },
  { type: 'spin', label: 'Spin', icon: '🔄' },
  { type: 'yorker', label: 'Yorker', icon: '🎯' },
  { type: 'bouncer', label: 'Bounce', icon: '⬆️' },
  { type: 'slower', label: 'Slower', icon: '🐢' },
];

export default function MatchScreen() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const userTeam = useGameStore((s) => s.userTeam)!;

  const {
    phase, team1, team2, innings1, innings2, currentInnings,
    tossWinner, tossUserWon, initMatch, flipToss, setTossChoice,
    addBallEvent, setPhase, switchInnings, getWinner, freeHit,
  } = useMatchStore();

  const { fixtures, knockoutBracket, recordResult } = useTournamentStore();

  const [timingProgress, setTimingProgress] = useState(0);
  const [ballAnimProgress, setBallAnimProgress] = useState(0);
  const [resultText, setResultText] = useState('');
  const [resultColor, setResultColor] = useState('#ffffff');
  const [resultScale, setResultScale] = useState(0);
  const [selectedShot, setSelectedShot] = useState<ShotType>('drive');
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryType>('fast');
  const [commentary, setCommentary] = useState<string[]>([]);
  const [showInningsBreak, setShowInningsBreak] = useState(false);
  const [coinFlipping, setCoinFlipping] = useState(false);
  const [tossPhaseShown, setTossPhaseShown] = useState(false);

  // Find fixture
  const fixture =
    fixtures.find((f) => f.matchId === matchId) ||
    [...knockoutBracket.r16, ...knockoutBracket.qf, ...knockoutBracket.sf,
      knockoutBracket.third, knockoutBracket.final].find((f) => f?.matchId === matchId);

  // Initialize match
  useEffect(() => {
    if (matchId && fixture) {
      initMatch(matchId, fixture.team1, fixture.team2, userTeam);
    }
  }, [matchId]);

  // Handle AI toss decision
  useEffect(() => {
    if (phase === 'toss-result' && !tossUserWon && !tossPhaseShown) {
      setTossPhaseShown(true);
      // AI auto-picks after a short delay, then start match
      const timer = setTimeout(() => {
        const opTeam = teamsByCode[tossWinner];
        const choice = (opTeam?.battingStrength || 60) >= (opTeam?.bowlingStrength || 60) ? 'bat' : 'bowl';
        setTossChoice(choice, userTeam);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [phase, tossUserWon, tossPhaseShown]);

  // Timing meter animation
  useEffect(() => {
    if (phase !== 'batting' && phase !== 'bowling') return;

    const duration = phase === 'batting' ? 1000 : 1100;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const p = (elapsed % duration) / duration;
      const val = Math.abs(Math.sin(p * Math.PI));
      setTimingProgress(val);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [phase]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const t1 = teamsByCode[innings1.battingTeam || team1];
    const t2 = teamsByCode[innings1.bowlingTeam || team2];

    drawCricketField(
      ctx, rect.width, rect.height,
      t1?.primaryColor || '#3b82f6',
      t2?.primaryColor || '#ef4444'
    );

    // Timing meter
    if (phase === 'batting' || phase === 'bowling') {
      drawTimingMeter(
        ctx, rect.width * 0.1, rect.height * 0.82,
        rect.width * 0.8, timingProgress, freeHit
      );
    }

    // Ball animation
    if (phase === 'ball-animating') {
      const startX = rect.width / 2;
      const startY = rect.height * 0.2;
      const endX = rect.width / 2 + (Math.random() - 0.5) * 20;
      const endY = rect.height * 0.55;
      drawBallTrajectory(ctx, startX, startY, endX, endY, ballAnimProgress);
    }

    // Result text
    if (resultText && resultScale > 0) {
      drawShotResult(ctx, rect.width / 2, rect.height * 0.35, resultText, resultColor, resultScale);
    }
  }, [phase, timingProgress, ballAnimProgress, resultText, resultScale, team1, team2, innings1, freeHit]);

  const getCurrentInnings = () => currentInnings === 1 ? innings1 : innings2;
  const isUserBattingFirst = () => innings1.battingTeam === userTeam;

  const handleTap = useCallback(() => {
    if (phase === 'batting') {
      performBatting();
    } else if (phase === 'bowling') {
      performBowling();
    } else if (phase === 'ball-result') {
      proceedAfterResult();
    }
  }, [phase, timingProgress, currentInnings, innings1, innings2, selectedShot, selectedDelivery, freeHit]);

  const performBatting = () => {
    const innings = getCurrentInnings();
    const battingTeam = teamsByCode[innings.battingTeam];
    const bowlingTeam = teamsByCode[innings.bowlingTeam];

    const event = simulateBall(
      battingTeam?.battingStrength || 60,
      bowlingTeam?.bowlingStrength || 60,
      innings.wickets, innings.balls,
      innings.target, innings.runs,
      timingProgress,
      selectedShot,
      undefined // AI chooses delivery
    );

    setPhase('ball-animating');
    setBallAnimProgress(0);

    // Animate ball
    let start = Date.now();
    const animDuration = 500;
    const anim = () => {
      const elapsed = Date.now() - start;
      const p = Math.min(elapsed / animDuration, 1);
      setBallAnimProgress(p);
      if (p < 1) {
        requestAnimationFrame(anim);
      } else {
        showResult(event);
      }
    };
    requestAnimationFrame(anim);
  };

  const performBowling = () => {
    const innings = getCurrentInnings();
    const battingTeam = teamsByCode[innings.battingTeam];
    const bowlingTeam = teamsByCode[innings.bowlingTeam];

    // Bowling: good timing = good line/length = harder for batsman
    const event = simulateBall(
      battingTeam?.battingStrength || 60,
      bowlingTeam?.bowlingStrength || 60,
      innings.wickets, innings.balls,
      innings.target, innings.runs,
      1 - timingProgress, // Inverse timing for bowling
      undefined, // AI chooses shot
      selectedDelivery
    );

    setPhase('ball-animating');
    setBallAnimProgress(0);

    let start = Date.now();
    const animDuration = 500;
    const anim = () => {
      const elapsed = Date.now() - start;
      const p = Math.min(elapsed / animDuration, 1);
      setBallAnimProgress(p);
      if (p < 1) {
        requestAnimationFrame(anim);
      } else {
        showResult(event);
      }
    };
    requestAnimationFrame(anim);
  };

  const showResult = (event: ReturnType<typeof simulateBall>) => {
    addBallEvent(event);

    if (event.isWicket) {
      setResultText('WICKET!');
      setResultColor('#ef4444');
    } else if (event.isExtra) {
      setResultText(event.extraType === 'wide' ? 'WIDE' : 'NO BALL');
      setResultColor('#f97316');
    } else if (event.runs === 6) {
      setResultText('SIX!');
      setResultColor('#f59e0b');
    } else if (event.runs === 4) {
      setResultText('FOUR!');
      setResultColor('#10b981');
    } else if (event.runs === 0) {
      setResultText('DOT');
      setResultColor('#64748b');
    } else {
      setResultText(`${event.runs} RUN${event.runs > 1 ? 'S' : ''}`);
      setResultColor('#94a3b8');
    }
    setResultScale(1);
    setCommentary((prev) => [event.commentary, ...prev.slice(0, 14)]);

    setTimeout(() => {
      setResultText('');
      setResultScale(0);
    }, 900);
  };

  const proceedAfterResult = () => {
    const state = useMatchStore.getState();
    const innings = state.currentInnings === 1 ? state.innings1 : state.innings2;

    // Check if second innings target chased
    if (state.currentInnings === 2 && innings.target && innings.runs >= innings.target) {
      endMatch();
      return;
    }

    // Check if innings over
    if (innings.balls >= TOTAL_BALLS || innings.wickets >= MAX_WICKETS) {
      if (state.currentInnings === 1) {
        setShowInningsBreak(true);
      } else {
        endMatch();
      }
      return;
    }

    // Check over break
    if (innings.balls > 0 && innings.balls % 6 === 0) {
      // Brief over break display then continue
    }

    // Continue batting/bowling
    const isBatting = state.currentInnings === 1
      ? isUserBattingFirst()
      : !isUserBattingFirst();
    setPhase(isBatting ? 'batting' : 'bowling');
  };

  const handleInningsBreak = () => {
    setShowInningsBreak(false);
    switchInnings();
    setCommentary([]);
    setTimeout(() => {
      setPhase(isUserBattingFirst() ? 'bowling' : 'batting');
    }, 300);
  };

  const endMatch = () => {
    setPhase('match-over');
    const state = useMatchStore.getState();
    const winner = state.innings2.runs > state.innings1.runs
      ? state.innings2.battingTeam
      : state.innings1.runs > state.innings2.runs
      ? state.innings1.battingTeam
      : null;

    const result: MatchResult = {
      matchId: matchId!,
      team1: state.innings1.battingTeam,
      team2: state.innings1.bowlingTeam,
      team1Runs: state.innings1.runs,
      team1Wickets: state.innings1.wickets,
      team1Balls: state.innings1.balls,
      team2Runs: state.innings2.runs,
      team2Wickets: state.innings2.wickets,
      team2Balls: state.innings2.balls,
      winner,
      stage: fixture?.stage || 'group',
    };
    recordResult(result);
  };

  const handleCoinFlip = () => {
    setCoinFlipping(true);
    setTimeout(() => {
      flipToss(userTeam);
      setCoinFlipping(false);
    }, 1500);
  };

  const handleTossChoice = (choice: 'bat' | 'bowl') => {
    setTossChoice(choice, userTeam);
  };

  const currentInn = getCurrentInnings();
  const currentBatTeam = teamsByCode[currentInn.battingTeam];
  const currentBowlTeam = teamsByCode[currentInn.bowlingTeam];
  const isUserBatting = phase === 'batting';
  const isUserBowling = phase === 'bowling';

  return (
    <div className="h-full flex flex-col bg-bg-primary relative">
      {/* Scoreboard Header */}
      <div className="glass-strong px-4 py-2.5 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">{currentBatTeam?.flag}</span>
            <div>
              <span className="text-lg font-bold text-text-primary">
                {currentInn.runs}/{currentInn.wickets}
              </span>
              <span className="text-[10px] text-text-muted ml-1.5">
                ({ballsToOversString(currentInn.balls)})
              </span>
            </div>
          </div>
          <div className="text-center">
            {freeHit && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cricket-gold/30 text-cricket-gold font-bold animate-pulse">
                FREE HIT
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="text-[10px] text-text-secondary">
              RR: {calculateRunRate(currentInn.runs, currentInn.balls).toFixed(1)}
            </div>
            {currentInn.target && (
              <div className="text-[10px] text-cricket-gold font-medium">
                Need {Math.max(0, currentInn.target - currentInn.runs)} off {Math.max(0, TOTAL_BALLS - currentInn.balls)}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[9px] text-text-muted">
            vs {currentBowlTeam?.flag} {currentBowlTeam?.shortName}
          </span>
          <span className="text-[9px] text-text-muted">
            {currentInnings === 1 ? '1st Innings' : `Target: ${currentInn.target}`}
          </span>
          {currentInn.fours + currentInn.sixes > 0 && (
            <span className="text-[9px] text-text-muted">
              4s: {currentInn.fours} | 6s: {currentInn.sixes}
            </span>
          )}
        </div>
      </div>

      {/* Canvas - click to play */}
      <canvas
        ref={canvasRef}
        className="flex-1 w-full"
        style={{ touchAction: 'none' }}
        onClick={(phase === 'batting' || phase === 'bowling' || phase === 'ball-result') ? handleTap : undefined}
      />

      {/* Bottom Controls */}
      <div className="glass-strong px-3 py-2.5 z-20">
        {/* Commentary */}
        {commentary.length > 0 && (
          <div className="mb-2 max-h-10 overflow-hidden">
            <p className="text-[11px] text-text-primary font-medium truncate">
              {ballsToOversString(currentInn.balls)} - {commentary[0]}
            </p>
          </div>
        )}

        {/* Batting controls */}
        {isUserBatting && (
          <div>
            <p className="text-[10px] text-text-muted mb-1.5 text-center">Choose shot & TAP to bat</p>
            <div className="grid grid-cols-6 gap-1.5">
              {SHOT_OPTIONS.map((s) => (
                <button
                  key={s.type}
                  onClick={(e) => { e.stopPropagation(); setSelectedShot(s.type); }}
                  className={`flex flex-col items-center py-1.5 px-1 rounded-lg text-[9px] transition-all ${
                    selectedShot === s.type
                      ? 'bg-cricket-green/30 ring-1 ring-cricket-green text-cricket-green'
                      : 'bg-bg-elevated/50 text-text-muted'
                  }`}
                >
                  <span className="text-sm">{s.icon}</span>
                  <span className="mt-0.5">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bowling controls */}
        {isUserBowling && (
          <div>
            <p className="text-[10px] text-text-muted mb-1.5 text-center">Choose delivery & TAP to bowl</p>
            <div className="grid grid-cols-6 gap-1.5">
              {DELIVERY_OPTIONS.map((d) => (
                <button
                  key={d.type}
                  onClick={(e) => { e.stopPropagation(); setSelectedDelivery(d.type); }}
                  className={`flex flex-col items-center py-1.5 px-1 rounded-lg text-[9px] transition-all ${
                    selectedDelivery === d.type
                      ? 'bg-cricket-blue/30 ring-1 ring-cricket-blue text-cricket-blue'
                      : 'bg-bg-elevated/50 text-text-muted'
                  }`}
                >
                  <span className="text-sm">{d.icon}</span>
                  <span className="mt-0.5">{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ball animating */}
        {phase === 'ball-animating' && (
          <p className="text-xs text-text-muted text-center py-2">...</p>
        )}

        {/* Ball result - tap to continue */}
        {phase === 'ball-result' && (
          <p className="text-xs text-text-muted text-center py-2">Tap the field to continue</p>
        )}
      </div>

      {/* === OVERLAYS === */}

      {/* Toss Flip */}
      <AnimatePresence>
        {phase === 'toss-flip' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              {/* Match card */}
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="text-center">
                  <span className="text-3xl">{teamsByCode[team1]?.flag}</span>
                  <p className="text-xs text-text-primary mt-1">{teamsByCode[team1]?.shortName}</p>
                </div>
                <span className="text-lg text-text-muted font-bold">vs</span>
                <div className="text-center">
                  <span className="text-3xl">{teamsByCode[team2]?.flag}</span>
                  <p className="text-xs text-text-primary mt-1">{teamsByCode[team2]?.shortName}</p>
                </div>
              </div>

              {/* Coin */}
              <motion.div
                animate={coinFlipping ? {
                  rotateY: [0, 360, 720, 1080, 1440],
                  scale: [1, 1.3, 1.1, 1.2, 1],
                } : {}}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="text-6xl mb-6"
              >
                🪙
              </motion.div>

              <h2 className="text-xl font-bold text-text-primary mb-2">The Toss</h2>
              <p className="text-sm text-text-secondary mb-6">
                {coinFlipping ? 'Flipping the coin...' : 'Tap to flip the coin'}
              </p>

              {!coinFlipping && (
                <button
                  onClick={handleCoinFlip}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-gold to-amber-500 text-white font-bold active:scale-95 transition-transform"
                >
                  Flip Coin
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toss Result - User lost */}
      <AnimatePresence>
        {phase === 'toss-result' && !tossUserWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <div className="text-5xl mb-4">😔</div>
              <h2 className="text-xl font-bold text-text-primary mb-2">Toss Lost!</h2>
              <p className="text-sm text-text-secondary mb-3">
                {teamsByCode[tossWinner]?.name} won the toss
              </p>
              <p className="text-xs text-cricket-gold">
                {teamsByCode[tossWinner]?.name} is deciding...
              </p>
              <div className="mt-4">
                <div className="w-8 h-8 border-2 border-cricket-gold border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toss Choice - User won */}
      <AnimatePresence>
        {phase === 'toss-choice' && tossUserWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <div className="text-5xl mb-4">🎉</div>
              <h2 className="text-xl font-bold text-text-primary mb-2">Toss Won!</h2>
              <p className="text-sm text-text-secondary mb-6">
                What would you like to do?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleTossChoice('bat')}
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
                >
                  🏏 Bat First
                </button>
                <button
                  onClick={() => handleTossChoice('bowl')}
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cricket-blue to-blue-600 text-white font-bold active:scale-95 transition-transform"
                >
                  ⚾ Bowl First
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Innings Break */}
      <AnimatePresence>
        {showInningsBreak && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <h2 className="text-xl font-bold text-text-primary mb-4">Innings Break</h2>
              <div className="glass rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{teamsByCode[innings1.battingTeam]?.flag}</span>
                    <span className="text-sm font-bold text-text-primary">
                      {teamsByCode[innings1.battingTeam]?.shortName}
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-cricket-gold">
                    {innings1.runs}/{innings1.wickets}
                  </span>
                </div>
                <div className="flex gap-3 mt-2 text-[10px] text-text-muted">
                  <span>Overs: {ballsToOversString(innings1.balls)}</span>
                  <span>4s: {innings1.fours}</span>
                  <span>6s: {innings1.sixes}</span>
                  <span>Extras: {innings1.extras}</span>
                </div>
              </div>
              <p className="text-sm text-text-secondary mb-6">
                <span className="font-bold text-text-primary">{teamsByCode[innings1.bowlingTeam]?.name}</span> need{' '}
                <span className="font-bold text-cricket-gold">{innings1.runs + 1}</span> runs to win
              </p>
              <button
                onClick={handleInningsBreak}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
              >
                Start 2nd Innings
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Match Over */}
      <AnimatePresence>
        {phase === 'match-over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-6 mx-6 max-w-sm w-full text-center"
            >
              <div className="text-5xl mb-3">
                {getWinner() === userTeam ? '🎉' : getWinner() === null ? '🤝' : '😞'}
              </div>
              <h2 className="text-xl font-bold text-text-primary mb-1">
                {getWinner() === userTeam
                  ? 'You Win!'
                  : getWinner() === null
                  ? 'Match Tied!'
                  : `${teamsByCode[getWinner()!]?.name} Wins`}
              </h2>
              {getWinner() !== userTeam && getWinner() !== null && (
                <p className="text-sm text-text-secondary mb-3">Better luck next time!</p>
              )}

              {/* Score summary */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between glass rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span>{teamsByCode[innings1.battingTeam]?.flag}</span>
                    <span className="text-xs font-medium text-text-primary">
                      {teamsByCode[innings1.battingTeam]?.shortName}
                    </span>
                  </div>
                  <span className="font-bold text-text-primary text-sm">
                    {innings1.runs}/{innings1.wickets}
                    <span className="text-[10px] text-text-muted ml-1">({ballsToOversString(innings1.balls)})</span>
                  </span>
                </div>
                <div className="flex items-center justify-between glass rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span>{teamsByCode[innings2.battingTeam]?.flag}</span>
                    <span className="text-xs font-medium text-text-primary">
                      {teamsByCode[innings2.battingTeam]?.shortName}
                    </span>
                  </div>
                  <span className="font-bold text-text-primary text-sm">
                    {innings2.runs}/{innings2.wickets}
                    <span className="text-[10px] text-text-muted ml-1">({ballsToOversString(innings2.balls)})</span>
                  </span>
                </div>
              </div>

              {/* Win margin */}
              {getWinner() && (
                <p className="text-xs text-cricket-green mb-4 font-medium">
                  {getWinner() === innings1.battingTeam
                    ? `Won by ${innings1.runs - innings2.runs} runs`
                    : `Won by ${MAX_WICKETS - innings2.wickets} wickets`
                  }
                </p>
              )}

              <button
                onClick={() => navigate(`/result/${matchId}`)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
              >
                View Scorecard
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
