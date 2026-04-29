import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const [loginType, setLoginType] = useState('company');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login({ email, password, login_type: loginType });
      login(data.token, data.user);
      navigate(loginType === 'company' ? '/company/dashboard' : '/team/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__bg-orb auth-page__bg-orb--1" />
      <div className="auth-page__bg-orb auth-page__bg-orb--2" />

      <div className="auth-card">
        <Link to="/" className="auth-card__logo">ResolveAI</Link>
        <h2 className="auth-card__title">Welcome Back</h2>
        <p className="auth-card__subtitle">Sign in to your account</p>

        <div className="auth-card__toggle">
          <button
            className={`auth-card__toggle-btn ${loginType === 'company' ? 'active' : ''}`}
            onClick={() => setLoginType('company')}
          >
            🏢 Company
          </button>
          <button
            className={`auth-card__toggle-btn ${loginType === 'team' ? 'active' : ''}`}
            onClick={() => setLoginType('team')}
          >
            👥 Team
          </button>
        </div>

        {error && <div className="auth-card__error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-card__form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn--primary auth-card__submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-card__footer">
          Don't have an account?{' '}
          <Link to="/signup/company">Create Company</Link> or{' '}
          <Link to="/signup/team">Join a Team</Link>
        </p>
      </div>
    </div>
  );
}
