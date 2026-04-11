import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTournamentStore } from '../store/useTournamentStore';
import { useGameStore } from '../store/useGameStore';
import { teamsByCode } from '../data/teams';
import { ballsToOversString, MAX_WICKETS } from '../utils/cricket';

export default function MatchResultScreen() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const userTeam = useGameStore((s) => s.userTeam)!;
  const resetGame = useGameStore((s) => s.resetGame);
  const resetTournament = useTournamentStore((s) => s.reset);
  const { fixtures, knockoutBracket } = useTournamentStore();

  const allFixtures = [
    ...fixtures,
    ...knockoutBracket.r16,
    ...knockoutBracket.qf,
    ...knockoutBracket.sf,
    ...(knockoutBracket.third ? [knockoutBracket.third] : []),
    ...(knockoutBracket.final ? [knockoutBracket.final] : []),
  ];

  const fixture = allFixtures.find((f) => f.matchId === matchId);
  const result = fixture?.result;

  if (!result) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-text-muted">Match not found</p>
      </div>
    );
  }

  const t1 = teamsByCode[result.team1];
  const t2 = teamsByCode[result.team2];
  const winner = result.winner ? teamsByCode[result.winner] : null;
  const userWon = result.winner === userTeam;
  const userLost = result.winner !== null && result.winner !== userTeam;
  const isEliminated = userLost && fixture?.stage !== 'group';
  const isFinalOrThird = fixture?.stage === 'final' || fixture?.stage === 'third';

  const getWinDescription = () => {
    if (!result.winner) return 'Match Tied';
    if (result.team1Runs > result.team2Runs) {
      return `${winner?.name} won by ${result.team1Runs - result.team2Runs} runs`;
    }
    return `${winner?.name} won by ${MAX_WICKETS - result.team2Wickets} wickets`;
  };

  const handleContinue = () => {
    if (isFinalOrThird && fixture?.stage === 'final') {
      navigate('/victory');
    } else if (isEliminated) {
      // User is eliminated - go to victory screen to see tournament results
      navigate('/victory');
    } else {
      navigate('/tournament');
    }
  };

  const handleNewTournament = () => {
    resetGame();
    resetTournament();
    localStorage.removeItem('cricket-game');
    localStorage.removeItem('cricket-tournament');
    navigate('/');
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      {/* Result Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`px-6 pt-12 pb-6 text-center ${
          userWon
            ? 'bg-gradient-to-b from-cricket-green/20 to-transparent'
            : userLost
            ? 'bg-gradient-to-b from-cricket-red/15 to-transparent'
            : 'bg-gradient-to-b from-cricket-gold/15 to-transparent'
        }`}
      >
        <div className="text-5xl mb-3">
          {userWon ? '🎉' : userLost ? '😞' : '🤝'}
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">
          {userWon ? 'Victory!' : userLost ? 'Defeat' : 'Draw'}
        </h1>
        <p className="text-sm text-text-secondary">{getWinDescription()}</p>
        {result.superOver && (
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-cricket-gold/20 text-cricket-gold font-medium">
            Decided by Super Over
          </span>
        )}
        <p className="text-[10px] text-text-muted mt-2 uppercase tracking-wider">
          {fixture?.group ? `Group ${fixture.group}` : fixture?.stage?.replace(/_/g, ' ').toUpperCase()}
        </p>
      </motion.div>

      {/* Scorecard */}
      <div className="px-5 space-y-3 pb-36">
        {/* Team 1 Innings */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className={`glass rounded-xl p-4 ${result.winner === result.team1 ? 'ring-1 ring-cricket-green/30' : ''}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{t1?.flag}</span>
              <div>
                <span className="font-bold text-text-primary">{t1?.name}</span>
                {result.winner === result.team1 && (
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-cricket-green/20 text-cricket-green font-medium">
                    Won
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-text-primary">
                {result.team1Runs}/{result.team1Wickets}
              </span>
              <span className="text-[10px] text-text-muted ml-1">
                ({ballsToOversString(result.team1Balls)} ov)
              </span>
            </div>
          </div>
          <div className="flex gap-4 text-[10px] text-text-muted">
            <span>RR: {result.team1Balls > 0 ? (result.team1Runs / result.team1Balls * 6).toFixed(2) : '0.00'}</span>
          </div>
        </motion.div>

        {/* Team 2 Innings */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className={`glass rounded-xl p-4 ${result.winner === result.team2 ? 'ring-1 ring-cricket-green/30' : ''}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{t2?.flag}</span>
              <div>
                <span className="font-bold text-text-primary">{t2?.name}</span>
                {result.winner === result.team2 && (
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-cricket-green/20 text-cricket-green font-medium">
                    Won
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-text-primary">
                {result.team2Runs}/{result.team2Wickets}
              </span>
              <span className="text-[10px] text-text-muted ml-1">
                ({ballsToOversString(result.team2Balls)} ov)
              </span>
            </div>
          </div>
          <div className="flex gap-4 text-[10px] text-text-muted">
            <span>RR: {result.team2Balls > 0 ? (result.team2Runs / result.team2Balls * 6).toFixed(2) : '0.00'}</span>
            <span>Target: {result.team1Runs + 1}</span>
          </div>
        </motion.div>

        {/* Match Details */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-4"
        >
          <h3 className="text-xs font-bold text-text-secondary mb-2">Match Details</h3>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex justify-between">
              <span className="text-text-muted">Format</span>
              <span className="text-text-primary">5 Overs</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Stage</span>
              <span className="text-text-primary capitalize">
                {fixture?.group ? `Group ${fixture.group}` : fixture?.stage}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Elimination notice */}
        {isEliminated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="glass rounded-xl p-5 ring-1 ring-cricket-red/30 text-center"
          >
            <div className="text-3xl mb-2">💔</div>
            <p className="text-cricket-red font-bold text-sm">Eliminated from the World Cup</p>
            <p className="text-xs text-text-muted mt-2">
              Your campaign ends here. {teamsByCode[userTeam]?.name} gave it their all.
              Come back stronger next time!
            </p>
          </motion.div>
        )}

        {/* User won the final */}
        {userWon && fixture?.stage === 'final' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="glass rounded-xl p-5 ring-1 ring-cricket-gold/30 text-center"
          >
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-cricket-gold font-bold text-sm">WORLD CHAMPIONS!</p>
            <p className="text-xs text-text-muted mt-2">
              {teamsByCode[userTeam]?.name} are the Cricket World Cup 2026 Champions!
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass-strong">
        <div className="flex gap-3">
          {isEliminated && (
            <button
              onClick={handleNewTournament}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cricket-gold to-amber-500 text-white font-bold active:scale-95 transition-transform"
            >
              New World Cup
            </button>
          )}
          <button
            onClick={handleContinue}
            className={`${isEliminated ? 'flex-1' : 'w-full'} py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform`}
          >
            {isEliminated
              ? 'View Results'
              : fixture?.stage === 'final'
              ? 'View Trophy'
              : 'Continue Tournament'}
          </button>
        </div>
      </div>
    </div>
  );
}
