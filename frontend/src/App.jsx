// Developed by Lead Full-Stack AI Engineer

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import CommandCenter from './pages/CommandCenter';
import TicketArena from './pages/TicketArena';
import HitlReview from './pages/HitlReview';
import RepoOnboarding from './pages/RepoOnboarding';
import RcaDiagnostic from './pages/RcaDiagnostic';
import Profile from './pages/Profile';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      
      <Route element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route path="/dashboard" element={<CommandCenter />} />
        <Route path="/onboarding" element={<RepoOnboarding />} />
        <Route path="/arena" element={<TicketArena />} />
        <Route path="/review" element={<HitlReview />} />
        <Route path="/rca" element={<RcaDiagnostic />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
