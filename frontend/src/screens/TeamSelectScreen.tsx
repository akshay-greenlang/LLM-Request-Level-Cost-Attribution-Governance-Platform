import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { teams, type TeamData } from '../data/teams';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore } from '../store/useTournamentStore';

const StarRating = ({ rating }: { rating: number }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`text-xs ${
            i < fullStars
              ? 'text-cricket-gold'
              : i === fullStars && halfStar
              ? 'text-cricket-gold/50'
              : 'text-text-muted/30'
          }`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default function TeamSelectScreen() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const selectTeam = useGameStore((s) => s.selectTeam);
  const initTournament = useTournamentStore((s) => s.initializeTournament);

  const handleConfirm = () => {
    if (!selected) return;
    selectTeam(selected);
    initTournament(selected);
    navigate('/tournament');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-12 pb-4"
      >
        <h1 className="text-2xl font-bold text-text-primary">Choose Your Team</h1>
        <p className="text-text-secondary text-sm mt-1">
          Lead your nation to World Cup glory
        </p>
      </motion.div>

      {/* Team Grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-32">
        <div className="grid grid-cols-3 gap-3">
          {teams.map((team, i) => (
            <motion.button
              key={team.code}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => setSelected(team.code)}
              className={`relative flex flex-col items-center p-3 rounded-xl transition-all ${
                selected === team.code
                  ? 'glass-strong ring-2 ring-cricket-green scale-105'
                  : 'glass active:scale-95'
              }`}
            >
              <span className="text-3xl mb-1">{team.flag}</span>
              <span className="text-xs font-semibold text-text-primary truncate w-full text-center">
                {team.shortName}
              </span>
              <StarRating rating={team.rating} />
              {selected === team.code && (
                <motion.div
                  layoutId="selected-ring"
                  className="absolute inset-0 rounded-xl ring-2 ring-cricket-green"
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Selected Team Preview & Confirm */}
      <AnimatePresence>
        {selected && (
          <SelectedTeamBar
            team={teams.find((t) => t.code === selected)!}
            onConfirm={handleConfirm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SelectedTeamBar({ team, onConfirm }: { team: TeamData; onConfirm: () => void }) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className="fixed bottom-0 left-0 right-0 glass-strong rounded-t-3xl p-5"
    >
      <div className="flex items-center gap-4">
        <span className="text-4xl">{team.flag}</span>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-text-primary">{team.name}</h3>
          <div className="flex items-center gap-3 mt-1">
            <StatPill label="BAT" value={team.battingStrength} />
            <StatPill label="BOWL" value={team.bowlingStrength} />
            <StatPill label="FIELD" value={team.fieldingStrength} />
          </div>
        </div>
        <button
          onClick={onConfirm}
          className="py-3 px-6 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold shadow-lg active:scale-95 transition-transform"
        >
          Select
        </button>
      </div>
    </motion.div>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  const color =
    value >= 85 ? 'text-cricket-green' : value >= 65 ? 'text-cricket-gold' : 'text-cricket-red';
  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px] text-text-muted">{label}</span>
      <span className={`text-xs font-bold ${color}`}>{value}</span>
    </div>
  );
}
