window.CricketGame = window.CricketGame || {};

window.CricketGame.Stadiums = [
  {
    id: 'mcg',
    name: 'Melbourne Cricket Ground',
    shortName: 'MCG',
    city: 'Melbourne',
    country: 'Australia',
    capacity: 100024,
    boundarySize: { straight: 80, square: 70 },
    characteristics: ['pace_friendly', 'good_bounce', 'large_ground'],
    pitchBias: 'SPORTING',
    description: 'The colosseum of cricket. Massive ground with true bounce.',
    atmosphere: 'electric',
    palette: {
      sky: ['#4a90d9', '#87ceeb'],
      ground: ['#2d5a27', '#3a7a33'],
      stands: ['#808080', '#606060'],
      accent: '#003366'
    },
    modifiers: { boundaryMultiplier: 0.85, paceBonus: 0.1, spinBonus: 0, swingBonus: 0 }
  },
  {
    id: 'lords',
    name: "Lord's Cricket Ground",
    shortName: "Lord's",
    city: 'London',
    country: 'England',
    capacity: 30000,
    boundarySize: { straight: 70, square: 65 },
    characteristics: ['swing_paradise', 'famous_slope', 'overcast_skies'],
    pitchBias: 'SEAM',
    description: 'The Home of Cricket. Famous slope aids swing and seam bowlers.',
    atmosphere: 'refined',
    palette: {
      sky: ['#9eaab3', '#b8c4cc'],
      ground: ['#3a6b35', '#4a8040'],
      stands: ['#c8a96e', '#a08050'],
      accent: '#8b0000'
    },
    modifiers: { boundaryMultiplier: 0.98, paceBonus: 0.05, spinBonus: -0.05, swingBonus: 0.15 }
  },
  {
    id: 'eden_gardens',
    name: 'Eden Gardens',
    shortName: 'Eden Gardens',
    city: 'Kolkata',
    country: 'India',
    capacity: 66000,
    boundarySize: { straight: 72, square: 68 },
    characteristics: ['spin_friendly', 'passionate_crowd', 'turning_pitch'],
    pitchBias: 'SPIN',
    description: 'A cauldron of noise. The turning pitch rewards spinners as the match progresses.',
    atmosphere: 'roaring',
    palette: {
      sky: ['#e8a735', '#f0c860'],
      ground: ['#4a7a35', '#5a9040'],
      stands: ['#d4d4d4', '#b0b0b0'],
      accent: '#1a1a8a'
    },
    modifiers: { boundaryMultiplier: 0.95, paceBonus: -0.05, spinBonus: 0.15, swingBonus: 0 }
  },
  {
    id: 'wankhede',
    name: 'Wankhede Stadium',
    shortName: 'Wankhede',
    city: 'Mumbai',
    country: 'India',
    capacity: 33000,
    boundarySize: { straight: 70, square: 65 },
    characteristics: ['flat_track', 'coastal_dew', 'batting_friendly'],
    pitchBias: 'BATTING',
    description: 'A flat batting paradise by the Arabian Sea. Dew makes chasing easier under lights.',
    atmosphere: 'intense',
    palette: {
      sky: ['#e09030', '#f5b860'],
      ground: ['#4d7a2e', '#5d8a3e'],
      stands: ['#c0c0c0', '#a0a0a0'],
      accent: '#0055a5'
    },
    modifiers: { boundaryMultiplier: 1.0, paceBonus: 0, spinBonus: 0.05, swingBonus: -0.05 }
  },
  {
    id: 'scg',
    name: 'Sydney Cricket Ground',
    shortName: 'SCG',
    city: 'Sydney',
    country: 'Australia',
    capacity: 48000,
    boundarySize: { straight: 72, square: 66 },
    characteristics: ['spin_friendly_later', 'good_bounce', 'historic'],
    pitchBias: 'SPORTING',
    description: 'A beautiful old ground that offers spin as the match wears on. Good bounce throughout.',
    atmosphere: 'vibrant',
    palette: {
      sky: ['#3e8ed0', '#70b8e8'],
      ground: ['#306020', '#408030'],
      stands: ['#d4a76a', '#b89050'],
      accent: '#cc0000'
    },
    modifiers: { boundaryMultiplier: 0.95, paceBonus: 0.05, spinBonus: 0.1, swingBonus: 0 }
  },
  {
    id: 'the_oval',
    name: 'The Oval',
    shortName: 'The Oval',
    city: 'London',
    country: 'England',
    capacity: 25500,
    boundarySize: { straight: 68, square: 62 },
    characteristics: ['good_batting', 'swing_early', 'historic'],
    pitchBias: 'BATTING',
    description: 'A true batting surface once the ball stops swinging. Rewards patient batsmen.',
    atmosphere: 'traditional',
    palette: {
      sky: ['#8a9aa8', '#a8b8c5'],
      ground: ['#3d7038', '#4d8548'],
      stands: ['#7a6a5a', '#605040'],
      accent: '#2e4057'
    },
    modifiers: { boundaryMultiplier: 1.0, paceBonus: 0.05, spinBonus: 0, swingBonus: 0.1 }
  },
  {
    id: 'gabba',
    name: 'The Gabba',
    shortName: 'Gabba',
    city: 'Brisbane',
    country: 'Australia',
    capacity: 42000,
    boundarySize: { straight: 76, square: 67 },
    characteristics: ['pace_and_bounce', 'fast_outfield', 'fortress'],
    pitchBias: 'PACE',
    description: 'Australia\'s fortress. Extra pace and bounce make it a nightmare for touring sides.',
    atmosphere: 'hostile',
    palette: {
      sky: ['#2e8bc0', '#5db5e0'],
      ground: ['#357a28', '#48963a'],
      stands: ['#909090', '#707070'],
      accent: '#f4a300'
    },
    modifiers: { boundaryMultiplier: 0.92, paceBonus: 0.15, spinBonus: -0.05, swingBonus: 0.05 }
  },
  {
    id: 'wanderers',
    name: 'The Wanderers',
    shortName: 'Wanderers',
    city: 'Johannesburg',
    country: 'South Africa',
    capacity: 34000,
    boundarySize: { straight: 74, square: 66 },
    characteristics: ['pace_and_bounce', 'altitude', 'carry'],
    pitchBias: 'PACE',
    description: 'At altitude, the ball carries through to the keeper. Fast bowlers love the extra zip.',
    atmosphere: 'charged',
    palette: {
      sky: ['#4488cc', '#66aaee'],
      ground: ['#3a7530', '#4c9040'],
      stands: ['#b0a090', '#8a7a6a'],
      accent: '#006b3f'
    },
    modifiers: { boundaryMultiplier: 0.93, paceBonus: 0.15, spinBonus: -0.05, swingBonus: 0 }
  },
  {
    id: 'galle',
    name: 'Galle International Stadium',
    shortName: 'Galle',
    city: 'Galle',
    country: 'Sri Lanka',
    capacity: 35000,
    boundarySize: { straight: 68, square: 60 },
    characteristics: ['massive_spin', 'coastal_wind', 'scenic_fort'],
    pitchBias: 'SPIN',
    description: 'Nestled beside the ancient Dutch fort, the pitch turns sharply from day one.',
    atmosphere: 'picturesque',
    palette: {
      sky: ['#40a0d0', '#70d0f0'],
      ground: ['#4a8a30', '#60a045'],
      stands: ['#d4c4a0', '#b8a880'],
      accent: '#8b4513'
    },
    modifiers: { boundaryMultiplier: 1.03, paceBonus: -0.1, spinBonus: 0.2, swingBonus: 0 }
  },
  {
    id: 'dubai',
    name: 'Dubai International Cricket Stadium',
    shortName: 'Dubai',
    city: 'Dubai',
    country: 'UAE',
    capacity: 25000,
    boundarySize: { straight: 75, square: 68 },
    characteristics: ['flat_early', 'spin_later', 'neutral_venue'],
    pitchBias: 'SPORTING',
    description: 'Flat as a pancake early on, then crumbles to offer extravagant spin as the game progresses.',
    atmosphere: 'cosmopolitan',
    palette: {
      sky: ['#1e90ff', '#55bbff'],
      ground: ['#6a8a40', '#80a050'],
      stands: ['#c8b898', '#a89878'],
      accent: '#c4a035'
    },
    modifiers: { boundaryMultiplier: 0.97, paceBonus: 0, spinBonus: 0.1, swingBonus: -0.05 }
  },
  {
    id: 'sharjah',
    name: 'Sharjah Cricket Association Stadium',
    shortName: 'Sharjah',
    city: 'Sharjah',
    country: 'UAE',
    capacity: 27000,
    boundarySize: { straight: 68, square: 62 },
    characteristics: ['flat_pitch', 'high_scoring', 'desert_heat'],
    pitchBias: 'BATTING',
    description: 'A flat deck under the desert sun. Countless ODI run-fests have been played here.',
    atmosphere: 'nostalgic',
    palette: {
      sky: ['#2090e0', '#50c0ff'],
      ground: ['#7a9a48', '#90b058'],
      stands: ['#d8c8a0', '#b8a880'],
      accent: '#d4a017'
    },
    modifiers: { boundaryMultiplier: 1.05, paceBonus: -0.05, spinBonus: 0.05, swingBonus: -0.1 }
  },
  {
    id: 'centurion',
    name: 'SuperSport Park',
    shortName: 'Centurion',
    city: 'Centurion',
    country: 'South Africa',
    capacity: 22000,
    boundarySize: { straight: 72, square: 66 },
    characteristics: ['pace_and_bounce', 'fast_outfield', 'green_pitch'],
    pitchBias: 'PACE',
    description: 'Pace and bounce on a lively surface. Green pitches reward disciplined seam bowling.',
    atmosphere: 'passionate',
    palette: {
      sky: ['#4090cc', '#60b0e8'],
      ground: ['#2e6a22', '#3e8432'],
      stands: ['#a8a090', '#888070'],
      accent: '#005c2e'
    },
    modifiers: { boundaryMultiplier: 0.95, paceBonus: 0.12, spinBonus: -0.05, swingBonus: 0.05 }
  },
  {
    id: 'headingley',
    name: 'Headingley Cricket Ground',
    shortName: 'Headingley',
    city: 'Leeds',
    country: 'England',
    capacity: 18000,
    boundarySize: { straight: 68, square: 60 },
    characteristics: ['swing_paradise', 'green_pitches', 'overcast'],
    pitchBias: 'SEAM',
    description: 'Clouds roll in from the Pennines and the ball hoops around corners. A bowler\'s dream.',
    atmosphere: 'raucous',
    palette: {
      sky: ['#7a8a98', '#98a8b5'],
      ground: ['#2a6025', '#388035'],
      stands: ['#bbb5a0', '#9a9480'],
      accent: '#1a3a5c'
    },
    modifiers: { boundaryMultiplier: 1.02, paceBonus: 0.08, spinBonus: -0.05, swingBonus: 0.18 }
  },
  {
    id: 'trent_bridge',
    name: 'Trent Bridge',
    shortName: 'Trent Bridge',
    city: 'Nottingham',
    country: 'England',
    capacity: 17500,
    boundarySize: { straight: 70, square: 62 },
    characteristics: ['swing_and_seam', 'good_batting', 'classic_english'],
    pitchBias: 'SEAM',
    description: 'Swing and seam early, then a beauty for batting. One of the finest grounds in England.',
    atmosphere: 'traditional',
    palette: {
      sky: ['#8595a5', '#a5b5c5'],
      ground: ['#356830', '#458840'],
      stands: ['#c5b08a', '#a89068'],
      accent: '#2c5234'
    },
    modifiers: { boundaryMultiplier: 1.0, paceBonus: 0.08, spinBonus: -0.03, swingBonus: 0.15 }
  },
  {
    id: 'old_trafford',
    name: 'Old Trafford Cricket Ground',
    shortName: 'Old Trafford',
    city: 'Manchester',
    country: 'England',
    capacity: 26000,
    boundarySize: { straight: 72, square: 64 },
    characteristics: ['spin_later', 'variable_weather', 'rain_delays'],
    pitchBias: 'SPORTING',
    description: 'Known for variable weather and pitches that turn later. Spinners relish the rough.',
    atmosphere: 'atmospheric',
    palette: {
      sky: ['#708090', '#90a0b0'],
      ground: ['#336830', '#448840'],
      stands: ['#a09080', '#806858'],
      accent: '#4a0e2e'
    },
    modifiers: { boundaryMultiplier: 0.98, paceBonus: 0.05, spinBonus: 0.08, swingBonus: 0.1 }
  },
  {
    id: 'adelaide_oval',
    name: 'Adelaide Oval',
    shortName: 'Adelaide',
    city: 'Adelaide',
    country: 'Australia',
    capacity: 53000,
    boundarySize: { straight: 76, square: 68 },
    characteristics: ['day_night_specialist', 'pace_early', 'spin_late', 'pink_ball'],
    pitchBias: 'SPORTING',
    description: 'The home of day-night Tests. Pace under lights early, spin under the stars late.',
    atmosphere: 'festive',
    palette: {
      sky: ['#3a85c8', '#65b0e8'],
      ground: ['#2c6020', '#3c7a30'],
      stands: ['#d0c0a0', '#b0a080'],
      accent: '#003580'
    },
    modifiers: { boundaryMultiplier: 0.90, paceBonus: 0.1, spinBonus: 0.05, swingBonus: 0.05 }
  },
  {
    id: 'chinnaswamy',
    name: 'M. Chinnaswamy Stadium',
    shortName: 'Chinnaswamy',
    city: 'Bangalore',
    country: 'India',
    capacity: 40000,
    boundarySize: { straight: 62, square: 56 },
    characteristics: ['batting_paradise', 'small_ground', 'high_altitude', 'high_scoring'],
    pitchBias: 'BATTING',
    description: 'Tiny boundaries and thin air at altitude. The ball flies over the ropes with ease.',
    atmosphere: 'carnival',
    palette: {
      sky: ['#d07020', '#f0a040'],
      ground: ['#408030', '#50a040'],
      stands: ['#e0d0b0', '#c0b090'],
      accent: '#e8222a'
    },
    modifiers: { boundaryMultiplier: 1.15, paceBonus: 0, spinBonus: 0, swingBonus: -0.05 }
  },
  {
    id: 'hagley_oval',
    name: 'Hagley Oval',
    shortName: 'Hagley Oval',
    city: 'Christchurch',
    country: 'New Zealand',
    capacity: 18000,
    boundarySize: { straight: 70, square: 64 },
    characteristics: ['seam_movement', 'scenic', 'green_outfield'],
    pitchBias: 'SEAM',
    description: 'A picturesque ground backed by the Southern Alps. The ball nips around off the surface.',
    atmosphere: 'serene',
    palette: {
      sky: ['#5a9ad5', '#85c5f0'],
      ground: ['#1e6018', '#2e7a28'],
      stands: ['#c0c8d0', '#a0a8b0'],
      accent: '#1a1a1a'
    },
    modifiers: { boundaryMultiplier: 0.98, paceBonus: 0.08, spinBonus: -0.05, swingBonus: 0.1 }
  },
  {
    id: 'basin_reserve',
    name: 'Basin Reserve',
    shortName: 'Basin Reserve',
    city: 'Wellington',
    country: 'New Zealand',
    capacity: 11600,
    boundarySize: { straight: 72, square: 66 },
    characteristics: ['windy', 'pace_friendly', 'green_pitch', 'intimate'],
    pitchBias: 'PACE',
    description: 'The windiest Test venue on earth. Bowlers from one end can feel like they are bowling downhill.',
    atmosphere: 'intimate',
    palette: {
      sky: ['#6090b8', '#88b8d8'],
      ground: ['#1a5518', '#2a7028'],
      stands: ['#b0b8c0', '#9098a0'],
      accent: '#2d2d2d'
    },
    modifiers: { boundaryMultiplier: 0.96, paceBonus: 0.1, spinBonus: -0.08, swingBonus: 0.12 }
  },
  {
    id: 'sabina_park',
    name: 'Sabina Park',
    shortName: 'Sabina Park',
    city: 'Kingston',
    country: 'Jamaica',
    capacity: 15000,
    boundarySize: { straight: 66, square: 60 },
    characteristics: ['fast_and_bouncy', 'intimidating', 'caribbean_heat'],
    pitchBias: 'PACE',
    description: 'The fastest pitch in the Caribbean. Generations of fearsome quicks were forged here.',
    atmosphere: 'fiery',
    palette: {
      sky: ['#20a0e0', '#50d0ff'],
      ground: ['#3a8028', '#4c9a3a'],
      stands: ['#e0c070', '#c8a050'],
      accent: '#ffd700'
    },
    modifiers: { boundaryMultiplier: 1.03, paceBonus: 0.18, spinBonus: -0.08, swingBonus: 0 }
  },
  {
    id: 'kensington_oval',
    name: 'Kensington Oval',
    shortName: 'Kensington Oval',
    city: 'Bridgetown',
    country: 'Barbados',
    capacity: 28000,
    boundarySize: { straight: 70, square: 64 },
    characteristics: ['true_surface', 'carnival_atmosphere', 'trade_winds'],
    pitchBias: 'SPORTING',
    description: 'A true surface with lively trade winds. The stands come alive with Caribbean colour and music.',
    atmosphere: 'carnival',
    palette: {
      sky: ['#18a0e8', '#48d0ff'],
      ground: ['#358028', '#48a03a'],
      stands: ['#e85050', '#d04040'],
      accent: '#00a86b'
    },
    modifiers: { boundaryMultiplier: 1.0, paceBonus: 0.08, spinBonus: 0, swingBonus: 0.05 }
  },
  {
    id: 'national_stadium_karachi',
    name: 'National Stadium',
    shortName: 'National Stadium',
    city: 'Karachi',
    country: 'Pakistan',
    capacity: 34228,
    boundarySize: { straight: 74, square: 66 },
    characteristics: ['flat_pitch', 'spin_later', 'turning_day_five'],
    pitchBias: 'BATTING',
    description: 'A docile surface for the first three days, then cracks appear and spinners dominate.',
    atmosphere: 'fervent',
    palette: {
      sky: ['#3898d0', '#60c0f0'],
      ground: ['#5a8a38', '#70a048'],
      stands: ['#c8c0b0', '#a8a090'],
      accent: '#006600'
    },
    modifiers: { boundaryMultiplier: 0.97, paceBonus: -0.05, spinBonus: 0.12, swingBonus: -0.05 }
  }
];
