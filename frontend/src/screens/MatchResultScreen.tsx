import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTournamentStore } from '../store/useTournamentStore';
import { useGameStore } from '../store/useGameStore';
import { teamsByCode } from '../data/teams';
import { ballsToOversString } from '../utils/cricket';

export default function MatchResultScreen() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const userTeam = useGameStore((s) => s.userTeam)!;
  const phase = useGameStore((s) => s.phase);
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

  const getWinDescription = () => {
    if (!result.winner) return 'Match Tied';
    if (result.team1Runs > result.team2Runs) {
      return `${winner?.name} won by ${result.team1Runs - result.team2Runs} runs`;
    }
    return `${winner?.name} won by ${MAX_WICKETS - result.team2Wickets} wickets`;
  };

  const MAX_WICKETS = 10;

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
            ? 'bg-gradient-to-b from-cricket-red/20 to-transparent'
            : 'bg-gradient-to-b from-cricket-gold/20 to-transparent'
        }`}
      >
        <div className="text-4xl mb-3">{userWon ? '🎉' : userLost ? '😔' : '🤝'}</div>
        <h1 className="text-2xl font-bold text-text-primary mb-1">
          {userWon ? 'Victory!' : userLost ? 'Defeat' : 'Draw'}
        </h1>
        <p className="text-sm text-text-secondary">{getWinDescription()}</p>
        {result.superOver && (
          <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-cricket-gold/20 text-cricket-gold font-medium">
            Decided by Super Over
          </span>
        )}
      </motion.div>

      {/* Scorecard */}
      <div className="px-5 space-y-4 pb-32">
        {/* Team 1 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{t1?.flag}</span>
              <span className="font-bold text-text-primary">{t1?.name}</span>
              {result.winner === result.team1 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-cricket-green/20 text-cricket-green">
                  Won
                </span>
              )}
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-text-primary">
                {result.team1Runs}/{result.team1Wickets}
              </span>
              <span className="text-xs text-text-muted ml-1">
                ({ballsToOversString(result.team1Balls)})
              </span>
            </div>
          </div>
          <div className="flex gap-4 text-xs text-text-muted">
            <span>RR: {(result.team1Runs / result.team1Balls * 6).toFixed(2)}</span>
            <span>Extras: 0</span>
          </div>
        </motion.div>

        {/* Team 2 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{t2?.flag}</span>
              <span className="font-bold text-text-primary">{t2?.name}</span>
              {result.winner === result.team2 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-cricket-green/20 text-cricket-green">
                  Won
                </span>
              )}
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-text-primary">
                {result.team2Runs}/{result.team2Wickets}
              </span>
              <span className="text-xs text-text-muted ml-1">
                ({ballsToOversString(result.team2Balls)})
              </span>
            </div>
          </div>
          <div className="flex gap-4 text-xs text-text-muted">
            <span>RR: {(result.team2Runs / result.team2Balls * 6).toFixed(2)}</span>
            {result.team2Runs <= result.team1Runs && (
              <span>Target: {result.team1Runs + 1}</span>
            )}
          </div>
        </motion.div>

        {/* Match Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-xl p-4"
        >
          <h3 className="text-sm font-bold text-text-secondary mb-2">Match Info</h3>
          <div className="space-y-1 text-xs text-text-muted">
            <div className="flex justify-between">
              <span>Stage</span>
              <span className="text-text-primary capitalize">
                {fixture?.group ? `Group ${fixture.group}` : fixture?.stage?.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Format</span>
              <span className="text-text-primary">5 Overs</span>
            </div>
          </div>
        </motion.div>

        {isEliminated && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="glass rounded-xl p-4 ring-1 ring-cricket-red/30 text-center"
          >
            <p className="text-cricket-red font-bold">Eliminated from the tournament</p>
            <p className="text-xs text-text-muted mt-1">Better luck next time!</p>
          </motion.div>
        )}
      </div>

      {/* Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass-strong">
        <button
          onClick={() => {
            if (isEliminated || phase === 'finished') {
              navigate('/');
            } else {
              navigate('/tournament');
            }
          }}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold active:scale-95 transition-transform"
        >
          {isEliminated ? 'Back to Home' : 'Continue Tournament'}
        </button>
      </div>
    </div>
  );
}
