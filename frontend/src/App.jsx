import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import CompanySignupPage from './pages/CompanySignupPage';
import TeamSignupPage from './pages/TeamSignupPage';
import CompanyDashboardPage from './pages/CompanyDashboardPage';
import CompanyTeamsPage from './pages/CompanyTeamsPage';
import TeamDashboardPage from './pages/TeamDashboardPage';
import TicketDetailPage from './pages/TicketDetailPage';

function ProtectedRoute({ children, requiredType }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (requiredType && user.type !== requiredType) {
    return <Navigate to={user.type === 'company' ? '/company/dashboard' : '/team/dashboard'} replace />;
  }
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return <Navigate to={user.type === 'company' ? '/company/dashboard' : '/team/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup/company" element={<PublicRoute><CompanySignupPage /></PublicRoute>} />
      <Route path="/signup/team" element={<PublicRoute><TeamSignupPage /></PublicRoute>} />

      {/* Company */}
      <Route path="/company/dashboard" element={<ProtectedRoute requiredType="company"><CompanyDashboardPage /></ProtectedRoute>} />
      <Route path="/company/tickets" element={<ProtectedRoute requiredType="company"><CompanyDashboardPage /></ProtectedRoute>} />
      <Route path="/company/tickets/:id" element={<ProtectedRoute requiredType="company"><TicketDetailPage /></ProtectedRoute>} />
      <Route path="/company/teams" element={<ProtectedRoute requiredType="company"><CompanyTeamsPage /></ProtectedRoute>} />

      {/* Team */}
      <Route path="/team/dashboard" element={<ProtectedRoute requiredType="team_member"><TeamDashboardPage /></ProtectedRoute>} />
      <Route path="/team/tickets" element={<ProtectedRoute requiredType="team_member"><TeamDashboardPage /></ProtectedRoute>} />
      <Route path="/team/tickets/:id" element={<ProtectedRoute requiredType="team_member"><TicketDetailPage /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
