import { HashRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import HomeScreen from './screens/HomeScreen';
import TeamSelectScreen from './screens/TeamSelectScreen';
import TournamentScreen from './screens/TournamentScreen';
import MatchScreen from './screens/MatchScreen';
import MatchResultScreen from './screens/MatchResultScreen';
import VictoryScreen from './screens/VictoryScreen';

export default function App() {
  return (
    <HashRouter>
      <div className="h-full w-full max-w-lg mx-auto bg-bg-primary relative">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/select-team" element={<TeamSelectScreen />} />
            <Route path="/tournament" element={<TournamentScreen />} />
            <Route path="/match/:matchId" element={<MatchScreen />} />
            <Route path="/result/:matchId" element={<MatchResultScreen />} />
            <Route path="/victory" element={<VictoryScreen />} />
          </Routes>
        </AnimatePresence>
      </div>
    </HashRouter>
  );
}
