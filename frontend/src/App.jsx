import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing3D from './components/Landing3D';
import Dashboard from './components/Dashboard';
import Platform from './pages/Platform';
import AIIntelligence from './pages/AIIntelligence';
import Forensics from './pages/Forensics';
import Analytics from './pages/Analytics';
import Admin from './pages/Admin';
import Docs from './pages/Docs';
import AlertHistory from './pages/AlertHistory';

import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div className="w-full h-screen bg-cyber-black text-white overflow-hidden">
        <Navbar />
        <div className="w-full h-full pt-0 overflow-y-auto">
            <Routes>
            <Route path="/" element={<Landing3D />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/platform" element={<Platform />} />
            <Route path="/ai" element={<AIIntelligence />} />
            <Route path="/forensics" element={<Forensics />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/alerts" element={<AlertHistory />} />
            </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
