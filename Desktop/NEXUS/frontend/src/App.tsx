import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import DomainSelection from './pages/DomainSelection';
import GoalEntry from './pages/GoalEntry';
import Compiling from './pages/Compiling';
import Dashboard from './pages/Dashboard';
import Mission from './pages/Mission';
import Checkpoint from './pages/Checkpoint';
import Result from './pages/Result';
import Navbar from './components/Navbar';
// Route Guard to protect routes that require auth tokens
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('nexus_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/domain-selection" element={<DomainSelection />} />
        <Route path="/goal-entry" element={<GoalEntry />} />
        <Route path="/compiling" element={<Compiling />} />
        
        {/* Protected Dashboard and learning flow paths */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/mission" 
          element={
            <ProtectedRoute>
              <Mission />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/checkpoint" 
          element={
            <ProtectedRoute>
              <Checkpoint />
            </ProtectedRoute>
          } 
        />

        <Route
          path="/result"
          element={
            <ProtectedRoute>
              <Result />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
