import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import AssetHistory from './pages/AssetHistory';
import CreateTransfer from './pages/CreateTransfer';
import './index.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/assets/:id/history" element={<AssetHistory />} />
            <Route path="/transfer" element={<CreateTransfer />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
