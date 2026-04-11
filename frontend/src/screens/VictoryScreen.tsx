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

    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#a855f7', '#ec4899'];
    const particles: Particle[] = [];

    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -10 - Math.random() * canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        life: 1,
      });
    }

    let frame: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.99;
        p.life -= 0.002;

        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
          p.vy = Math.random() * 3 + 2;
          p.life = 1;
        }

        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.x + p.y) * 0.01);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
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

  const runnerUp =
    finalResult && champion
      ? finalResult.team1 === champion
        ? finalResult.team2
        : finalResult.team1
      : null;
  const runnerUpData = runnerUp ? teamsByCode[runnerUp] : null;

  const thirdResult = knockoutBracket.third?.result;
  const thirdPlace = thirdResult?.winner;
  const thirdPlaceData = thirdPlace ? teamsByCode[thirdPlace] : null;

  const handleNewTournament = () => {
    resetGame();
    resetTournament();
    navigate('/');
  };

  return (
    <div className="h-full flex flex-col items-center justify-center relative overflow-hidden px-6">
      {isUserChampion && <Confetti />}

      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cricket-gold/10 blur-3xl animate-pulse-slow" />
      </div>

      {/* Trophy */}
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 0.3 }}
        className="text-8xl mb-6 z-20 animate-float"
      >
        🏆
      </motion.div>

      {/* Champion */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center z-20 mb-8"
      >
        <p className="text-sm text-cricket-gold uppercase tracking-widest font-medium mb-2">
          World Champions 2026
        </p>
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="text-5xl">{championData?.flag}</span>
          <h1 className="text-4xl font-extrabold text-gradient-gold">
            {championData?.name}
          </h1>
        </div>
        {isUserChampion ? (
          <p className="text-text-secondary text-sm mt-2">
            Congratulations! You led {championData?.name} to World Cup glory!
          </p>
        ) : (
          <p className="text-text-secondary text-sm mt-2">
            {championData?.name} are the 2026 Cricket World Cup Champions!
          </p>
        )}
      </motion.div>

      {/* Final Score */}
      {finalResult && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="glass rounded-xl p-4 w-full max-w-sm z-20 mb-6"
        >
          <p className="text-xs text-text-muted text-center mb-3 uppercase tracking-wider">Final</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{teamsByCode[finalResult.team1]?.flag}</span>
              <span className="text-sm font-bold text-text-primary">
                {teamsByCode[finalResult.team1]?.shortName}
              </span>
            </div>
            <div className="text-center">
              <span className="text-base font-bold text-text-primary">
                {finalResult.team1Runs}/{finalResult.team1Wickets}
              </span>
              <span className="text-text-muted mx-2">vs</span>
              <span className="text-base font-bold text-text-primary">
                {finalResult.team2Runs}/{finalResult.team2Wickets}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-text-primary">
                {teamsByCode[finalResult.team2]?.shortName}
              </span>
              <span className="text-xl">{teamsByCode[finalResult.team2]?.flag}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Podium */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="flex gap-4 z-20 mb-8"
      >
        {runnerUpData && (
          <div className="text-center">
            <div className="text-sm text-text-muted mb-1">🥈 2nd</div>
            <span className="text-2xl">{runnerUpData.flag}</span>
            <p className="text-xs text-text-secondary mt-1">{runnerUpData.shortName}</p>
          </div>
        )}
        {thirdPlaceData && (
          <div className="text-center">
            <div className="text-sm text-text-muted mb-1">🥉 3rd</div>
            <span className="text-2xl">{thirdPlaceData.flag}</span>
            <p className="text-xs text-text-secondary mt-1">{thirdPlaceData.shortName}</p>
          </div>
        )}
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="flex flex-col gap-3 w-full max-w-xs z-20"
      >
        <button
          onClick={handleNewTournament}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-cricket-gold to-amber-500 text-white font-bold text-lg shadow-lg glow-gold active:scale-95 transition-transform"
        >
          Play Again
        </button>
        <button
          onClick={() => navigate('/tournament')}
          className="w-full py-3 rounded-2xl glass text-text-primary font-semibold active:scale-95 transition-transform"
        >
          View Tournament
        </button>
      </motion.div>
    </div>
  );
}
