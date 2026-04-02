import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Competitors from './pages/Competitors';
import CompetitorProfile from './pages/CompetitorProfile';
import Compare from './pages/Compare';
import Matrix from './pages/Matrix';
import ProjectMap from './pages/ProjectMap';
import FitEngine from './pages/FitEngine';
import Brands from './pages/Brands';
import SignalFeed from './pages/SignalFeed';
import Crawler from './pages/Crawler';
import './App.css';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/competitors" element={<Competitors />} />
        <Route path="/competitors/:id" element={<CompetitorProfile />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/matrix" element={<Matrix />} />
        <Route path="/map" element={<ProjectMap />} />
        <Route path="/fit" element={<FitEngine />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/feed" element={<SignalFeed />} />
        <Route path="/crawler" element={<Crawler />} />
      </Routes>
    </Layout>
  );
}

export default App;
