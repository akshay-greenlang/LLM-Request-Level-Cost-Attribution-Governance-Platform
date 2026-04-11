import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore } from '../store/useTournamentStore';
import { teamsByCode } from '../data/teams';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotSpeed: number;
  life: number;
}

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
    const particles: Particle[] = [];

    for (let i = 0; i < 200; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 5,
        vy: Math.random() * 4 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 10 + 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        life: 1,
      });
    }

    let frame: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.vx *= 0.995;
        p.rotation += p.rotSpeed;

        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
          p.vy = Math.random() * 4 + 1.5;
          p.vx = (Math.random() - 0.5) * 5;
        }

        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        // Mix of rectangles and circles for variety
        if (p.size > 8) {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-none" />;
}

export default function VictoryScreen() {
  const navigate = useNavigate();
  const userTeam = useGameStore((s) => s.userTeam);
  const { knockoutBracket } = useTournamentStore();
  const resetGame = useGameStore((s) => s.resetGame);
  const resetTournament = useTournamentStore((s) => s.reset);

  const finalResult = knockoutBracket.final?.result;
  const champion = finalResult?.winner;
  const championData = champion ? teamsByCode[champion] : null;
  const isUserChampion = champion === userTeam;

  const runnerUp = finalResult && champion
    ? (finalResult.team1 === champion ? finalResult.team2 : finalResult.team1)
    : null;
  const runnerUpData = runnerUp ? teamsByCode[runnerUp] : null;

  const thirdResult = knockoutBracket.third?.result;
  const thirdPlace = thirdResult?.winner;
  const thirdPlaceData = thirdPlace ? teamsByCode[thirdPlace] : null;

  // Check if user was eliminated (not in the final)
  const userInFinal = finalResult && userTeam &&
    (finalResult.team1 === userTeam || finalResult.team2 === userTeam);

  const handleNewTournament = () => {
    resetGame();
    resetTournament();
    // Clear persisted stores
    localStorage.removeItem('cricket-game');
    localStorage.removeItem('cricket-tournament');
    navigate('/');
  };

  return (
    <div className="h-full flex flex-col items-center justify-center relative overflow-hidden px-6">
      {isUserChampion && <Confetti />}

      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden">
        <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse-slow ${
          isUserChampion ? 'bg-cricket-gold/15' : 'bg-cricket-blue/10'
        }`} />
      </div>

      {/* Trophy / Result */}
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.3 }}
        className="text-8xl mb-4 z-20 animate-float"
      >
        {isUserChampion ? '🏆' : '🏅'}
      </motion.div>

      {/* Champion info */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center z-20 mb-6"
      >
        {isUserChampion ? (
          <>
            <p className="text-sm text-cricket-gold uppercase tracking-widest font-bold mb-3">
              World Champions 2026
            </p>
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="text-5xl">{championData?.flag}</span>
              <h1 className="text-3xl font-extrabold text-gradient-gold">
                {championData?.name}
              </h1>
            </div>
            <p className="text-text-secondary text-sm mt-2 max-w-xs mx-auto">
              Congratulations! You led {championData?.name} to World Cup glory!
              An incredible achievement!
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-text-muted uppercase tracking-widest font-medium mb-3">
              Tournament Over
            </p>
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="text-4xl">{championData?.flag}</span>
              <h1 className="text-2xl font-bold text-text-primary">
                {championData?.name} wins!
              </h1>
            </div>
            {userTeam && !userInFinal ? (
              <p className="text-text-secondary text-sm mt-2 max-w-xs mx-auto">
                Your journey ended earlier, but {championData?.name} took the crown.
                Better luck next time!
              </p>
            ) : (
              <p className="text-text-secondary text-sm mt-2 max-w-xs mx-auto">
                So close! {teamsByCode[userTeam || '']?.name} fought hard but
                {' '}{championData?.name} were the better team on the day.
                Good luck next time!
              </p>
            )}
          </>
        )}
      </motion.div>

      {/* Final Score */}
      {finalResult && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="glass rounded-xl p-4 w-full max-w-sm z-20 mb-4"
        >
          <p className="text-[10px] text-text-muted text-center mb-2 uppercase tracking-wider font-medium">
            Final
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{teamsByCode[finalResult.team1]?.flag}</span>
              <span className="text-xs font-bold text-text-primary">
                {teamsByCode[finalResult.team1]?.shortName}
              </span>
            </div>
            <div className="text-center">
              <span className="text-sm font-bold text-text-primary">
                {finalResult.team1Runs}/{finalResult.team1Wickets}
              </span>
              <span className="text-text-muted text-xs mx-1">vs</span>
              <span className="text-sm font-bold text-text-primary">
                {finalResult.team2Runs}/{finalResult.team2Wickets}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-primary">
                {teamsByCode[finalResult.team2]?.shortName}
              </span>
              <span className="text-lg">{teamsByCode[finalResult.team2]?.flag}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Podium */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="flex gap-6 z-20 mb-6"
      >
        {championData && (
          <div className="text-center">
            <div className="text-xs text-cricket-gold mb-1 font-bold">🥇 1st</div>
            <span className="text-2xl">{championData.flag}</span>
            <p className="text-[10px] text-text-primary mt-1 font-medium">{championData.shortName}</p>
          </div>
        )}
        {runnerUpData && (
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">🥈 2nd</div>
            <span className="text-xl">{runnerUpData.flag}</span>
            <p className="text-[10px] text-text-secondary mt-1">{runnerUpData.shortName}</p>
          </div>
        )}
        {thirdPlaceData && (
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">🥉 3rd</div>
            <span className="text-xl">{thirdPlaceData.flag}</span>
            <p className="text-[10px] text-text-secondary mt-1">{thirdPlaceData.shortName}</p>
          </div>
        )}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="flex flex-col gap-3 w-full max-w-xs z-20"
      >
        <button
          onClick={handleNewTournament}
          className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform ${
            isUserChampion
              ? 'bg-gradient-to-r from-cricket-gold to-amber-500 text-white glow-gold'
              : 'bg-gradient-to-r from-cricket-green to-emerald-600 text-white glow-green'
          }`}
        >
          {isUserChampion ? 'Defend Your Title' : 'Try Again'} - New World Cup
        </button>
        <button
          onClick={() => navigate('/tournament')}
          className="w-full py-3 rounded-2xl glass text-text-primary font-semibold active:scale-95 transition-transform"
        >
          View Tournament Details
        </button>
      </motion.div>
    </div>
  );
}
