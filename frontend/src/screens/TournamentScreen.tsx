import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useTournamentStore, type MatchFixture, type GroupStanding } from '../store/useTournamentStore';
import { teamsByCode } from '../data/teams';
import { groupNames, type GroupName } from '../data/groups';
import { simulateMatch } from '../engine/MatchSimulator';

type Tab = 'groups' | 'schedule' | 'bracket';

export default function TournamentScreen() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('groups');
  const userTeam = useGameStore((s) => s.userTeam)!;
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const {
    fixtures,
    standings,
    knockoutBracket,
    getNextUserMatch,
    recordResult,
    advanceToKnockout,
    generateNextKnockoutRound,
  } = useTournamentStore();

  // Auto-simulate non-user group matches that haven't been played
  const simulateOtherMatches = useCallback(() => {
    const unplayedGroupMatches = fixtures.filter(
      (f) => !f.played && f.stage === 'group' && f.team1 !== userTeam && f.team2 !== userTeam
    );

    for (const fixture of unplayedGroupMatches) {
      const result = simulateMatch(fixture.team1, fixture.team2, fixture.matchId, 'group');
      recordResult(result);
    }
  }, [fixtures, userTeam, recordResult]);

  // Check if group stage is complete and advance
  useEffect(() => {
    const allGroupsPlayed = fixtures.length > 0 && fixtures.every((f) => f.played);
    if (allGroupsPlayed && phase === 'group-stage') {
      advanceToKnockout();
      setPhase('knockout-r16');
    }
  }, [fixtures, phase, advanceToKnockout, setPhase]);

  // Auto-simulate knockout matches not involving user
  useEffect(() => {
    if (phase === 'knockout-r16') {
      const unplayed = knockoutBracket.r16.filter(
        (f) => !f.played && f.team1 !== userTeam && f.team2 !== userTeam
      );
      for (const f of unplayed) {
        const result = simulateMatch(f.team1, f.team2, f.matchId, 'r16');
        recordResult(result);
      }
      if (knockoutBracket.r16.length > 0 && knockoutBracket.r16.every((f) => f.played)) {
        generateNextKnockoutRound('qf');
        setPhase('knockout-qf');
      }
    }
    if (phase === 'knockout-qf') {
      const unplayed = knockoutBracket.qf.filter(
        (f) => !f.played && f.team1 !== userTeam && f.team2 !== userTeam
      );
      for (const f of unplayed) {
        const result = simulateMatch(f.team1, f.team2, f.matchId, 'qf');
        recordResult(result);
      }
      if (knockoutBracket.qf.length > 0 && knockoutBracket.qf.every((f) => f.played)) {
        generateNextKnockoutRound('sf');
        setPhase('knockout-sf');
      }
    }
    if (phase === 'knockout-sf') {
      const unplayed = knockoutBracket.sf.filter(
        (f) => !f.played && f.team1 !== userTeam && f.team2 !== userTeam
      );
      for (const f of unplayed) {
        const result = simulateMatch(f.team1, f.team2, f.matchId, 'sf');
        recordResult(result);
      }
      if (knockoutBracket.sf.length > 0 && knockoutBracket.sf.every((f) => f.played)) {
        generateNextKnockoutRound('third');
        generateNextKnockoutRound('final');
        setPhase('knockout-final');
      }
    }
    if (phase === 'knockout-final' || phase === 'knockout-3rd') {
      if (knockoutBracket.third && !knockoutBracket.third.played) {
        if (knockoutBracket.third.team1 !== userTeam && knockoutBracket.third.team2 !== userTeam) {
          const result = simulateMatch(
            knockoutBracket.third.team1, knockoutBracket.third.team2,
            'THIRD', 'third'
          );
          recordResult(result);
        }
      }
      if (knockoutBracket.final && !knockoutBracket.final.played) {
        if (knockoutBracket.final.team1 !== userTeam && knockoutBracket.final.team2 !== userTeam) {
          const result = simulateMatch(
            knockoutBracket.final.team1, knockoutBracket.final.team2,
            'FINAL', 'final'
          );
          recordResult(result);
          setPhase('finished');
        }
      }
    }
  }, [phase, knockoutBracket, userTeam, recordResult, generateNextKnockoutRound, setPhase]);

  const nextMatch = getNextUserMatch(userTeam);

  const handlePlayMatch = () => {
    if (!nextMatch) return;
    navigate(`/match/${nextMatch.matchId}`);
  };

  const handleSimulateAndPlay = () => {
    simulateOtherMatches();
    if (nextMatch) {
      navigate(`/match/${nextMatch.matchId}`);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-5 pt-10 pb-3">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">{teamsByCode[userTeam]?.flag}</span>
          <div>
            <h1 className="text-xl font-bold text-text-primary">World Cup 2026</h1>
            <p className="text-text-secondary text-xs capitalize">{phase.replace(/-/g, ' ')}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-bg-surface">
          {(['groups', 'schedule', 'bracket'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all capitalize ${
                tab === t
                  ? 'bg-cricket-green text-white'
                  : 'text-text-secondary'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-32">
        <AnimatePresence mode="wait">
          {tab === 'groups' && <GroupsTab key="groups" standings={standings} userTeam={userTeam} />}
          {tab === 'schedule' && (
            <ScheduleTab
              key="schedule"
              fixtures={fixtures}
              knockoutBracket={knockoutBracket}
              userTeam={userTeam}
            />
          )}
          {tab === 'bracket' && (
            <BracketTab
              key="bracket"
              knockoutBracket={knockoutBracket}
              userTeam={userTeam}
              phase={phase}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Play Next Match Button */}
      {nextMatch && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 p-4 glass-strong"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">{teamsByCode[nextMatch.team1]?.flag}</span>
              <span className="text-xs font-bold text-text-primary">
                {teamsByCode[nextMatch.team1]?.shortName}
              </span>
            </div>
            <span className="text-xs text-text-muted font-medium">vs</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-primary">
                {teamsByCode[nextMatch.team2]?.shortName}
              </span>
              <span className="text-lg">{teamsByCode[nextMatch.team2]?.flag}</span>
            </div>
          </div>
          <button
            onClick={phase === 'group-stage' ? handleSimulateAndPlay : handlePlayMatch}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-green to-emerald-600 text-white font-bold text-base shadow-lg active:scale-95 transition-transform"
          >
            Play {nextMatch.stage === 'group' ? 'Group' : nextMatch.stage.toUpperCase()} Match
          </button>
        </motion.div>
      )}

      {!nextMatch && phase === 'finished' && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 p-4 glass-strong"
        >
          <button
            onClick={() => navigate('/victory')}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cricket-gold to-amber-500 text-white font-bold text-base shadow-lg active:scale-95 transition-transform"
          >
            View Results
          </button>
        </motion.div>
      )}
    </div>
  );
}

function GroupsTab({
  standings,
  userTeam,
}: {
  standings: Record<string, GroupStanding[]>;
  userTeam: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-4 pt-3"
    >
      {groupNames.map((g) => (
        <GroupCard key={g} groupName={g} standings={standings[g] || []} userTeam={userTeam} />
      ))}
    </motion.div>
  );
}

function GroupCard({
  groupName,
  standings,
  userTeam,
}: {
  groupName: GroupName;
  standings: GroupStanding[];
  userTeam: string;
}) {
  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="px-4 py-2 bg-bg-elevated/50 border-b border-white/5">
        <h3 className="text-sm font-bold text-cricket-green">Group {groupName}</h3>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-text-muted border-b border-white/5">
            <th className="text-left pl-4 py-2 font-medium">Team</th>
            <th className="py-2 font-medium w-8">P</th>
            <th className="py-2 font-medium w-8">W</th>
            <th className="py-2 font-medium w-8">L</th>
            <th className="py-2 font-medium w-10">Pts</th>
            <th className="py-2 pr-4 font-medium w-14">NRR</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, i) => {
            const team = teamsByCode[s.teamCode];
            return (
              <tr
                key={s.teamCode}
                className={`border-b border-white/5 last:border-0 ${
                  s.teamCode === userTeam ? 'bg-cricket-green/10' : ''
                } ${i < 2 ? 'border-l-2 border-l-cricket-green/50' : ''}`}
              >
                <td className="pl-4 py-2 flex items-center gap-2">
                  <span>{team?.flag}</span>
                  <span className={`font-medium ${s.teamCode === userTeam ? 'text-cricket-green' : 'text-text-primary'}`}>
                    {team?.shortName}
                  </span>
                </td>
                <td className="text-center text-text-secondary">{s.played}</td>
                <td className="text-center text-text-secondary">{s.won}</td>
                <td className="text-center text-text-secondary">{s.lost}</td>
                <td className="text-center font-bold text-text-primary">{s.points}</td>
                <td className="text-center pr-4 text-text-secondary">
                  {s.nrr >= 0 ? '+' : ''}{s.nrr.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ScheduleTab({
  fixtures,
  knockoutBracket,
  userTeam,
}: {
  fixtures: MatchFixture[];
  knockoutBracket: any;
  userTeam: string;
}) {
  const allMatches = [
    ...fixtures,
    ...knockoutBracket.r16,
    ...knockoutBracket.qf,
    ...knockoutBracket.sf,
    ...(knockoutBracket.third ? [knockoutBracket.third] : []),
    ...(knockoutBracket.final ? [knockoutBracket.final] : []),
  ];

  const userMatches = allMatches.filter(
    (f: MatchFixture) => f.team1 === userTeam || f.team2 === userTeam
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-3 pt-3"
    >
      <h3 className="text-sm font-medium text-text-secondary">Your Matches</h3>
      {userMatches.map((fixture: MatchFixture) => (
        <MatchCard key={fixture.matchId} fixture={fixture} userTeam={userTeam} />
      ))}
      {userMatches.length === 0 && (
        <p className="text-text-muted text-sm py-8 text-center">No matches scheduled yet</p>
      )}
    </motion.div>
  );
}

function MatchCard({ fixture, userTeam }: { fixture: MatchFixture; userTeam: string }) {
  const t1 = teamsByCode[fixture.team1];
  const t2 = teamsByCode[fixture.team2];
  const result = fixture.result;

  return (
    <div className={`glass rounded-xl p-4 ${fixture.team1 === userTeam || fixture.team2 === userTeam ? 'ring-1 ring-cricket-green/30' : ''}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">
          {fixture.group ? `Group ${fixture.group}` : fixture.stage.toUpperCase()}
        </span>
        {fixture.played && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cricket-green/20 text-cricket-green font-medium">
            Completed
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{t1?.flag}</span>
          <span className="text-sm font-semibold text-text-primary">{t1?.shortName}</span>
        </div>
        {result ? (
          <div className="text-center">
            <span className="text-base font-bold text-text-primary">
              {result.team1Runs}/{result.team1Wickets}
            </span>
            <span className="text-text-muted mx-2">-</span>
            <span className="text-base font-bold text-text-primary">
              {result.team2Runs}/{result.team2Wickets}
            </span>
          </div>
        ) : (
          <span className="text-sm text-text-muted font-medium">vs</span>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-text-primary">{t2?.shortName}</span>
          <span className="text-xl">{t2?.flag}</span>
        </div>
      </div>
      {result?.winner && (
        <p className="text-xs text-cricket-green mt-2 text-center font-medium">
          {teamsByCode[result.winner]?.name} won
          {result.superOver ? ' (Super Over)' : ''}
        </p>
      )}
    </div>
  );
}

function BracketTab({
  knockoutBracket,
  userTeam,
  phase,
}: {
  knockoutBracket: any;
  userTeam: string;
  phase: string;
}) {
  const stages = [
    { name: 'Round of 16', matches: knockoutBracket.r16 },
    { name: 'Quarter Finals', matches: knockoutBracket.qf },
    { name: 'Semi Finals', matches: knockoutBracket.sf },
    { name: '3rd Place', matches: knockoutBracket.third ? [knockoutBracket.third] : [] },
    { name: 'Final', matches: knockoutBracket.final ? [knockoutBracket.final] : [] },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6 pt-3"
    >
      {phase === 'group-stage' ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="text-4xl mb-4">🏆</div>
            <p className="text-text-secondary text-sm">
              Knockout bracket will be revealed after the group stage
            </p>
          </div>
        </div>
      ) : (
        stages.map(({ name, matches }) =>
          matches.length > 0 ? (
            <div key={name}>
              <h3 className="text-sm font-bold text-cricket-gold mb-3">{name}</h3>
              <div className="space-y-2">
                {matches.map((f: MatchFixture) => (
                  <MatchCard key={f.matchId} fixture={f} userTeam={userTeam} />
                ))}
              </div>
            </div>
          ) : null
        )
      )}
    </motion.div>
  );
}
