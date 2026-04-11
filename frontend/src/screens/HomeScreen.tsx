import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore } from '../store/useTournamentStore';

export default function HomeScreen() {
  const navigate = useNavigate();
  const resetGame = useGameStore((s) => s.resetGame);
  const resetTournament = useTournamentStore((s) => s.reset);
  const userTeam = useGameStore((s) => s.userTeam);

  const handleNewTournament = () => {
    resetGame();
    resetTournament();
    navigate('/select-team');
  };

  const handleContinue = () => {
    navigate('/tournament');
  };

  return (
    <div className="h-full flex flex-col items-center justify-center relative overflow-hidden px-6">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-cricket-green/5 blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] rounded-full bg-cricket-gold/5 blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Cricket ball */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
        className="relative z-10 mb-8"
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-600 to-red-800 shadow-2xl flex items-center justify-center animate-float">
          <div className="w-20 h-20 rounded-full border-2 border-red-400/30 flex items-center justify-center">
            <div className="w-full h-[2px] bg-red-400/40 rounded-full relative">
              <div className="absolute top-[-3px] left-[25%] w-1 h-1 rounded-full bg-red-300/60" />
              <div className="absolute top-[2px] left-[35%] w-1 h-1 rounded-full bg-red-300/60" />
              <div className="absolute top-[-3px] left-[50%] w-1 h-1 rounded-full bg-red-300/60" />
              <div className="absolute top-[2px] left-[65%] w-1 h-1 rounded-full bg-red-300/60" />
              <div className="absolute top-[-3px] left-[75%] w-1 h-1 rounded-full bg-red-300/60" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="text-center z-10 mb-12"
      >
        <h1 className="text-5xl font-extrabold tracking-tight mb-2">
          <span className="text-gradient-green">Cricket</span>
        </h1>
        <h2 className="text-3xl font-bold text-gradient-gold mb-3">
          World Cup 2026
        </h2>
        <p className="text-text-secondary text-sm">
          32 Teams &bull; FIFA Format &bull; 5-Over Thriller
        </p>
      </motion.div>

      {/* Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        className="flex flex-col gap-4 w-full max-w-xs z-10"
      >
        <button
          onClick={handleNewTournament}
          className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold text-lg shadow-lg glow-green active:scale-95 transition-transform"
        >
          New Tournament
        </button>

        {userTeam && (
          <button
            onClick={handleContinue}
            className="w-full py-4 px-8 rounded-2xl glass text-text-primary font-semibold text-lg active:scale-95 transition-transform"
          >
            Continue
          </button>
        )}
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 text-text-muted text-xs z-10"
      >
        Tap to play cricket
      </motion.p>
    </div>
  );
}
