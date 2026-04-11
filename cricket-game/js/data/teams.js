window.CricketGame = window.CricketGame || {};

window.CricketGame.Teams = {
  IND: {
    id: 'IND',
    name: 'India',
    shortName: 'IND',
    flag: '\u{1F1EE}\u{1F1F3}',
    iccRanking: { T20: 1, ODI: 1, TEST: 1 },
    overallStrength: 0.92,
    battingStrength: 0.94,
    bowlingStrength: 0.91,
    fieldingStrength: 0.90,
    palette: {
      primary: '#0033A0',
      secondary: '#FF9933',
      accent: '#138808'
    },
    homeStadiums: ['eden_gardens', 'wankhede', 'chinnaswamy']
  },

  AUS: {
    id: 'AUS',
    name: 'Australia',
    shortName: 'AUS',
    flag: '\u{1F1E6}\u{1F1FA}',
    iccRanking: { T20: 3, ODI: 2, TEST: 2 },
    overallStrength: 0.90,
    battingStrength: 0.91,
    bowlingStrength: 0.90,
    fieldingStrength: 0.92,
    palette: {
      primary: '#FFD700',
      secondary: '#006A4E',
      accent: '#C8102E'
    },
    homeStadiums: ['mcg', 'scg', 'gabba', 'adelaide_oval']
  },

  ENG: {
    id: 'ENG',
    name: 'England',
    shortName: 'ENG',
    flag: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}',
    iccRanking: { T20: 2, ODI: 3, TEST: 3 },
    overallStrength: 0.88,
    battingStrength: 0.89,
    bowlingStrength: 0.87,
    fieldingStrength: 0.88,
    palette: {
      primary: '#002D72',
      secondary: '#C8102E',
      accent: '#FFFFFF'
    },
    homeStadiums: ['lords', 'the_oval', 'headingley', 'trent_bridge', 'old_trafford']
  },

  SA: {
    id: 'SA',
    name: 'South Africa',
    shortName: 'SA',
    flag: '\u{1F1FF}\u{1F1E6}',
    iccRanking: { T20: 5, ODI: 4, TEST: 4 },
    overallStrength: 0.82,
    battingStrength: 0.80,
    bowlingStrength: 0.85,
    fieldingStrength: 0.83,
    palette: {
      primary: '#007A4D',
      secondary: '#FFB81C',
      accent: '#DE3831'
    },
    homeStadiums: ['wanderers', 'centurion']
  },

  NZ: {
    id: 'NZ',
    name: 'New Zealand',
    shortName: 'NZ',
    flag: '\u{1F1F3}\u{1F1FF}',
    iccRanking: { T20: 6, ODI: 5, TEST: 5 },
    overallStrength: 0.80,
    battingStrength: 0.78,
    bowlingStrength: 0.82,
    fieldingStrength: 0.84,
    palette: {
      primary: '#000000',
      secondary: '#FFFFFF',
      accent: '#C8C8C8'
    },
    homeStadiums: ['hagley_oval', 'basin_reserve']
  },

  PAK: {
    id: 'PAK',
    name: 'Pakistan',
    shortName: 'PAK',
    flag: '\u{1F1F5}\u{1F1F0}',
    iccRanking: { T20: 4, ODI: 6, TEST: 6 },
    overallStrength: 0.82,
    battingStrength: 0.83,
    bowlingStrength: 0.84,
    fieldingStrength: 0.75,
    palette: {
      primary: '#01411C',
      secondary: '#FFFFFF',
      accent: '#FFD700'
    },
    homeStadiums: ['national_stadium_karachi']
  },

  SL: {
    id: 'SL',
    name: 'Sri Lanka',
    shortName: 'SL',
    flag: '\u{1F1F1}\u{1F1F0}',
    iccRanking: { T20: 8, ODI: 8, TEST: 7 },
    overallStrength: 0.72,
    battingStrength: 0.73,
    bowlingStrength: 0.74,
    fieldingStrength: 0.68,
    palette: {
      primary: '#0F1E82',
      secondary: '#FFB81C',
      accent: '#8B0000'
    },
    homeStadiums: ['galle']
  },

  WI: {
    id: 'WI',
    name: 'West Indies',
    shortName: 'WI',
    flag: '\u{1F3DD}\u{FE0F}',
    iccRanking: { T20: 7, ODI: 9, TEST: 8 },
    overallStrength: 0.70,
    battingStrength: 0.72,
    bowlingStrength: 0.68,
    fieldingStrength: 0.70,
    palette: {
      primary: '#7B0041',
      secondary: '#FFD700',
      accent: '#006A4E'
    },
    homeStadiums: ['sabina_park', 'kensington_oval']
  },

  BAN: {
    id: 'BAN',
    name: 'Bangladesh',
    shortName: 'BAN',
    flag: '\u{1F1E7}\u{1F1E9}',
    iccRanking: { T20: 9, ODI: 7, TEST: 9 },
    overallStrength: 0.65,
    battingStrength: 0.64,
    bowlingStrength: 0.66,
    fieldingStrength: 0.62,
    palette: {
      primary: '#006A4E',
      secondary: '#F42A41',
      accent: '#FFFFFF'
    },
    homeStadiums: []
  },

  AFG: {
    id: 'AFG',
    name: 'Afghanistan',
    shortName: 'AFG',
    flag: '\u{1F1E6}\u{1F1EB}',
    iccRanking: { T20: 10, ODI: 10, TEST: 10 },
    overallStrength: 0.62,
    battingStrength: 0.58,
    bowlingStrength: 0.68,
    fieldingStrength: 0.56,
    palette: {
      primary: '#000000',
      secondary: '#D32011',
      accent: '#007A3D'
    },
    homeStadiums: ['dubai_international', 'sharjah']
  },

  ZIM: {
    id: 'ZIM',
    name: 'Zimbabwe',
    shortName: 'ZIM',
    flag: '\u{1F1FF}\u{1F1FC}',
    iccRanking: { T20: 11, ODI: 11, TEST: 11 },
    overallStrength: 0.55,
    battingStrength: 0.54,
    bowlingStrength: 0.55,
    fieldingStrength: 0.53,
    palette: {
      primary: '#006400',
      secondary: '#FFD700',
      accent: '#FF0000'
    },
    homeStadiums: []
  },

  IRE: {
    id: 'IRE',
    name: 'Ireland',
    shortName: 'IRE',
    flag: '\u{1F1EE}\u{1F1EA}',
    iccRanking: { T20: 12, ODI: 12, TEST: 12 },
    overallStrength: 0.52,
    battingStrength: 0.50,
    bowlingStrength: 0.53,
    fieldingStrength: 0.51,
    palette: {
      primary: '#169B62',
      secondary: '#FFFFFF',
      accent: '#FF883E'
    },
    homeStadiums: []
  }
};
