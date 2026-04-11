import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { groups, groupNames, type GroupName } from '../data/groups';

export interface MatchResult {
  matchId: string;
  team1: string;
  team2: string;
  team1Runs: number;
  team1Wickets: number;
  team1Balls: number;
  team2Runs: number;
  team2Wickets: number;
  team2Balls: number;
  winner: string | null; // null for tie/no result
  stage: 'group' | 'r16' | 'qf' | 'sf' | 'third' | 'final';
  superOver?: boolean;
}

export interface GroupStanding {
  teamCode: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  points: number;
  runsScored: number;
  ballsFaced: number;
  runsConceded: number;
  ballsBowled: number;
  nrr: number;
}

export interface MatchFixture {
  matchId: string;
  team1: string;
  team2: string;
  group?: GroupName;
  stage: 'group' | 'r16' | 'qf' | 'sf' | 'third' | 'final';
  played: boolean;
  result?: MatchResult;
}

interface TournamentState {
  fixtures: MatchFixture[];
  standings: Record<string, GroupStanding[]>;
  knockoutBracket: {
    r16: MatchFixture[];
    qf: MatchFixture[];
    sf: MatchFixture[];
    third: MatchFixture | null;
    final: MatchFixture | null;
  };
  currentFixtureIndex: number;
  initialized: boolean;

  initializeTournament: (userTeam: string) => void;
  getNextUserMatch: (userTeam: string) => MatchFixture | null;
  recordResult: (result: MatchResult) => void;
  getGroupStandings: (group: GroupName) => GroupStanding[];
  advanceToKnockout: () => void;
  generateNextKnockoutRound: (stage: 'qf' | 'sf' | 'third' | 'final') => void;
  reset: () => void;
}

const generateGroupFixtures = (): MatchFixture[] => {
  const fixtures: MatchFixture[] = [];
  let matchNum = 1;

  for (const groupName of groupNames) {
    const teamCodes = groups[groupName];
    // Round-robin: each pair plays once
    for (let i = 0; i < teamCodes.length; i++) {
      for (let j = i + 1; j < teamCodes.length; j++) {
        fixtures.push({
          matchId: `G${groupName}-${matchNum}`,
          team1: teamCodes[i],
          team2: teamCodes[j],
          group: groupName as GroupName,
          stage: 'group',
          played: false,
        });
        matchNum++;
      }
    }
  }
  return fixtures;
};

const calculateStandings = (
  groupTeams: string[],
  results: MatchResult[]
): GroupStanding[] => {
  const standingsMap = new Map<string, GroupStanding>();

  for (const code of groupTeams) {
    standingsMap.set(code, {
      teamCode: code,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      points: 0,
      runsScored: 0,
      ballsFaced: 0,
      runsConceded: 0,
      ballsBowled: 0,
      nrr: 0,
    });
  }

  for (const r of results) {
    const s1 = standingsMap.get(r.team1);
    const s2 = standingsMap.get(r.team2);
    if (!s1 || !s2) continue;

    s1.played++;
    s2.played++;
    s1.runsScored += r.team1Runs;
    s1.ballsFaced += r.team1Balls;
    s1.runsConceded += r.team2Runs;
    s1.ballsBowled += r.team2Balls;
    s2.runsScored += r.team2Runs;
    s2.ballsFaced += r.team2Balls;
    s2.runsConceded += r.team1Runs;
    s2.ballsBowled += r.team1Balls;

    if (r.winner === r.team1) {
      s1.won++;
      s1.points += 2;
      s2.lost++;
    } else if (r.winner === r.team2) {
      s2.won++;
      s2.points += 2;
      s1.lost++;
    } else {
      s1.tied++;
      s2.tied++;
      s1.points += 1;
      s2.points += 1;
    }
  }

  // Calculate NRR
  for (const s of standingsMap.values()) {
    if (s.ballsFaced > 0 && s.ballsBowled > 0) {
      s.nrr =
        (s.runsScored / s.ballsFaced) * 6 -
        (s.runsConceded / s.ballsBowled) * 6;
    }
  }

  return Array.from(standingsMap.values()).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.nrr !== a.nrr) return b.nrr - a.nrr;
    return b.runsScored - a.runsScored;
  });
};

