// FIFA 2022 style: 8 groups of 4 teams
// One team from each pot per group ensures balanced competition
// Pot 1 (seeds): IND, AUS, ENG, NZ, PAK, SA, WI, SL
// Pot 2: BAN, AFG, ZIM, IRE, NED, SCO, NAM, NEP
// Pot 3: UAE, OMA, USA, CAN, KEN, HK, PNG, JER
// Pot 4: SGP, MYS, UGA, TAN, GER, ITA, DEN, BER

export const groups: Record<string, string[]> = {
  A: ['IND', 'BAN', 'USA', 'GER'],
  B: ['AUS', 'AFG', 'OMA', 'MYS'],
  C: ['ENG', 'ZIM', 'KEN', 'SGP'],
  D: ['NZ', 'IRE', 'UAE', 'UGA'],
  E: ['PAK', 'NED', 'CAN', 'TAN'],
  F: ['SA', 'SCO', 'HK', 'ITA'],
  G: ['WI', 'NAM', 'PNG', 'DEN'],
  H: ['SL', 'NEP', 'JER', 'BER'],
};

export const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export type GroupName = typeof groupNames[number];

export const getTeamGroup = (teamCode: string): GroupName | null => {
  for (const [group, teams] of Object.entries(groups)) {
    if (teams.includes(teamCode)) return group as GroupName;
  }
  return null;
};
