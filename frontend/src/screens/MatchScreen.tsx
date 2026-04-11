import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore } from '../store/useMatchStore';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore, type MatchResult } from '../store/useTournamentStore';
import { teamsByCode } from '../data/teams';
import { simulateBall } from '../engine/MatchSimulator';
import { drawCricketField, drawBall, drawTimingMeter, drawShotResult } from '../game/CricketField';
import { ballsToOversString, calculateRunRate, TOTAL_BALLS, MAX_WICKETS } from '../utils/cricket';

export default function MatchScreen() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const userTeam = useGameStore((s) => s.userTeam)!;

  const {
    phase, team1, team2, innings1, innings2, currentInnings,
    initMatch, setTossResult,
    addBallEvent, setPhase, switchInnings,
    getWinner, userBatting,
  } = useMatchStore();

  const { fixtures, knockoutBracket, recordResult } = useTournamentStore();

  const [timingProgress, setTimingProgress] = useState(0);
  const [ballAnimating, setBallAnimating] = useState(false);
  const [resultText, setResultText] = useState('');
  const [resultColor, setResultColor] = useState('#ffffff');
  const [resultScale, setResultScale] = useState(0);
  const [commentary, setCommentary] = useState<string[]>([]);
  const [showInningsBreak, setShowInningsBreak] = useState(false);

  // Find fixture info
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

  // Timing meter animation
  useEffect(() => {
    if (phase !== 'batting' && phase !== 'bowling') return;

    let startTime = Date.now();
    const duration = 1200; // ms for one sweep

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const p = (elapsed % duration) / duration;
      // Oscillate: 0 -> 1 -> 0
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

    const t1 = teamsByCode[team1];
    const t2 = teamsByCode[team2];

    drawCricketField(
      ctx,
      rect.width,
      rect.height,
      t1?.primaryColor || '#ffffff',
      t2?.primaryColor || '#ffffff'
    );

    // Draw timing meter during batting/bowling phases
    if (phase === 'batting' || phase === 'bowling') {
      drawTimingMeter(ctx, rect.width * 0.15, rect.height * 0.82, rect.width * 0.7, timingProgress);
    }

    // Draw ball animation
    if (ballAnimating) {
      const ballY = rect.height * 0.35 + (1 - timingProgress) * rect.height * 0.3;
      drawBall(ctx, rect.width / 2, ballY, 6);
    }

    // Draw result text
    if (resultText && resultScale > 0) {
      drawShotResult(ctx, rect.width / 2, rect.height * 0.3, resultText, resultColor, resultScale);
    }
  }, [phase, timingProgress, ballAnimating, resultText, resultScale, team1, team2]);

  const getCurrentInnings = () => currentInnings === 1 ? innings1 : innings2;

  const handleTap = useCallback(() => {
    if (phase === 'toss') return;

    if (phase === 'batting') {
      // User is batting - timing determines outcome
      const innings = getCurrentInnings();
      const battingTeam = teamsByCode[innings.battingTeam];
      const bowlingTeam = teamsByCode[innings.bowlingTeam];

      const event = simulateBall(
        battingTeam?.battingStrength || 60,
        bowlingTeam?.bowlingStrength || 60,
        innings.wickets,
        innings.balls,
        innings.target,
        innings.runs,
        timingProgress
      );

      setBallAnimating(true);

      // Show result
      setTimeout(() => {
        setBallAnimating(false);
        addBallEvent(event);

        if (event.isWicket) {
          setResultText('OUT!');
          setResultColor('#ef4444');
        } else if (event.runs === 6) {
          setResultText('SIX!');
          setResultColor('#f59e0b');
        } else if (event.runs === 4) {
          setResultText('FOUR!');
          setResultColor('#10b981');
        } else {
          setResultText(event.runs === 0 ? 'DOT' : `${event.runs}`);
          setResultColor(event.runs === 0 ? '#64748b' : '#94a3b8');
        }
        setResultScale(1);
        setCommentary((prev) => [event.commentary, ...prev.slice(0, 9)]);

        // Fade out result
        setTimeout(() => {
          setResultText('');
          setResultScale(0);
          checkInningsEnd();
        }, 800);
      }, 400);
    } else if (phase === 'bowling') {
      // User is bowling
      const innings = getCurrentInnings();
      const battingTeam = teamsByCode[innings.battingTeam];
      const bowlingTeam = teamsByCode[innings.bowlingTeam];

      const event = simulateBall(
        battingTeam?.battingStrength || 60,
        bowlingTeam?.bowlingStrength || 60,
        innings.wickets,
        innings.balls,
        innings.target,
        innings.runs,
        1 - timingProgress // Inverse: good timing for bowler = hard for batsman
      );

      setBallAnimating(true);

      setTimeout(() => {
        setBallAnimating(false);
        addBallEvent(event);

        if (event.isWicket) {
          setResultText('WICKET!');
          setResultColor('#10b981');
        } else if (event.runs >= 4) {
          setResultText(event.runs === 6 ? 'SIX...' : 'FOUR...');
          setResultColor('#ef4444');
        } else {
          setResultText(event.runs === 0 ? 'DOT!' : `${event.runs} run${event.runs > 1 ? 's' : ''}`);
          setResultColor(event.runs === 0 ? '#10b981' : '#f59e0b');
        }
        setResultScale(1);
        setCommentary((prev) => [event.commentary, ...prev.slice(0, 9)]);

        setTimeout(() => {
          setResultText('');
          setResultScale(0);
          checkInningsEnd();
        }, 800);
      }, 400);
    } else if (phase === 'ball-result') {
      // Continue to next ball
      setPhase(userBatting ? 'batting' : 'bowling');
    }
  }, [phase, timingProgress, currentInnings, innings1, innings2, userBatting]);

  const checkInningsEnd = () => {
    const state = useMatchStore.getState();
    const innings = state.currentInnings === 1 ? state.innings1 : state.innings2;

    if (state.currentInnings === 2) {
      // Check if target chased
      if (innings.runs >= (innings.target || Infinity)) {
        endMatch();
        return;
      }
    }

    if (innings.balls >= TOTAL_BALLS || innings.wickets >= MAX_WICKETS) {
      if (state.currentInnings === 1) {
        setShowInningsBreak(true);
      } else {
        endMatch();
      }
    } else {
      // Continue
      setPhase(state.currentInnings === 1 ?
        (isUserBattingFirst() ? 'batting' : 'bowling') :
        (isUserBattingFirst() ? 'bowling' : 'batting'));
    }
  };

  const isUserBattingFirst = () => innings1.battingTeam === userTeam;

  const handleInningsBreak = () => {
    setShowInningsBreak(false);
    switchInnings();
    setCommentary([]);
    setTimeout(() => {
      setPhase(isUserBattingFirst() ? 'bowling' : 'batting');
    }, 500);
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

  const handleMatchEnd = () => {
    navigate(`/result/${matchId}`);
  };

  const handleTossChoice = (choice: 'bat' | 'bowl') => {
    setTossResult(userTeam, choice);
    const battingFirst = choice === 'bat' ? userTeam : (userTeam === team1 ? team2 : team1);
    if (battingFirst === userTeam) {
      setPhase('batting');
    } else {
      setPhase('bowling');
    }
  };

  const currentInn = getCurrentInnings();
  const currentBatTeam = teamsByCode[currentInn.battingTeam];

  return (
    <div className="h-full flex flex-col bg-bg-primary relative" onClick={handleTap}>
      {/* Scoreboard */}
      <div className="glass-strong px-4 py-3 z-20 safe-area-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{currentBatTeam?.flag}</span>
            <div>
              <span className="text-lg font-bold text-text-primary">
                {currentInn.runs}/{currentInn.wickets}
              </span>
              <span className="text-xs text-text-muted ml-2">
                ({ballsToOversString(currentInn.balls)} ov)
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-text-secondary">
              RR: {calculateRunRate(currentInn.runs, currentInn.balls).toFixed(1)}
            </div>
            {currentInn.target && (
              <div className="text-xs text-cricket-gold font-medium">
                Need {currentInn.target - currentInn.runs} off {TOTAL_BALLS - currentInn.balls}
              </div>
            )}
          </div>
        </div>
        {currentInnings === 1 && (
          <div className="text-[10px] text-text-muted mt-1">1st Innings</div>
        )}
        {currentInnings === 2 && (
          <div className="text-[10px] text-text-muted mt-1">
            Target: {currentInn.target} | 1st Inn: {innings1.runs}/{innings1.wickets}
          </div>
        )}
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="flex-1 w-full"
        style={{ touchAction: 'none' }}
      />

      {/* Bottom HUD */}
      <div className="glass-strong px-4 py-3 z-20">
        {/* Commentary */}
        {commentary.length > 0 && (
          <div className="mb-3 max-h-16 overflow-hidden">
            {commentary.slice(0, 2).map((c, i) => (
              <p key={i} className={`text-xs ${i === 0 ? 'text-text-primary font-medium' : 'text-text-muted'}`}>
                {c}
              </p>
            ))}
          </div>
        )}

        {/* Phase-specific controls */}
        {(phase === 'batting' || phase === 'bowling') && (
          <div className="text-center">
            <p className="text-sm text-cricket-green font-medium mb-1">
              {phase === 'batting' ? 'TAP to bat!' : 'TAP to bowl!'}
            </p>
            <p className="text-[10px] text-text-muted">
              Time your tap perfectly for the best result
            </p>
          </div>
        )}

        {phase === 'ball-result' && (
          <div className="text-center">
            <p className="text-xs text-text-muted">Tap to continue</p>
          </div>
        )}
      </div>

      {/* Toss overlay */}
      <AnimatePresence>
        {phase === 'toss' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/70"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <div className="text-5xl mb-4">🪙</div>
              <h2 className="text-xl font-bold text-text-primary mb-2">Toss Won!</h2>
              <p className="text-sm text-text-secondary mb-6">
                {teamsByCode[userTeam]?.name} wins the toss
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleTossChoice('bat')}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
                >
                  Bat First
                </button>
                <button
                  onClick={() => handleTossChoice('bowl')}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cricket-blue to-blue-600 text-white font-bold active:scale-95 transition-transform"
                >
                  Bowl First
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Innings break overlay */}
      <AnimatePresence>
        {showInningsBreak && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/70"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <h2 className="text-xl font-bold text-text-primary mb-2">Innings Break</h2>
              <div className="flex items-center justify-center gap-3 my-4">
                <span className="text-2xl">{currentBatTeam?.flag}</span>
                <span className="text-3xl font-bold text-cricket-gold">
                  {innings1.runs}/{innings1.wickets}
                </span>
              </div>
              <p className="text-sm text-text-secondary mb-6">
                {teamsByCode[innings1.bowlingTeam]?.name} need {innings1.runs + 1} runs to win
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

      {/* Match over overlay */}
      <AnimatePresence>
        {phase === 'match-over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/70"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="glass-strong rounded-3xl p-8 mx-6 max-w-sm w-full text-center"
            >
              <div className="text-5xl mb-4">
                {getWinner() === userTeam ? '🎉' : '😔'}
              </div>
              <h2 className="text-xl font-bold text-text-primary mb-4">
                {getWinner()
                  ? `${teamsByCode[getWinner()!]?.name} Wins!`
                  : 'Match Tied!'}
              </h2>
              <div className="space-y-2 mb-6">
                <div className="flex items-center justify-between glass rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span>{teamsByCode[innings1.battingTeam]?.flag}</span>
                    <span className="text-sm font-medium text-text-primary">
                      {teamsByCode[innings1.battingTeam]?.shortName}
                    </span>
                  </div>
                  <span className="font-bold text-text-primary">
                    {innings1.runs}/{innings1.wickets}
                  </span>
                </div>
                <div className="flex items-center justify-between glass rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <span>{teamsByCode[innings2.battingTeam]?.flag}</span>
                    <span className="text-sm font-medium text-text-primary">
                      {teamsByCode[innings2.battingTeam]?.shortName}
                    </span>
                  </div>
                  <span className="font-bold text-text-primary">
                    {innings2.runs}/{innings2.wickets}
                  </span>
                </div>
              </div>
              <button
                onClick={handleMatchEnd}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
              >
                Continue
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