export const useTournamentStore = create<TournamentState>()(
  persist(
    (set, get) => ({
      fixtures: [],
      standings: {},
      knockoutBracket: { r16: [], qf: [], sf: [], third: null, final: null },
      currentFixtureIndex: 0,
      initialized: false,

      initializeTournament: (_userTeam: string) => {
        const fixtures = generateGroupFixtures();
        const standings: Record<string, GroupStanding[]> = {};
        for (const g of groupNames) {
          standings[g] = calculateStandings(groups[g], []);
        }
        set({ fixtures, standings, initialized: true, currentFixtureIndex: 0 });
      },

      getNextUserMatch: (userTeam: string) => {
        const { fixtures, knockoutBracket } = get();
        // Check group fixtures first
        const nextGroup = fixtures.find(
          (f) =>
            !f.played &&
            f.stage === 'group' &&
            (f.team1 === userTeam || f.team2 === userTeam)
        );
        if (nextGroup) return nextGroup;

        // Check knockout
        const allKnockout = [
          ...knockoutBracket.r16,
          ...knockoutBracket.qf,
          ...knockoutBracket.sf,
          ...(knockoutBracket.third ? [knockoutBracket.third] : []),
          ...(knockoutBracket.final ? [knockoutBracket.final] : []),
        ];
        return (
          allKnockout.find(
            (f) =>
              !f.played &&
              (f.team1 === userTeam || f.team2 === userTeam)
          ) || null
        );
      },

      recordResult: (result: MatchResult) => {
        const state = get();

        if (result.stage === 'group') {
          const fixtures = state.fixtures.map((f) =>
            f.matchId === result.matchId
              ? { ...f, played: true, result }
              : f
          );

          // Recalculate standings for affected group
          const fixture = fixtures.find((f) => f.matchId === result.matchId);
          const groupName = fixture?.group;
          const newStandings = { ...state.standings };

          if (groupName) {
            const groupResults = fixtures
              .filter((f) => f.group === groupName && f.played && f.result)
              .map((f) => f.result!);
            newStandings[groupName] = calculateStandings(
              groups[groupName],
              groupResults
            );
          }

          set({ fixtures, standings: newStandings });
        } else {
          // Knockout match
          const kb = { ...state.knockoutBracket };
          const updateFixtures = (arr: MatchFixture[]) =>
            arr.map((f) =>
              f.matchId === result.matchId
                ? { ...f, played: true, result }
                : f
            );

          kb.r16 = updateFixtures(kb.r16);
          kb.qf = updateFixtures(kb.qf);
          kb.sf = updateFixtures(kb.sf);
          if (kb.third?.matchId === result.matchId)
            kb.third = { ...kb.third, played: true, result };
          if (kb.final?.matchId === result.matchId)
            kb.final = { ...kb.final, played: true, result };

          set({ knockoutBracket: kb });
        }
      },

      getGroupStandings: (group: GroupName) => {
        return get().standings[group] || [];
      },

      advanceToKnockout: () => {
        const { standings } = get();
        // R16 matches: 1A vs 2B, 1C vs 2D, etc.
        const pairs: [string, string][] = [
          ['A', 'B'], ['C', 'D'], ['E', 'F'], ['G', 'H'],
          ['B', 'A'], ['D', 'C'], ['F', 'E'], ['H', 'G'],
        ];

        const r16: MatchFixture[] = pairs.map(([w, r], i) => ({
          matchId: `R16-${i + 1}`,
          team1: standings[w]?.[0]?.teamCode || '',
          team2: standings[r]?.[1]?.teamCode || '',
          stage: 'r16' as const,
          played: false,
        }));

        set((s) => ({
          knockoutBracket: { ...s.knockoutBracket, r16 },
        }));
      },

      generateNextKnockoutRound: (stage) => {
        const kb = get().knockoutBracket;

        if (stage === 'qf') {
          const winners = kb.r16
            .filter((f) => f.played && f.result)
            .map((f) => f.result!.winner!);
          const qf: MatchFixture[] = [];
          for (let i = 0; i < winners.length; i += 2) {
            qf.push({
              matchId: `QF-${i / 2 + 1}`,
              team1: winners[i],
              team2: winners[i + 1],
              stage: 'qf',
              played: false,
            });
          }
          set((s) => ({ knockoutBracket: { ...s.knockoutBracket, qf } }));
        } else if (stage === 'sf') {
          const winners = kb.qf
            .filter((f) => f.played && f.result)
            .map((f) => f.result!.winner!);
          const sf: MatchFixture[] = [];
          for (let i = 0; i < winners.length; i += 2) {
            sf.push({
              matchId: `SF-${i / 2 + 1}`,
              team1: winners[i],
              team2: winners[i + 1],
              stage: 'sf',
              played: false,
            });
          }
          set((s) => ({ knockoutBracket: { ...s.knockoutBracket, sf } }));
        } else if (stage === 'third') {
          const losers = kb.sf
            .filter((f) => f.played && f.result)
            .map((f) => {
              const r = f.result!;
              return r.winner === r.team1 ? r.team2 : r.team1;
            });
          if (losers.length === 2) {
            set((s) => ({
              knockoutBracket: {
                ...s.knockoutBracket,
                third: {
                  matchId: 'THIRD',
                  team1: losers[0],
                  team2: losers[1],
                  stage: 'third',
                  played: false,
                },
              },
            }));
          }
        } else if (stage === 'final') {
          const winners = kb.sf
            .filter((f) => f.played && f.result)
            .map((f) => f.result!.winner!);
          if (winners.length === 2) {
            set((s) => ({
              knockoutBracket: {
                ...s.knockoutBracket,
                final: {
                  matchId: 'FINAL',
                  team1: winners[0],
                  team2: winners[1],
                  stage: 'final',
                  played: false,
                },
              },
            }));
          }
        }
      },

      reset: () =>
        set({
          fixtures: [],
          standings: {},
          knockoutBracket: { r16: [], qf: [], sf: [], third: null, final: null },
          currentFixtureIndex: 0,
          initialized: false,
        }),
    }),
    { name: 'cricket-tournament' }
  )
);
