export interface TeamData {
  code: string;
  name: string;
  shortName: string;
  flag: string;
  primaryColor: string;
  secondaryColor: string;
  rating: number;
  battingStrength: number;
  bowlingStrength: number;
  fieldingStrength: number;
}

export const teams: TeamData[] = [
  // Pot 1 - Top seeds (rating 4.5-5)
  { code: 'IND', name: 'India', shortName: 'India', flag: '🇮🇳', primaryColor: '#138808', secondaryColor: '#FF9933', rating: 5, battingStrength: 95, bowlingStrength: 90, fieldingStrength: 92 },
  { code: 'AUS', name: 'Australia', shortName: 'Australia', flag: '🇦🇺', primaryColor: '#FFCD00', secondaryColor: '#00843D', rating: 5, battingStrength: 93, bowlingStrength: 92, fieldingStrength: 94 },
  { code: 'ENG', name: 'England', shortName: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', primaryColor: '#1B3F8B', secondaryColor: '#CF142B', rating: 5, battingStrength: 92, bowlingStrength: 88, fieldingStrength: 90 },
  { code: 'NZ', name: 'New Zealand', shortName: 'N. Zealand', flag: '🇳🇿', primaryColor: '#000000', secondaryColor: '#FFFFFF', rating: 4.5, battingStrength: 88, bowlingStrength: 90, fieldingStrength: 91 },
  { code: 'PAK', name: 'Pakistan', shortName: 'Pakistan', flag: '🇵🇰', primaryColor: '#01411C', secondaryColor: '#FFFFFF', rating: 4.5, battingStrength: 88, bowlingStrength: 89, fieldingStrength: 82 },
  { code: 'SA', name: 'South Africa', shortName: 'S. Africa', flag: '🇿🇦', primaryColor: '#007A4D', secondaryColor: '#FFB81C', rating: 4.5, battingStrength: 87, bowlingStrength: 89, fieldingStrength: 90 },
  { code: 'WI', name: 'West Indies', shortName: 'W. Indies', flag: '🏝️', primaryColor: '#7B0041', secondaryColor: '#FFC72C', rating: 4, battingStrength: 86, bowlingStrength: 84, fieldingStrength: 82 },
  { code: 'SL', name: 'Sri Lanka', shortName: 'Sri Lanka', flag: '🇱🇰', primaryColor: '#1C1C6E', secondaryColor: '#FFB700', rating: 4, battingStrength: 84, bowlingStrength: 83, fieldingStrength: 80 },

  // Pot 2 (rating 3-3.5)
  { code: 'BAN', name: 'Bangladesh', shortName: 'Bangladesh', flag: '🇧🇩', primaryColor: '#006747', secondaryColor: '#F42A41', rating: 3.5, battingStrength: 78, bowlingStrength: 80, fieldingStrength: 75 },
  { code: 'AFG', name: 'Afghanistan', shortName: 'Afghan.', flag: '🇦🇫', primaryColor: '#009900', secondaryColor: '#000000', rating: 3.5, battingStrength: 76, bowlingStrength: 82, fieldingStrength: 72 },
  { code: 'ZIM', name: 'Zimbabwe', shortName: 'Zimbabwe', flag: '🇿🇼', primaryColor: '#DE2010', secondaryColor: '#009739', rating: 3, battingStrength: 70, bowlingStrength: 72, fieldingStrength: 70 },
  { code: 'IRE', name: 'Ireland', shortName: 'Ireland', flag: '🇮🇪', primaryColor: '#169B62', secondaryColor: '#FFFFFF', rating: 3, battingStrength: 70, bowlingStrength: 71, fieldingStrength: 72 },
  { code: 'NED', name: 'Netherlands', shortName: 'Nether.', flag: '🇳🇱', primaryColor: '#FF6600', secondaryColor: '#FFFFFF', rating: 3, battingStrength: 68, bowlingStrength: 70, fieldingStrength: 71 },
  { code: 'SCO', name: 'Scotland', shortName: 'Scotland', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', primaryColor: '#005EB8', secondaryColor: '#FFFFFF', rating: 2.5, battingStrength: 65, bowlingStrength: 67, fieldingStrength: 68 },
  { code: 'NAM', name: 'Namibia', shortName: 'Namibia', flag: '🇳🇦', primaryColor: '#003580', secondaryColor: '#009543', rating: 2.5, battingStrength: 62, bowlingStrength: 64, fieldingStrength: 65 },
  { code: 'NEP', name: 'Nepal', shortName: 'Nepal', flag: '🇳🇵', primaryColor: '#DC143C', secondaryColor: '#003893', rating: 2.5, battingStrength: 63, bowlingStrength: 65, fieldingStrength: 62 },

  // Pot 3 (rating 2-2.5)
  { code: 'UAE', name: 'UAE', shortName: 'UAE', flag: '🇦🇪', primaryColor: '#00732F', secondaryColor: '#FFFFFF', rating: 2, battingStrength: 58, bowlingStrength: 60, fieldingStrength: 58 },
  { code: 'OMA', name: 'Oman', shortName: 'Oman', flag: '🇴🇲', primaryColor: '#DB161B', secondaryColor: '#008000', rating: 2, battingStrength: 57, bowlingStrength: 59, fieldingStrength: 57 },
  { code: 'USA', name: 'USA', shortName: 'USA', flag: '🇺🇸', primaryColor: '#002868', secondaryColor: '#BF0A30', rating: 2.5, battingStrength: 64, bowlingStrength: 63, fieldingStrength: 66 },
  { code: 'CAN', name: 'Canada', shortName: 'Canada', flag: '🇨🇦', primaryColor: '#FF0000', secondaryColor: '#FFFFFF', rating: 2, battingStrength: 58, bowlingStrength: 57, fieldingStrength: 59 },
  { code: 'KEN', name: 'Kenya', shortName: 'Kenya', flag: '🇰🇪', primaryColor: '#006600', secondaryColor: '#BB0000', rating: 2, battingStrength: 60, bowlingStrength: 58, fieldingStrength: 56 },
  { code: 'HK', name: 'Hong Kong', shortName: 'Hong Kong', flag: '🇭🇰', primaryColor: '#DE2910', secondaryColor: '#FFFFFF', rating: 1.5, battingStrength: 52, bowlingStrength: 54, fieldingStrength: 52 },
  { code: 'PNG', name: 'Papua New Guinea', shortName: 'PNG', flag: '🇵🇬', primaryColor: '#000000', secondaryColor: '#CE1126', rating: 1.5, battingStrength: 50, bowlingStrength: 53, fieldingStrength: 50 },
  { code: 'JER', name: 'Jersey', shortName: 'Jersey', flag: '🇯🇪', primaryColor: '#CF142B', secondaryColor: '#FFFFFF', rating: 1.5, battingStrength: 48, bowlingStrength: 50, fieldingStrength: 50 },

  // Pot 4 - Lowest seeds (rating 1-1.5)
  { code: 'SGP', name: 'Singapore', shortName: 'Singapore', flag: '🇸🇬', primaryColor: '#EF3340', secondaryColor: '#FFFFFF', rating: 1.5, battingStrength: 50, bowlingStrength: 52, fieldingStrength: 51 },
  { code: 'MYS', name: 'Malaysia', shortName: 'Malaysia', flag: '🇲🇾', primaryColor: '#010066', secondaryColor: '#CC0001', rating: 1, battingStrength: 45, bowlingStrength: 47, fieldingStrength: 46 },
  { code: 'UGA', name: 'Uganda', shortName: 'Uganda', flag: '🇺🇬', primaryColor: '#000000', secondaryColor: '#FCDC04', rating: 1, battingStrength: 48, bowlingStrength: 50, fieldingStrength: 47 },
  { code: 'TAN', name: 'Tanzania', shortName: 'Tanzania', flag: '🇹🇿', primaryColor: '#1EB53A', secondaryColor: '#00A3DD', rating: 1, battingStrength: 44, bowlingStrength: 46, fieldingStrength: 44 },
  { code: 'GER', name: 'Germany', shortName: 'Germany', flag: '🇩🇪', primaryColor: '#000000', secondaryColor: '#DD0000', rating: 1, battingStrength: 46, bowlingStrength: 48, fieldingStrength: 48 },
  { code: 'ITA', name: 'Italy', shortName: 'Italy', flag: '🇮🇹', primaryColor: '#008C45', secondaryColor: '#CD212A', rating: 1, battingStrength: 44, bowlingStrength: 45, fieldingStrength: 46 },
  { code: 'DEN', name: 'Denmark', shortName: 'Denmark', flag: '🇩🇰', primaryColor: '#C60C30', secondaryColor: '#FFFFFF', rating: 1, battingStrength: 43, bowlingStrength: 44, fieldingStrength: 45 },
  { code: 'BER', name: 'Bermuda', shortName: 'Bermuda', flag: '🇧🇲', primaryColor: '#00205B', secondaryColor: '#EF3340', rating: 1, battingStrength: 42, bowlingStrength: 43, fieldingStrength: 42 },
];

export const teamsByCode: Record<string, TeamData> = Object.fromEntries(
  teams.map(t => [t.code, t])
);

export const getTeam = (code: string): TeamData => {
  const team = teamsByCode[code];
  if (!team) throw new Error(`Team not found: ${code}`);
  return team;
};
